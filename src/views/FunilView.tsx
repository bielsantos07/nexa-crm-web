import { useQuery } from '@tanstack/react-query'
import { ArrowRightLeft, GripVertical, Plus, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Button, ErrorState, IconButton, PageTitle, Skeleton, View } from '../components/ui'
import { crm, queries } from '../features/crm-api'
import { StatusEditor } from '../features/OportunidadeDetails'
import { OportunidadeEditor } from '../features/OportunidadeEditor'
import { useOperation } from '../features/use-operation'
import { money, number, stages } from '../lib/format'
import type { Oportunidade, Status } from '../types/crm'

export function FunilView() {
  const board = useQuery(queries.funil())
  const [create, setCreate] = useState(false)
  const [statusItem, setStatusItem] = useState<Oportunidade | null>(null)
  const [dragged, setDragged] = useState<Oportunidade | null>(null)
  const [target, setTarget] = useState<Status | null>(null)
  const change = useOperation(crm.mudarStatus, { message: 'Estágio atualizado.', invalidate: [['oportunidades'], ['dashboard']] })

  return <View>
    <PageTitle title="Funil de vendas" description="Acompanhe suas negociações e mova oportunidades entre os estágios.">
      <Button onClick={() => setCreate(true)}><Plus size={18} />Nova oportunidade</Button>
    </PageTitle>
    {board.isError ? <section className="surface"><ErrorState error={board.error} retry={() => void board.refetch()} /></section> :
      <div className="kanban-scroll" tabIndex={0} role="region" aria-label="Quadro de estágios do funil">
        <div className="kanban-board">
          {stages.map((stage) => {
            const items = board.data?.[stage.id] ?? []
            return <section key={stage.id} className={`kanban-column ${dragged && target === stage.id ? 'drop-target' : ''}`}
              onDragOver={(event) => {
                if (!dragged) return
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                setTarget(stage.id)
              }}
              onDragLeave={(event) => {
                if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) setTarget(null)
              }}
              onDrop={(event) => {
                if (!dragged) return
                event.preventDefault()
                if (dragged.status !== stage.id) change.mutate({ id: dragged.id, status: stage.id })
                setDragged(null)
                setTarget(null)
              }}>
              <header className="kanban-heading"><i style={{ background: stage.color }} aria-hidden="true" /><h2>{stage.label}</h2><span>{board.isPending ? '—' : number(items.length)}</span></header>
              {board.isPending ? <div className="kanban-loading" role="status" aria-label={`Carregando ${stage.label}`}><Skeleton /><Skeleton /></div> : items.length ? items.map((item) =>
                <article draggable={!change.isPending} className={`kanban-card ${dragged?.id === item.id ? 'is-dragging' : ''}`} key={item.id}
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/plain', String(item.id))
                    event.dataTransfer.effectAllowed = 'move'
                    setDragged(item)
                  }}
                  onDragEnd={() => { setDragged(null); setTarget(null) }}>
                  <div className="kanban-card-title"><GripVertical size={15} aria-hidden="true" /><Link to={`/oportunidades?oportunidade=${item.id}`}>{item.titulo}</Link>
                    <IconButton label={`Alterar estágio de ${item.titulo}`} disabled={change.isPending} onClick={() => setStatusItem(item)}><ArrowRightLeft size={15} /></IconButton>
                  </div>
                  <span className="kanban-client"><UsersRound size={14} />{item.cliente.nome}</span>
                  <strong className="kanban-money">{money(item.valorEstimado)}</strong>
                  <div className="kanban-seller"><Avatar name={item.vendedor.nome} />{item.vendedor.nome}</div>
                </article>,
              ) : <div className="kanban-empty">Sem oportunidades</div>}
            </section>
          })}
        </div>
      </div>}
    {create && <OportunidadeEditor onClose={() => setCreate(false)} />}
    {statusItem && <StatusEditor item={statusItem} onClose={() => setStatusItem(null)} />}
  </View>
}
