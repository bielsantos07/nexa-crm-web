import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { useDeferredValue, useState } from 'react'
import { ConfirmDialog } from '../components/Dialog'
import { Avatar, Badge, Button, Empty, ErrorState, FormError, IconButton, PageTitle, SearchInput, TableFooter, TableSkeleton, View } from '../components/ui'
import { ClienteDetails } from '../features/ClienteDetails'
import { ClienteEditor } from '../features/ClienteEditor'
import { crm, queries } from '../features/crm-api'
import { useOperation } from '../features/use-operation'
import { classifications, date } from '../lib/format'
import { useSession } from '../providers/session-context'
import type { Cliente } from '../types/crm'

type Panel = { type: 'edit'; client?: Cliente; returnTo?: number } | { type: 'details'; id: number } | { type: 'delete'; client: Cliente }

export function ClientesView() {
  const { user } = useSession()
  const [search, setSearch] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const term = useDeferredValue(search.trim())
  const list = useQuery({ ...queries.clientes(term), placeholderData: keepPreviousData })
  const close = () => setPanel(null)
  const remove = useOperation(crm.excluirCliente, { message: 'Cliente excluído.', invalidate: [['clientes'], ['dashboard']], onSuccess: close })
  const rows = list.data ?? []
  const admin = user?.perfil === 'ADMINISTRADOR'

  return <View>
    <PageTitle title="Clientes" description="Gerencie contatos, classificações e documentos.">
      <Button onClick={() => setPanel({ type: 'edit' })}><Plus size={18} />Novo cliente</Button>
    </PageTitle>
    <section className="surface table-card">
      <div className="table-toolbar"><SearchInput value={search} onChange={setSearch} placeholder="Buscar clientes…" /></div>
      {list.isPending ? <TableSkeleton /> : list.isError ? <ErrorState error={list.error} retry={() => void list.refetch()} /> : rows.length ? <>
        <div className="table-scroll"><table>
          <thead><tr><th>Cliente</th><th>Telefone</th><th>Classificação</th><th>Cadastro</th><th className="actions-heading">Ações</th></tr></thead>
          <tbody>{rows.map((client) => <tr key={client.id}>
            <td><div className="record-person"><Avatar name={client.nome} /><div><button className="table-link" onClick={() => setPanel({ type: 'details', id: client.id })}>{client.nome}</button><small>{client.email}</small></div></div></td>
            <td>{client.telefone}</td><td><Badge {...classifications[client.classificacao]} /></td><td>{date(client.criadoEm)}</td>
            <td><div className="row-actions">
              <IconButton label={`Ver detalhes de ${client.nome}`} onClick={() => setPanel({ type: 'details', id: client.id })}><Eye size={17} /></IconButton>
              <IconButton label={`Editar ${client.nome}`} onClick={() => setPanel({ type: 'edit', client })}><Pencil size={16} /></IconButton>
              {admin && <IconButton className="text-danger" label={`Excluir ${client.nome}`} onClick={() => { remove.reset(); setPanel({ type: 'delete', client }) }}><Trash2 size={16} /></IconButton>}
            </div></td>
          </tr>)}</tbody>
        </table></div>
        <TableFooter count={rows.length} singular="cliente" plural="clientes" />
      </> : <Empty title={term ? 'Nenhum cliente encontrado' : 'Nenhum cliente cadastrado'} description={term ? 'Tente buscar por nome, e-mail, telefone ou classificação.' : 'Cadastre um cliente para organizar seus contatos e documentos.'}>
        {!term && <Button variant="secondary" onClick={() => setPanel({ type: 'edit' })}><Plus size={17} />Cadastrar cliente</Button>}
      </Empty>}
    </section>
    {panel?.type === 'edit' && <ClienteEditor cliente={panel.client} onClose={() => setPanel(panel.returnTo ? { type: 'details', id: panel.returnTo } : null)} />}
    {panel?.type === 'details' && <ClienteDetails id={panel.id} onClose={close} onEdit={(client) => setPanel({ type: 'edit', client, returnTo: client.id })} />}
    {panel?.type === 'delete' && <ConfirmDialog title="Excluir cliente?" description={`O cadastro de “${panel.client.nome}”, incluindo fotos e anexos, será removido.`}
      onClose={close} onConfirm={() => remove.mutate(panel.client.id)} pending={remove.isPending} error={remove.error && <FormError error={remove.error} />} />}
  </View>
}
