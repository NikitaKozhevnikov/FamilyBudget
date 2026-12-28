import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import AuthLayout from '../components/AuthLayout'

export default function Register() {
  const { session, signUp } = useAuth()
  const { t } = useLocale()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    user_name: '',
    login: '',
    email: '',
    group_name: '',
    password: '',
    repeat: ''
  })
  const [error, setError] = useState('')

  if (session) {
    return <Navigate to="/app" replace />
  }

  function update(field, value) {
    setForm({ ...form, [field]: value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.repeat) {
      setError(t('err.password_mismatch'))
      return
    }
    try {
      await signUp({
        user_name: form.user_name,
        login: form.login,
        email: form.email,
        group_name: form.group_name,
        password: form.password
      })
      navigate('/app')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AuthLayout title={t('register.title')} subtitle={t('register.subtitle')}>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="reg-name">{t('register.name')}</label>
            <input
              id="reg-name"
              type="text"
              value={form.user_name}
              onChange={(event) => update('user_name', event.target.value)}
              placeholder={t('register.name_ph')}
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-login">{t('register.login')}</label>
            <input
              id="reg-login"
              type="text"
              value={form.login}
              onChange={(event) => update('login', event.target.value)}
              placeholder={t('register.login_ph')}
              autoComplete="username"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="reg-email">{t('register.email')}</label>
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder={t('register.email_ph')}
            autoComplete="email"
          />
        </div>
        <div className="field">
          <label htmlFor="reg-group">{t('register.group')}</label>
          <input
            id="reg-group"
            type="text"
            value={form.group_name}
            onChange={(event) => update('group_name', event.target.value)}
            placeholder={t('register.group_ph')}
          />
          <small className="field-hint">{t('register.group_hint')}</small>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="reg-password">{t('register.password')}</label>
            <input
              id="reg-password"
              type="password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              placeholder={t('register.password_ph')}
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-repeat">{t('register.repeat')}</label>
            <input
              id="reg-repeat"
              type="password"
              value={form.repeat}
              onChange={(event) => update('repeat', event.target.value)}
              placeholder={t('register.repeat_ph')}
              autoComplete="new-password"
            />
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">
          {t('register.submit')}
        </button>
      </form>

      <p className="auth-switch">
        {t('register.has_account')} <Link to="/login">{t('register.log_in')}</Link>
      </p>
    </AuthLayout>
  )
}