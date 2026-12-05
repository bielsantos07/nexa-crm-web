import { useMutation, useQuery } from '@tanstack/react-query'
import { Download, FileText, ImagePlus, Pencil, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { ConfirmDialog, Dialog } from '../components/Dialog'
import { Avatar, Badge, Button, Empty, ErrorState, FormError, IconButton, Skeleton, TableSkeleton } from '../components/ui'
import { errorMessage } from '../lib/api'
import { bytes, classifications, date } from '../lib/format'
import type { Anexo, Cliente } from '../types/crm'
import { crm, queries } from './crm-api'
import { useOperation } from './use-operation'

type Removal = { kind: 'foto' } | { kind: 'anexo'; file: Anexo }

function Photo({ blob, name }: { blob: Blob; name: string }) {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(blob)
    if (image.current) image.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return <img ref={image} className="client-photo" alt={`Foto de ${name}`} />
}

export function ClienteDetails({ id, onClose, onEdit }: { id: number; onClose: () => void; onEdit: (client: Cliente) => void }) {
  const [removal, setRemoval] = useState<Removal | null>(null)
  const photoPicker = useRef<HTMLInputElement>(null)
  const filePicker = useRef<HTMLInputElement>(null)
  const detail = useQuery(queries.cliente(id))
  const files = useQuery(queries.anexos(id))
  const client = detail.data
  const photo = useQuery(queries.foto(id, client?.foto))
  const sendPhoto = useOperation((file: File) => crm.enviarFoto(id, file), { message: 'Foto atualizada.', invalidate: [['clientes', id], ['clientes', 'lista']] })
  const sendFile = useOperation((file: File) => crm.enviarAnexo(id, file), { message: 'Documento anexado.', invalidate: [['clientes', id, 'anexos']] })
  const remove = useOperation((item: Removal) => item.kind === 'foto' ? crm.removerFoto(id) : crm.removerAnexo(item.file.id), {
    message: 'Arquivo removido.',
    invalidate: [['clientes', id], ['clientes', 'lista']],
    onSuccess: () => setRemoval(null),
  })
  const download = useMutation({
    mutationFn: crm.baixarAnexo,
    onError: (error) => { toast.error(errorMessage(error)) },
  })
  const busy = sendPhoto.isPending || sendFile.isPending || remove.isPending

  return <>
    <Dialog title="Detalhes do cliente" onClose={onClose} drawer busy={busy}>
      <div className="dialog-body detail-body">
        {client ? <>
          <div className="detail-profile">
            {client.foto && photo.data ? <Photo blob={photo.data} name={client.nome} /> :
              client.foto && photo.isFetching ? <Skeleton className="photo-placeholder" /> : <Avatar className="avatar-large" name={client.nome} />}
            <div><h3>{client.nome}</h3><Badge {...classifications[client.classificacao]} /></div>
          </div>
          <dl className="detail-grid">
            <div><dt>E-mail</dt><dd><a href={`mailto:${client.email}`}>{client.email}</a></dd></div>
            <div><dt>Telefone</dt><dd><a href={`tel:${client.telefone}`}>{client.telefone}</a></dd></div>
            <div><dt>Cadastro</dt><dd>{date(client.criadoEm)}</dd></div>
          </dl>
          <section className="detail-section">
            <div className="detail-section-heading"><div><h3>Foto do cliente</h3><p>JPG ou PNG, até 5 MB</p></div>
              <Button variant="secondary" loading={sendPhoto.isPending} disabled={busy} onClick={() => photoPicker.current?.click()}><ImagePlus size={16} />{client.foto ? 'Trocar foto' : 'Enviar foto'}</Button>
            </div>
            <input ref={photoPicker} type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" hidden onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (file) sendPhoto.mutate(file)
            }} />
            {client.foto && <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => { remove.reset(); setRemoval({ kind: 'foto' }) }}><Trash2 size={16} />Remover foto</Button>}
            <FormError error={sendPhoto.error} />
            {sendPhoto.isSuccess && client.foto && <p role="status">Foto atualizada.</p>}
            {client.foto && photo.isError && <ErrorState error={photo.error} retry={() => void photo.refetch()} />}
          </section>
          <section className="detail-section">
            <div className="detail-section-heading"><div><h3>Documentos anexados</h3><p>PDF, DOCX, JPG ou PNG, até 10 MB</p></div>
              <Button variant="secondary" loading={sendFile.isPending} disabled={busy} onClick={() => filePicker.current?.click()}><Upload size={16} />Anexar</Button>
            </div>
            <input ref={filePicker} type="file" accept=".pdf,.docx,.jpg,.jpeg,.png" hidden onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              if (file) sendFile.mutate(file)
            }} />
            <FormError error={sendFile.error ?? download.error} />
            {sendFile.isSuccess && <p role="status">Documento anexado.</p>}
            {files.data ? (files.data.length ? <ul className="files-list">{files.data.map((file) => <li key={file.id}>
              <span className="file-icon"><FileText size={18} /></span><div className="file-label"><strong>{file.nome}</strong><small>{bytes(file.tamanho)} · {date(file.criadoEm)}</small></div>
              <IconButton label={`Baixar ${file.nome}`} disabled={download.isPending} onClick={() => download.mutate(file)}><Download size={17} /></IconButton>
              <IconButton className="text-danger" label={`Remover ${file.nome}`} disabled={busy} onClick={() => { remove.reset(); setRemoval({ kind: 'anexo', file }) }}><Trash2 size={16} /></IconButton>
            </li>)}</ul> : <Empty title="Nenhum documento anexado" />) : files.isPending ? <TableSkeleton /> : <ErrorState error={files.error} retry={() => void files.refetch()} />}
          </section>
        </> : detail.isPending ? <TableSkeleton /> : <ErrorState error={detail.error} retry={() => void detail.refetch()} />}
      </div>
      {client && <footer className="dialog-footer"><Button variant="secondary" onClick={onClose} disabled={busy}>Fechar detalhes</Button><Button onClick={() => onEdit(client)} disabled={busy}><Pencil size={16} />Editar cliente</Button></footer>}
    </Dialog>
    {removal && <ConfirmDialog title={removal.kind === 'foto' ? 'Remover foto?' : 'Remover documento?'}
      description={removal.kind === 'foto' ? 'A foto será removida do cadastro do cliente.' : `O documento “${removal.file.nome}” será excluído.`}
      onClose={() => setRemoval(null)} onConfirm={() => remove.mutate(removal)} pending={remove.isPending} error={remove.error && <FormError error={remove.error} />} />}
  </>
}
