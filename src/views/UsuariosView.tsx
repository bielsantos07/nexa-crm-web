import { submitForm, textValue } from '../lib/forms'
import { useQuery } from '@tanstack/react-query'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, Dialog, FormActions } from '../components/Dialog'
import { Avatar, Badge, Button, Empty, ErrorState, Field, FormError, IconButton, PageTitle, SearchInput, TableFooter, TableSkeleton, View } from '../components/ui'
import { crm, queries } from '../features/crm-api'
import { useOperation } from '../features/use-operation'
import { matches, roles } from '../lib/format'
import type { Perfil, Usuario } from '../types/crm'

function UserEditor({ item, onClose }: { item?: Usuario; onClose: () => void }) {
  const save = useOperation(crm.salvarUsuario, {
    message: item ? 'Usuário atualizado.' : 'Usuário cadastrado.',
    invalidate: [['usuarios'], ['sessao'], ['oportunidades'], ['dashboard']],
    onSuccess: onClose,
  })
  return <Dialog title={item ? 'Editar usuário' : 'Novo usuário'} onClose={onClose} busy={save.isPending}>
    <form onSubmit={submitForm((data) => save.mutate({ id: item?.id, entrada: {
      nome: textValue(data, 'nome').trim(),
      email: textValue(data, 'email').trim(),
      senha: textValue(data, 'senha') || undefined,
      perfil: textValue(data, 'perfil') as Perfil,
    } }))}>
      <div className="dialog-body form-grid">
        <Field label="Nome" name="nome" error={save.error}><input name="nome" id="nome" defaultValue={item?.nome} placeholder="Nome completo" required maxLength={100} /></Field>
        <Field label="E-mail" name="email" error={save.error}><input name="email" id="email" type="email" defaultValue={item?.email} placeholder="nome@empresa.com" required maxLength={254} /></Field>
        <Field label="Perfil" name="perfil" error={save.error}><select name="perfil" id="perfil" defaultValue={item?.perfil ?? ''} required>
          <option value="" disabled>Selecione um perfil</option>
          {Object.entries(roles).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></Field>
        <Field label={item ? 'Nova senha' : 'Senha'} name="senha" error={save.error} hint={item ? 'Deixe em branco para manter a senha atual.' : 'Use pelo menos 8 caracteres.'}>
          <input name="senha" id="senha" type="password" autoComplete="new-password" placeholder="Digite uma senha" required={!item} minLength={8} />
        </Field>
        <FormError error={save.error} />
      </div>
      <FormActions onClose={onClose} pending={save.isPending} label={item ? 'Salvar alterações' : 'Cadastrar usuário'} />
    </form>
  </Dialog>
}

type Panel = { type: 'edit'; item?: Usuario } | { type: 'delete'; item: Usuario }

export function UsuariosView() {
  const [search, setSearch] = useState('')
  const [panel, setPanel] = useState<Panel | null>(null)
  const list = useQuery(queries.usuarios())
  const close = () => setPanel(null)
  const remove = useOperation(crm.excluirUsuario, { message: 'Usuário excluído.', invalidate: [['usuarios'], ['sessao']], onSuccess: close })
  const items = (list.data ?? []).filter((user) => matches(`${user.nome} ${user.email} ${roles[user.perfil]}`, search))

  return <View>
    <PageTitle title="Usuários" description="Gerencie quem pode acessar o CRM e os perfis da equipe.">
      <Button onClick={() => setPanel({ type: 'edit' })}><Plus size={18} />Novo usuário</Button>
    </PageTitle>
    <section className="surface table-card">
      <div className="table-toolbar"><SearchInput value={search} onChange={setSearch} placeholder="Buscar usuários…" /></div>
      {list.isPending ? <TableSkeleton /> : list.isError ? <ErrorState error={list.error} retry={() => void list.refetch()} /> : items.length ? <>
        <div className="table-scroll"><table>
          <thead><tr><th>Usuário</th><th>E-mail</th><th>Perfil</th><th className="actions-heading">Ações</th></tr></thead>
          <tbody>{items.map((user) => <tr key={user.id}>
            <td><div className="record-person"><Avatar name={user.nome} /><strong>{user.nome}</strong></div></td>
            <td>{user.email}</td><td><Badge label={roles[user.perfil]} tone={user.perfil === 'ADMINISTRADOR' ? 'violet' : 'blue'} /></td>
            <td><div className="row-actions">
              <IconButton label={`Editar ${user.nome}`} onClick={() => setPanel({ type: 'edit', item: user })}><Pencil size={16} /></IconButton>
              <IconButton className="text-danger" label={`Excluir ${user.nome}`} onClick={() => { remove.reset(); setPanel({ type: 'delete', item: user }) }}><Trash2 size={16} /></IconButton>
            </div></td>
          </tr>)}</tbody>
        </table></div>
        <TableFooter count={items.length} singular="usuário" plural="usuários" />
      </> : <Empty title={search.trim() ? 'Nenhum usuário encontrado' : 'Nenhum usuário cadastrado'} description={search.trim() ? 'Tente buscar por nome, e-mail ou perfil.' : 'Convide a equipe cadastrando suas contas de acesso.'} />}
    </section>
    {panel?.type === 'edit' && <UserEditor item={panel.item} onClose={close} />}
    {panel?.type === 'delete' && <ConfirmDialog title="Excluir usuário?" description={`A conta de “${panel.item.nome}” será removida.`}
      onClose={close} onConfirm={() => remove.mutate(panel.item.id)} pending={remove.isPending} error={remove.error && <FormError error={remove.error} />} />}
  </View>
}
