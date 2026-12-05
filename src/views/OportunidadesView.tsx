import { useQuery } from '@tanstack/react-query'
import { ArrowRightLeft, Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfirmDialog, Dialog } from '../components/Dialog'
import { Button, Empty, ErrorState, FormError, IconButton, PageTitle, SearchInput, StatusBadge, TableFooter, TableSkeleton, View } from '../components/ui'
import { crm, queries } from '../features/crm-api'
import { OportunidadeDetails, StatusEditor } from '../features/OportunidadeDetails'
import { OportunidadeEditor } from '../features/OportunidadeEditor'
import { useOperation } from '../features/use-operation'
import { date, matches, money, stages } from '../lib/format'
import type { Oportunidade } from '../types/crm'

type Panel = { type: 'edit'; item?: Oportunidade } | { type: 'status' | 'delete'; item: Oportunidade }

export function OportunidadesView() {
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const [params, setParams] = useSearchParams()
  const list = useQuery(queries.oportunidades())
  const clearPanel = () => setPanel(null)
  const remove = useOperation(crm.excluirOportunidade, { message: 'Oportunidade excluída.', invalidate: [['oportunidades'], ['dashboard']], onSuccess: clearPanel })
  const items = [...(list.data ?? [])].reverse().filter((item) =>
    (!stage || stage === item.status) && matches(`${item.titulo} ${item.cliente.nome} ${item.vendedor.nome}`, search))
  const selected = params.get('oportunidade')
  const details = list.data?.find((item) => String(item.id) === selected)
  const showDetails = (id: number) => setParams({ oportunidade: String(id) })
  const closeDetails = () => setParams({}, { replace: true })

  return <View>
    <PageTitle title="Oportunidades" description="Acompanhe propostas, responsáveis e previsões de fechamento.">
      <Button onClick={() => setPanel({ type: 'edit' })}><Plus size={18} />Nova oportunidade</Button>
    </PageTitle>
    <section className="surface table-card">
      <div className="table-toolbar">
        <SearchInput value={search} onChange={setSearch} placeholder="Buscar oportunidades…" />
        <select className="table-filter" aria-label="Filtrar por estágio" value={stage} onChange={(event) => setStage(event.target.value)}>
          <option value="">Todos os estágios</option>
          {stages.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
        </select>
      </div>
      {list.isPending ? <TableSkeleton /> : list.isError ? <ErrorState error={list.error} retry={() => void list.refetch()} /> : items.length ? <>
        <div className="table-scroll"><table>
          <thead><tr><th>Oportunidade</th><th>Responsável</th><th>Valor estimado</th><th>Data prevista</th><th>Estágio</th><th className="actions-heading">Ações</th></tr></thead>
          <tbody>{items.map((item) => <tr key={item.id}>
            <td><div className="record-person"><div><button className="table-link" onClick={() => showDetails(item.id)}>{item.titulo}</button><small>{item.cliente.nome}</small></div></div></td>
            <td>{item.vendedor.nome}</td><td className="table-value">{money(item.valorEstimado)}</td><td>{date(item.dataPrevista)}</td><td><StatusBadge status={item.status} /></td>
            <td><div className="row-actions">
              <IconButton label={`Ver detalhes de ${item.titulo}`} onClick={() => showDetails(item.id)}><Eye size={17} /></IconButton>
              <IconButton label={`Alterar estágio de ${item.titulo}`} onClick={() => setPanel({ type: 'status', item })}><ArrowRightLeft size={16} /></IconButton>
              <IconButton label={`Editar ${item.titulo}`} onClick={() => setPanel({ type: 'edit', item })}><Pencil size={16} /></IconButton>
              <IconButton className="text-danger" label={`Excluir ${item.titulo}`} onClick={() => { remove.reset(); setPanel({ type: 'delete', item }) }}><Trash2 size={16} /></IconButton>
            </div></td>
          </tr>)}</tbody>
        </table></div>
        <TableFooter count={items.length} singular="oportunidade" plural="oportunidades" />
      </> : <Empty title={search.trim() || stage ? 'Nenhuma oportunidade encontrada' : 'Nenhuma oportunidade cadastrada'} description={search.trim() || stage ? 'Ajuste a busca ou o filtro de estágio.' : 'Cadastre uma oportunidade para acompanhar a negociação.'}>
        {!search.trim() && !stage && <Button variant="secondary" onClick={() => setPanel({ type: 'edit' })}><Plus size={17} />Cadastrar oportunidade</Button>}
      </Empty>}
    </section>
    {!panel && selected && details && <OportunidadeDetails item={details} onClose={closeDetails} onEdit={() => setPanel({ type: 'edit', item: details })} onStatus={() => setPanel({ type: 'status', item: details })} />}
    {!panel && selected && !details && list.isSuccess && <Dialog title="Oportunidade indisponível" onClose={closeDetails}><Empty title="Oportunidade não encontrada" description="Verifique se o registro está disponível para sua conta." /></Dialog>}
    {panel?.type === 'edit' && <OportunidadeEditor item={panel.item} onClose={clearPanel} />}
    {panel?.type === 'status' && <StatusEditor item={panel.item} onClose={clearPanel} />}
    {panel?.type === 'delete' && <ConfirmDialog title="Excluir oportunidade?" description={`A oportunidade “${panel.item.titulo}” será removida do funil.`}
      onClose={clearPanel} onConfirm={() => remove.mutate(panel.item.id)} pending={remove.isPending} error={remove.error && <FormError error={remove.error} />} />}
  </View>
}
