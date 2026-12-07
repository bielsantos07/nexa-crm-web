import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarClock, Check, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Dialog, FormActions } from '../components/Dialog'
import { Badge, Button, Empty, ErrorState, Field, FormError, IconButton, PageTitle, TableSkeleton, View } from '../components/ui'
import { crm, queries } from '../features/crm-api'
import { hoje, importarRetornosLocais, oportunidadeAberta, prazoRetorno, retornosLocais } from '../features/retornos'
import { useOperation } from '../features/use-operation'
import { errorMessage } from '../lib/api'
import { date } from '../lib/format'
import { submitForm, textValue } from '../lib/forms'
import { useSession } from '../providers/session-context'
import type { Oportunidade, Retorno } from '../types/crm'
import './retornos.css'

const grupos = [
  { id: 'atrasados', titulo: 'Atrasados', tone: 'red' },
  { id: 'hoje', titulo: 'Hoje', tone: 'blue' },
  { id: 'proximos', titulo: 'Próximos dias', tone: 'cyan' },
] as const

type ItemAgenda = { retorno: Retorno; oportunidade: Oportunidade }

function EditorRetorno({ retorno, oportunidades, onClose }: {
  retorno?: Retorno
  oportunidades: Oportunidade[]
  onClose: () => void
}) {
  const [error, setError] = useState<Error | null>(null)
  const salvar = useOperation(crm.salvarRetorno, {
    message: retorno ? 'Retorno atualizado.' : 'Retorno agendado.',
    invalidate: [['retornos']],
    onSuccess: onClose,
  })

  return <Dialog title={retorno ? 'Editar retorno' : 'Agendar retorno'} onClose={onClose} busy={salvar.isPending}>
    <form onSubmit={submitForm((dados) => {
      const oportunidadeId = Number(textValue(dados, 'retorno-oportunidade'))
      const acao = textValue(dados, 'retorno-acao').trim()
      const data = textValue(dados, 'retorno-data')
      if (!acao || !/^\d{4}-\d{2}-\d{2}$/.test(data) || !oportunidades.some((item) => item.id === oportunidadeId)) {
        setError(new Error('Escolha uma oportunidade aberta e informe a ação e a data do retorno.'))
        return
      }
      setError(null)
      salvar.mutate({ id: retorno?.id, entrada: { oportunidadeId, acao, data } })
    })}>
      <div className="dialog-body retorno-form">
        <Field name="retorno-oportunidade" label="Oportunidade">
          <select id="retorno-oportunidade" name="retorno-oportunidade" defaultValue={retorno?.oportunidadeId ?? ''} required>
            <option value="" disabled>Selecione a oportunidade</option>
            {oportunidades.map((item) => <option key={item.id} value={item.id}>{item.cliente.nome} — {item.titulo}</option>)}
          </select>
        </Field>
        <Field name="retorno-acao" label="O que você precisa fazer?">
          <input id="retorno-acao" name="retorno-acao" defaultValue={retorno?.acao} placeholder="Ex.: confirmar aprovação do orçamento" maxLength={160} required />
        </Field>
        <Field name="retorno-data" label="Data do retorno">
          <input id="retorno-data" name="retorno-data" type="date" defaultValue={retorno?.data ?? hoje()} required />
        </Field>
        <FormError error={error ?? salvar.error} />
      </div>
      <FormActions onClose={onClose} pending={salvar.isPending} label={retorno ? 'Salvar alterações' : 'Agendar retorno'} />
    </form>
  </Dialog>
}

function ListaRetornos({ itens, editar, concluir, concluindo }: {
  itens: ItemAgenda[]
  editar: (retorno: Retorno) => void
  concluir: (retorno: Retorno) => void
  concluindo?: boolean
}) {
  return <ul className="retorno-list">
    {itens.map(({ retorno, oportunidade }) => <li className="retorno-item" key={retorno.id}>
      <div className="retorno-item-text">
        <strong>{retorno.acao}</strong>
        <p>{oportunidade.cliente.nome} · <Link className="table-link" to={`/oportunidades?oportunidade=${oportunidade.id}`}>{oportunidade.titulo}</Link></p>
      </div>
      <time className="retorno-date" dateTime={retorno.data}><CalendarClock size={15} aria-hidden="true" />{date(retorno.data)}</time>
      {!retorno.concluidoEm && <div className="retorno-actions">
        <IconButton label={`Editar retorno: ${retorno.acao}`} onClick={() => editar(retorno)} disabled={concluindo}><Pencil size={16} /></IconButton>
        <Button variant="secondary" disabled={concluindo} onClick={() => concluir(retorno)} aria-label={`Concluir retorno: ${retorno.acao}`}><Check size={16} /> Concluir</Button>
      </div>}
    </li>)}
  </ul>
}

export function RetornosView() {
  const { user } = useSession()
  const lista = useQuery(queries.oportunidades())
  const agenda = useQuery(queries.retornos(user?.id))
  const queryClient = useQueryClient()
  const [editor, setEditor] = useState<Retorno | 'novo' | null>(null)
  const conclusao = useOperation(crm.concluirRetorno, { message: 'Retorno concluído.', invalidate: [['retornos']] })
  const importacao = useMutation({
    mutationFn: importarRetornosLocais,
    onSuccess: async ({ importados, restantes, limpezaPendente }) => {
      await queryClient.invalidateQueries({ queryKey: ['retornos'] })
      if (importados) toast.success('Retornos importados para a sua agenda.')
      if (restantes) toast.error('Alguns retornos ficaram no navegador. Confira se as oportunidades ainda estão disponíveis e tente novamente.')
      if (limpezaPendente) toast.error('O navegador manteve as cópias anteriores. Elas podem ser importadas de novo sem duplicação.')
    },
    onError: (erro) => toast.error(errorMessage(erro)),
  })
  const referencia = hoje()
  const quantidadeLocal = retornosLocais(user?.id).length
  const oportunidades = lista.data ?? []
  const abertas = oportunidades.filter(oportunidadeAberta)
  const porId = new Map(oportunidades.map((item) => [item.id, item]))
  const itens = (agenda.data ?? []).flatMap((retorno) => {
    const oportunidade = porId.get(retorno.oportunidadeId)
    return oportunidade ? [{ retorno, oportunidade }] : []
  })
  const pendentes = itens.filter(({ retorno, oportunidade }) => !retorno.concluidoEm && oportunidadeAberta(oportunidade))
    .sort((a, b) => a.retorno.data.localeCompare(b.retorno.data))
  const concluidos = itens.filter(({ retorno }) => retorno.concluidoEm)
    .sort((a, b) => (b.retorno.concluidoEm ?? '').localeCompare(a.retorno.concluidoEm ?? ''))

  function concluir(retorno: Retorno) {
    conclusao.mutate(retorno.id)
  }

  return <View>
    <PageTitle title="Meus retornos" description="Organize os próximos contatos das suas oportunidades.">
      <Button onClick={() => setEditor('novo')} disabled={!abertas.length || !agenda.data || agenda.isError}><Plus size={17} /> Agendar retorno</Button>
    </PageTitle>
    {quantidadeLocal > 0 && user && <section className="surface table-card">
      <div className="table-heading retorno-importacao">
        <div><h2>Retornos da versão anterior</h2><p>Importe os lembretes salvos neste navegador para a sua agenda.</p></div>
        <Button variant="secondary" disabled={!agenda.data || agenda.isError} loading={importacao.isPending}
          onClick={() => importacao.mutate(user.id)}>Importar retornos</Button>
      </div>
    </section>}
    {lista.isError || agenda.isError ? <section className="surface">
      <ErrorState error={lista.error ?? agenda.error} retry={() => { void lista.refetch(); void agenda.refetch() }} />
    </section> : lista.isPending || agenda.isPending ? <TableSkeleton /> : <>
      {pendentes.length ? grupos.map((grupo) => {
        const selecionados = pendentes.filter(({ retorno }) => prazoRetorno(retorno.data, referencia) === grupo.id)
        return selecionados.length > 0 && <section className="surface table-card" key={grupo.id} aria-label={grupo.titulo}>
          <div className="table-heading"><h2>{grupo.titulo}</h2><Badge tone={grupo.tone} label={String(selecionados.length)} /></div>
          <ListaRetornos itens={selecionados} editar={setEditor} concluir={concluir} concluindo={conclusao.isPending} />
        </section>
      }) : <section className="surface">
        <Empty title="Nenhum retorno pendente" description={abertas.length
          ? 'Agende um retorno para lembrar do próximo passo de uma negociação.'
          : 'Cadastre uma oportunidade aberta para agendar seu primeiro retorno.'}>
          {!abertas.length && <Link className="button button-secondary" to="/oportunidades">Ver oportunidades</Link>}
        </Empty>
      </section>}
      {concluidos.length > 0 && <details className="surface table-card retorno-completed">
        <summary className="table-heading"><span>Concluídos ({concluidos.length})</span></summary>
        <ListaRetornos itens={concluidos} editar={setEditor} concluir={concluir} />
      </details>}
    </>}
    {editor && <EditorRetorno retorno={editor === 'novo' ? undefined : editor} oportunidades={abertas}
      onClose={() => setEditor(null)} />}
  </View>
}
