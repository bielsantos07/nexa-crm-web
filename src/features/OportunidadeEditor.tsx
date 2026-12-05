import { submitForm, textValue } from '../lib/forms'
import { useQuery } from '@tanstack/react-query'
import { Dialog, FormActions } from '../components/Dialog'
import { ErrorState, Field, FormError, TableSkeleton } from '../components/ui'
import { useSession } from '../providers/session-context'
import type { Oportunidade } from '../types/crm'
import { crm, queries } from './crm-api'
import { useOperation } from './use-operation'

export function OportunidadeEditor({ item, onClose }: { item?: Oportunidade; onClose: () => void }) {
  const { user } = useSession()
  const admin = user?.perfil === 'ADMINISTRADOR'
  const clients = useQuery(queries.clientes())
  const users = useQuery({ ...queries.usuarios(), enabled: admin })
  const sellers = users.data?.filter(({ perfil }) => perfil === 'VENDEDOR') ?? []
  const save = useOperation(crm.salvarOportunidade, {
    message: item ? 'Oportunidade atualizada.' : 'Oportunidade cadastrada.',
    invalidate: [['oportunidades'], ['dashboard']],
    onSuccess: onClose,
  })

  return <Dialog title={item ? 'Editar oportunidade' : 'Nova oportunidade'} onClose={onClose} busy={save.isPending}>
    {clients.isError || (admin && users.isError) ?
      <ErrorState error={clients.error ?? users.error} retry={() => { if (clients.isError) void clients.refetch(); if (admin && users.isError) void users.refetch() }} /> :
      clients.isPending || (admin && users.isPending) ? <TableSkeleton /> :
      <form onSubmit={submitForm((data) => save.mutate({ id: item?.id, entrada: {
        titulo: textValue(data, 'titulo').trim(),
        descricao: textValue(data, 'descricao'),
        clienteId: Number(data.get('clienteId')),
        vendedorId: admin && data.get('vendedorId') ? Number(data.get('vendedorId')) : undefined,
        valorEstimado: Number(data.get('valorEstimado')),
        dataPrevista: textValue(data, 'dataPrevista'),
      } }))}>
        <div className="dialog-body form-grid">
          <Field label="Título" name="titulo" error={save.error}><input name="titulo" id="titulo" defaultValue={item?.titulo} placeholder="Ex. Evento de lançamento" required maxLength={150} /></Field>
          <div className="form-row">
            <Field label="Cliente" name="clienteId" error={save.error} hint={!clients.data?.length ? 'Cadastre um cliente para vinculá-lo.' : undefined}>
              <select name="clienteId" id="clienteId" defaultValue={item?.cliente.id ?? ''} required>
                <option value="" disabled>Selecione um cliente</option>
                {clients.data?.map((client) => <option key={client.id} value={client.id}>{client.nome}</option>)}
              </select>
            </Field>
            {admin ? <Field label="Vendedor responsável" name="vendedorId" error={save.error} hint={!sellers.length && !item ? 'Cadastre uma conta de vendedor.' : undefined}>
              <select name="vendedorId" id="vendedorId" defaultValue="" required={!item}>
                <option value="" disabled={!item}>{item ? `Manter ${item.vendedor.nome}` : 'Selecione um vendedor'}</option>
                {sellers.map((seller) => <option key={seller.id} value={seller.id}>{seller.nome}</option>)}
              </select>
            </Field> : <Field label="Vendedor responsável" name="vendedorAtual"><input id="vendedorAtual" value={item?.vendedor.nome ?? user?.nome ?? ''} readOnly /></Field>}
          </div>
          <div className="form-row">
            <Field label="Valor estimado (R$)" name="valorEstimado" error={save.error}><input name="valorEstimado" id="valorEstimado" type="number" inputMode="decimal" min="0" step="0.01" placeholder="0,00" defaultValue={item?.valorEstimado} required /></Field>
            <Field label="Data prevista" name="dataPrevista" error={save.error}><input name="dataPrevista" id="dataPrevista" type="date" defaultValue={item?.dataPrevista} required /></Field>
          </div>
          <Field label="Descrição" name="descricao" error={save.error}><textarea name="descricao" id="descricao" rows={4} maxLength={4000} defaultValue={item?.descricao} placeholder="Adicione contexto sobre a oportunidade" /></Field>
          <FormError error={save.error} />
        </div>
        <FormActions onClose={onClose} pending={save.isPending} label={item ? 'Salvar alterações' : 'Cadastrar oportunidade'} />
      </form>}
  </Dialog>
}
