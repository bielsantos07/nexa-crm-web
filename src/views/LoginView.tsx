import { submitForm, textValue } from '../lib/forms'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, BriefcaseBusiness, Eye, EyeOff, LayoutGrid, LockKeyhole, Mail, UsersRound, Workflow } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { Button, Field, FormError, IconButton } from '../components/ui'
import { useSession } from '../providers/session-context'

function LoginArtwork() {
  return <div className="login-art" aria-hidden="true">
    <div className="art-grid" />
    <div className="art-orbit orbit-outer" /><div className="art-orbit orbit-inner" />
    <div className="art-axis art-axis-x" /><div className="art-axis art-axis-y" />
    <div className="art-node node-client"><UsersRound size={23} /></div>
    <div className="art-node node-sales"><BriefcaseBusiness size={23} /></div>
    <div className="art-node node-pipeline"><LayoutGrid size={22} /></div>
    <div className="art-core"><Workflow size={52} strokeWidth={1.65} /></div>
    <div className="art-point point-one" /><div className="art-point point-two" /><div className="art-point point-three" />
  </div>
}

export function LoginView() {
  const { user, isPending, error, signIn } = useSession()
  const { state } = useLocation()
  const [visible, setVisible] = useState(false)
  const login = useMutation({ mutationFn: signIn, gcTime: 0 })
  const from = typeof state?.from === 'string' && state.from.startsWith('/') && !state.from.startsWith('//') ? state.from : '/'
  if (user) return <Navigate to={from} replace />

  return (
    <main className="login-page">
      <section className="login-visual">
        <Brand />
        <LoginArtwork />
        <div className="login-story">
          <h2>Da primeira conversa<br />ao próximo contrato.</h2>
          <p>Gerencie clientes, oportunidades e o funil de vendas da sua agência em um só lugar.</p>
        </div>
      </section>
      <section className="login-form-area">
        <div className="login-mobile-brand"><Brand /></div>
        <motion.div className="login-form-block" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
          <div className="login-heading">
            <span className="login-lock"><LockKeyhole size={20} /></span>
            <h1>Acesse sua conta</h1>
            <p>Entre com seu e-mail e senha do Nexa CRM.</p>
          </div>
          <form className="login-form" onSubmit={submitForm((data) => login.mutate({ email: textValue(data, 'email').trim(), senha: textValue(data, 'senha') }))}>
            <Field label="E-mail" name="email" error={login.error}>
              <div className="input-with-icon"><Mail size={17} /><input name="email" id="email" type="email" autoComplete="username" placeholder="nome@empresa.com" required /></div>
            </Field>
            <Field label="Senha" name="senha" error={login.error}>
              <div className="input-with-icon"><LockKeyhole size={17} /><input name="senha" id="senha" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Digite sua senha" required />
                <IconButton label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVisible(!visible)}><span>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</span></IconButton>
              </div>
            </Field>
            <FormError error={login.error ?? error} />
            <Button type="submit" loading={login.isPending || isPending} className="login-submit">Entrar <ArrowRight size={17} /></Button>
          </form>
        </motion.div>
      </section>
    </main>
  )
}
