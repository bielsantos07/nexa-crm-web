import { useQuery } from '@tanstack/react-query'
import { ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, CheckCircle2, CircleDollarSign, Layers3, TrendingUp, UsersRound } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Empty, ErrorState, PageTitle, Skeleton, StatusBadge, TableSkeleton, View } from '../components/ui'
import { queries } from '../features/crm-api'
import { hoje, oportunidadeAberta } from '../features/retornos'
import { date, money, number, stages } from '../lib/format'
import { useSession } from '../providers/session-context'
import type { Dashboard, Oportunidade } from '../types/crm'

function MetricCards({ data }: { data: Dashboard }) {
  const metrics = [
    { label: 'Total de clientes', value: data.totalClientes, icon: UsersRound, tone: 'blue' },
    { label: 'Oportunidades abertas', value: data.oportunidadesAbertas, icon: BriefcaseBusiness, tone: 'violet' },
    { label: 'Oportunidades ganhas', value: data.oportunidadesGanhas, icon: CheckCircle2, tone: 'green' },
    { label: 'Oportunidades perdidas', value: data.oportunidadesPerdidas, icon: ArrowDownRight, tone: 'red' },
  ]
  return <div className="metrics-grid">{metrics.map(({ label, value, icon: Icon, tone }) => (
    <article className="surface metric" key={label}>
      <span className={`metric-icon tone-${tone}`}><Icon size={19} /></span>
      <div><p>{label}</p><strong>{number(value)}</strong></div>
    </article>
  ))}</div>
}

function PipelineChart({ data }: { data: Dashboard }) {
  const max = Math.max(1, ...Object.values(data.distribuicaoPorEstagio))
  return <section className="surface analytics-panel">
    <div className="panel-heading"><span className="panel-icon tone-blue"><Layers3 size={19} /></span><div><h2>Distribuição por estágio</h2><p>{number(data.totalOportunidades)} {data.totalOportunidades === 1 ? 'oportunidade no funil' : 'oportunidades no funil'}</p></div></div>
    <div className="pipeline-chart">
      {stages.map((stage) => {
        const count = data.distribuicaoPorEstagio[stage.id] ?? 0
        return <div className="chart-row" key={stage.id}>
          <span className="chart-name"><i style={{ background: stage.color }} aria-hidden="true" />{stage.label}</span>
          <div className="chart-rail" aria-hidden="true"><motion.div initial={{ width: 0 }} animate={{ width: `${(count / max) * 100}%` }} transition={{ duration: 0.45 }} style={{ background: stage.color }} /></div>
          <strong>{number(count)}</strong>
        </div>
      })}
    </div>
  </section>
}

function Revenue({ data }: { data: Dashboard }) {
  return <section className="surface analytics-panel revenue-panel">
    <div className="panel-heading"><span className="panel-icon tone-green"><TrendingUp size={19} /></span><div><h2>Receita comercial</h2><p>Valores das oportunidades</p></div></div>
    <div className="revenue-box revenue-forecast"><div><span>Receita prevista</span><strong>{money(data.valorEmNegociacao)}</strong><small>Oportunidades em negociação</small></div><CircleDollarSign size={23} aria-hidden="true" /></div>
    <div className="revenue-box revenue-won"><div><span>Receita conquistada</span><strong>{money(data.valorGanho)}</strong><small>Oportunidades ganhas</small></div><ArrowUpRight size={24} aria-hidden="true" /></div>
  </section>
}

function RecentTable({ items }: { items: Oportunidade[] }) {
  const recent = [...items].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.id - a.id).slice(0, 5)
  if (!recent.length) return <Empty title="Nenhuma oportunidade recente" description="As oportunidades cadastradas aparecerão aqui." />
  return <div className="table-scroll"><table>
    <thead><tr><th>Oportunidade</th><th>Cliente</th><th>Estágio</th><th>Valor</th><th>Data prevista</th></tr></thead>
    <tbody>{recent.map((item) => <tr key={item.id}>
      <td><Link className="table-link" to={`/oportunidades?oportunidade=${item.id}`}>{item.titulo}</Link></td>
      <td>{item.cliente.nome}</td><td><StatusBadge status={item.status} /></td>
      <td className="table-value">{money(item.valorEstimado)}</td><td>{date(item.dataPrevista)}</td>
    </tr>)}</tbody>
  </table></div>
}

export function DashboardView() {
  const dashboard = useQuery(queries.dashboard())
  const opportunities = useQuery(queries.oportunidades())
  const { user } = useSession()
  const agenda = useQuery(queries.retornos(user?.id))
  const abertas = new Set(opportunities.data?.filter(oportunidadeAberta).map(({ id }) => id))
  const referencia = hoje()
  const vencendo = agenda.data?.filter((item) => !item.concluidoEm && item.data <= referencia && abertas.has(item.oportunidadeId)).length ?? 0
  return <View>
    <PageTitle title="Visão geral" description="Acompanhe os clientes, o funil e os resultados comerciais.">
      <Link to="/funil" className="button button-secondary">Acessar funil <ArrowRight size={16} /></Link>
    </PageTitle>
    {dashboard.data ? <>
      <MetricCards data={dashboard.data} />
      <div className="analytics-grid"><PipelineChart data={dashboard.data} /><Revenue data={dashboard.data} /></div>
    </> : dashboard.isPending ? <div className="dashboard-loading" role="status" aria-label="Carregando indicadores">
      <div className="metrics-grid">{Array.from({ length: 4 }, (_, index) => <Skeleton className="metric-placeholder" key={index} />)}</div>
      <div className="analytics-grid"><Skeleton className="analytics-placeholder" /><Skeleton className="analytics-placeholder" /></div>
    </div> : <section className="surface"><ErrorState error={dashboard.error} retry={() => void dashboard.refetch()} /></section>}
    <section className="surface table-card">
      <div className="table-heading">
        <div><h2>Meus retornos</h2><p>{vencendo
          ? `${number(vencendo)} ${vencendo === 1 ? 'retorno pendente' : 'retornos pendentes'} para hoje ou em atraso`
          : 'Acompanhe os próximos contatos das suas oportunidades.'}</p></div>
        <Link to="/retornos" className="section-link">Ver agenda <ArrowRight size={15} /></Link>
      </div>
    </section>
    <section className="surface table-card">
      <div className="table-heading"><div><h2>Oportunidades recentes</h2><p>Últimas oportunidades cadastradas</p></div><Link to="/oportunidades" className="section-link">Ver todas <ArrowRight size={15} /></Link></div>
      {opportunities.data ? <RecentTable items={opportunities.data} /> : opportunities.isPending ? <TableSkeleton /> : <ErrorState error={opportunities.error} retry={() => void opportunities.refetch()} />}
    </section>
  </View>
}
