import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { resetDemoData } from '../api/db'
import AuthLayout from '../components/AuthLayout'

export default function Login() {
  const { session, signIn } = useAuth()
  const { t } = useLocale()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (session) {
    return <Navigate to="/app" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')
    try {
      await signIn(form.identifier, form.password)
      navigate('/app')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDemo() {
    setError('')
    setInfo('')
    try {
      await signIn('demo', '123456')
      navigate('/app')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleReset() {
    resetDemoData()
    setError('')
    setInfo(t('login.reset_info'))
  }

  return (
    <AuthLayout title={t('login.title')} subtitle={t('login.subtitle')}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-identifier">{t('login.identifier')}</label>
          <input
            id="login-identifier"
            type="text"
            value={form.identifier}
            onChange={(event) => setForm({ ...form, identifier: event.target.value })}
            placeholder={t('login.identifier_ph')}
            autoComplete="username"
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">{t('login.password')}</label>
          <input
            id="login-password"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder={t('login.password_ph')}
            autoComplete="current-password"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">
          {t('login.submit')}
        </button>
      </form>

      <div className="demo-box">
        <p>
          {t('login.demo_lead')} <b>demo</b>
          {t('login.demo_mid')} <b>123456</b>.
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleDemo}>
          {t('login.demo_btn')}
        </button>
      </div>

      {info && <p className="form-success">{info}</p>}

      <p className="auth-switch">
        {t('login.no_account')} <Link to="/register">{t('login.sign_up')}</Link>
      </p>
      <div className="login-reset">
        <button type="button" className="link-btn" onClick={handleReset}>
          {t('login.reset')}
        </button>
      </div>
    </AuthLayout>
  )
}
