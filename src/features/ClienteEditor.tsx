import { submitForm, textValue } from '../lib/forms'
import { Dialog, FormActions } from '../components/Dialog'
import { Field, FormError } from '../components/ui'
import { classifications } from '../lib/format'
import type { Classificacao, Cliente } from '../types/crm'
import { crm } from './crm-api'
import { useOperation } from './use-operation'

export function ClienteEditor({ cliente, onClose }: { cliente?: Cliente; onClose: () => void }) {
  const save = useOperation(crm.salvarCliente, {
    message: cliente ? 'Cliente atualizado.' : 'Cliente cadastrado.',
    invalidate: [['clientes'], ['dashboard'], ['oportunidades']],
    onSuccess: onClose,
  })

  return <Dialog title={cliente ? 'Editar cliente' : 'Novo cliente'} onClose={onClose} busy={save.isPending}>
    <form onSubmit={submitForm((data) => save.mutate({ id: cliente?.id, entrada: {
      nome: textValue(data, 'nome').trim(),
      email: textValue(data, 'email').trim(),
      telefone: textValue(data, 'telefone').trim(),
      classificacao: textValue(data, 'classificacao') as Classificacao,
    } }))}>
      <div className="dialog-body form-grid">
        <Field label="Nome" name="nome" error={save.error}><input name="nome" id="nome" defaultValue={cliente?.nome} placeholder="Nome ou razão social" required maxLength={100} /></Field>
        <Field label="E-mail" name="email" error={save.error}><input name="email" id="email" type="email" defaultValue={cliente?.email} placeholder="contato@empresa.com" required maxLength={254} /></Field>
        <div className="form-row">
          <Field label="Telefone" name="telefone" error={save.error} hint="Somente números, com DDD."><input name="telefone" id="telefone" type="tel" inputMode="numeric" defaultValue={cliente?.telefone} placeholder="11999990000" required /></Field>
          <Field label="Classificação do lead" name="classificacao" error={save.error}>
            <select name="classificacao" id="classificacao" defaultValue={cliente?.classificacao ?? ''} required>
              <option value="" disabled>Selecione</option>
              {Object.entries(classifications).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </Field>
        </div>
        <FormError error={save.error} />
      </div>
      <FormActions onClose={onClose} pending={save.isPending} label={cliente ? 'Salvar alterações' : 'Cadastrar cliente'} />
    </form>
  </Dialog>
}
