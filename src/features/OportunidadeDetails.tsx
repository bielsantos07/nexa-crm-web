import { submitForm, textValue } from '../lib/forms'
import { ArrowRightLeft, Pencil } from 'lucide-react'
import { Dialog, FormActions } from '../components/Dialog'
import { Button, Field, FormError, StatusBadge } from '../components/ui'
import { date, money, stages } from '../lib/format'
import type { Oportunidade, Status } from '../types/crm'
import { crm } from './crm-api'
import { useOperation } from './use-operation'

export function OportunidadeDetails({ item, onClose, onEdit, onStatus }: {
  item: Oportunidade; onClose: () => void; onEdit: () => void; onStatus: () => void
}) {
  return <Dialog title="Detalhes da oportunidade" onClose={onClose} drawer>
    <div className="dialog-body detail-body">
      <div className="opportunity-detail-title"><StatusBadge status={item.status} /><h3>{item.titulo}</h3></div>
      <dl className="detail-grid">
        <div><dt>Cliente</dt><dd>{item.cliente.nome}</dd></div>
        <div><dt>Vendedor responsável</dt><dd>{item.vendedor.nome}</dd></div>
        <div><dt>Valor estimado</dt><dd>{money(item.valorEstimado)}</dd></div>
        <div><dt>Data prevista</dt><dd>{date(item.dataPrevista)}</dd></div>
      </dl>
      <section className="detail-section"><h3>Descrição</h3><p className="opportunity-description">{item.descricao || 'Sem descrição.'}</p></section>
    </div>
    <footer className="dialog-footer"><Button variant="secondary" onClick={onStatus}><ArrowRightLeft size={16} />Alterar estágio</Button><Button onClick={onEdit}><Pencil size={16} />Editar</Button></footer>
  </Dialog>
}

export function StatusEditor({ item, onClose }: { item: Oportunidade; onClose: () => void }) {
  const change = useOperation(crm.mudarStatus, {
    message: 'Estágio atualizado.',
    invalidate: [['oportunidades'], ['dashboard']],
    onSuccess: onClose,
  })
  return <Dialog title="Alterar estágio" description={item.titulo} onClose={onClose} busy={change.isPending}>
    <form onSubmit={submitForm((data) => change.mutate({ id: item.id, status: textValue(data, 'status') as Status }))}>
      <div className="dialog-body form-grid">
        <div className="current-stage"><span>Estágio atual</span><StatusBadge status={item.status} /></div>
        <Field label="Novo estágio" name="status" error={change.error}>
          <select name="status" id="status" defaultValue="" required><option value="" disabled>Selecione um estágio</option>
            {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
          </select>
        </Field>
        <FormError error={change.error} />
      </div>
      <FormActions onClose={onClose} pending={change.isPending} label="Atualizar estágio" />
    </form>
  </Dialog>
}
