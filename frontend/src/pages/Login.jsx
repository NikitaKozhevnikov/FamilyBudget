import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { resetDemoData } from '../api/db'
import AuthLayout from '../components/AuthLayout'

export default function Login() {
  const { session, signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  if (session) {
    return <Navigate to="/app" replace />
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setInfo('')
    try {
      signIn(form.identifier, form.password)
      navigate('/app')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleDemo() {
    setError('')
    setInfo('')
    try {
      signIn('demo', '123456')
      navigate('/app')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleReset() {
    resetDemoData()
    setError('')
    setInfo('Демо-данные сброшены. Можно снова войти в демо-режим.')
  }

  return (
    <AuthLayout title="Вход в личный кабинет" subtitle="Введите логин или email и пароль от аккаунта.">
      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="login-identifier">Логин или email</label>
          <input
            id="login-identifier"
            type="text"
            value={form.identifier}
            onChange={(event) => setForm({ ...form, identifier: event.target.value })}
            placeholder="demo или demo@family.ru"
            autoComplete="username"
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Пароль</label>
          <input
            id="login-password"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="Минимум 6 символов"
            autoComplete="current-password"
          />
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">
          Войти
        </button>
      </form>

      <div className="demo-box">
        <p>
          Хотите посмотреть приложение без регистрации? Логин <b>demo</b>, пароль <b>123456</b>.
        </p>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleDemo}>
          Войти в демо-режим
        </button>
      </div>

      {info && <p className="form-success">{info}</p>}

      <p className="auth-switch">
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </p>
      <div className="login-reset">
        <button type="button" className="link-btn" onClick={handleReset}>
          Сбросить демо-данные
        </button>
      </div>
    </AuthLayout>
  )
}
