import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'

export default function Register() {
  const { session, signUp } = useAuth()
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

  function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (form.password !== form.repeat) {
      setError('Пароли не совпадают')
      return
    }
    try {
      signUp({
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
    <AuthLayout
      title="Создание аккаунта"
      subtitle="Заполните данные, и для вашей семьи появится отдельный бюджет."
    >
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="field">
            <label htmlFor="reg-name">Имя и фамилия</label>
            <input
              id="reg-name"
              type="text"
              value={form.user_name}
              onChange={(event) => update('user_name', event.target.value)}
              placeholder="Иван Петров"
              autoComplete="name"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-login">Логин</label>
            <input
              id="reg-login"
              type="text"
              value={form.login}
              onChange={(event) => update('login', event.target.value)}
              placeholder="ivan_26"
              autoComplete="username"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="reg-email">Email</label>
          <input
            id="reg-email"
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            placeholder="ivan@mail.ru"
            autoComplete="email"
          />
        </div>
        <div className="field">
          <label htmlFor="reg-group">Название семьи</label>
          <input
            id="reg-group"
            type="text"
            value={form.group_name}
            onChange={(event) => update('group_name', event.target.value)}
            placeholder="Например, семья Петровых"
          />
          <small className="field-hint">Можно оставить пустым — название придумаем сами</small>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="reg-password">Пароль</label>
            <input
              id="reg-password"
              type="password"
              value={form.password}
              onChange={(event) => update('password', event.target.value)}
              placeholder="Минимум 6 символов"
              autoComplete="new-password"
            />
          </div>
          <div className="field">
            <label htmlFor="reg-repeat">Повторите пароль</label>
            <input
              id="reg-repeat"
              type="password"
              value={form.repeat}
              onChange={(event) => update('repeat', event.target.value)}
              placeholder="Ещё раз"
              autoComplete="new-password"
            />
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">
          Зарегистрироваться
        </button>
      </form>

      <p className="auth-switch">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </AuthLayout>
  )
}
