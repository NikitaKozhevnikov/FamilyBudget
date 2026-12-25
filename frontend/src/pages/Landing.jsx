import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Icon from '../components/Icon'
import catHelper from '../assets/cat-helper.png'

const features = [
  {
    icon: 'users',
    title: 'Общий бюджет семьи',
    text: 'Все участники видят одни и те же счета, операции, цели и аналитику.'
  },
  {
    icon: 'list',
    title: 'Доходы и расходы',
    text: 'Записывайте операции по счетам, а поиск и фильтры помогут быстро найти нужное.'
  },
  {
    icon: 'target',
    title: 'Цели и накопления',
    text: 'Копите на отпуск, технику или ремонт и следите за прогрессом каждой цели.'
  },
  {
    icon: 'chart',
    title: 'Простая аналитика',
    text: 'Смотрите, сколько денег пришло и на что ушла большая часть расходов.'
  }
]

const steps = [
  {
    title: 'Создайте семью',
    text: 'Зарегистрируйтесь и получите отдельное пространство для бюджета своей семьи.'
  },
  {
    title: 'Записывайте операции',
    text: 'Записывайте доходы и расходы по своим счетам. Всё остальное посчитается само.'
  },
  {
    title: 'Копите на цели',
    text: 'Создайте цель, пополняйте её и смотрите, сколько уже накоплено.'
  }
]

export default function Landing() {
  const { session } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="landing" id="top">
      <header className="landing-header">
        <div className="container header-inner">
          <a href="#top" className="brand brand-light" onClick={closeMenu}>
            <span className="brand-mark brand-mark-light">
              <Icon name="paw" size={20} />
            </span>
            FamilyBudget
          </a>

          <nav className={`landing-nav ${menuOpen ? 'open' : ''}`}>
            <a href="#features" onClick={closeMenu}>
              Возможности
            </a>
            <a href="#how" onClick={closeMenu}>
              Как это работает
            </a>
            {session ? (
              <Link to="/app" className="btn btn-light btn-sm" onClick={closeMenu}>
                Открыть приложение
              </Link>
            ) : (
              <div className="nav-auth">
                <Link to="/login" className="nav-login" onClick={closeMenu}>
                  Войти
                </Link>
                <Link to="/register" className="btn btn-light btn-sm" onClick={closeMenu}>
                  Регистрация
                </Link>
              </div>
            )}
          </nav>

          <button
            type="button"
            className="header-burger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Меню"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-text">
            <span className="eyebrow">
              <Icon name="paw" size={14} />
              Семейный бюджет онлайн
            </span>
            <h1>
              Семейный бюджет <span>под контролем</span>
            </h1>
            <p className="hero-lead">
              FamilyBudget помогает всей семье вести счета, записывать доходы и расходы, копить на
              общие цели и понимать, куда уходят деньги.
            </p>
            <div className="hero-actions">
              <Link to={session ? '/app' : '/register'} className="btn btn-primary btn-lg">
                {session ? 'Открыть приложение' : 'Начать вести бюджет'}
                <Icon name="arrowRight" size={18} />
              </Link>
              {!session && (
                <Link to="/login" className="btn btn-outline btn-lg">
                  Войти
                </Link>
              )}
            </div>
            <ul className="hero-points">
              <li>
                <Icon name="check" size={16} />
                Бесплатно
              </li>
              <li>
                <Icon name="check" size={16} />
                Для всей семьи
              </li>
              <li>
                <Icon name="check" size={16} />
                Прямо в браузере
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <div className="hero-blob" />
            <img className="hero-cat" src={catHelper} alt="Кот-помощник FamilyBudget" />
            <div className="float-card float-balance">
              <span>Свободно сейчас</span>
              <strong>106 000 ₽</strong>
              <small>
                <Icon name="arrowUp" size={13} />
                на активных счетах семьи
              </small>
            </div>
            <div className="float-card float-goal">
              <div className="float-goal-head">
                <span>Отпуск на море</span>
                <b>28%</b>
              </div>
              <div className="mini-progress">
                <i style={{ width: '28%' }} />
              </div>
              <small>Накоплено 34 000 из 120 000 ₽</small>
            </div>
            <div className="float-badge">
              <Icon name="paw" size={16} />
              Мяу!
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="section section-soft">
        <div className="container">
          <div className="section-head">
            <span className="section-label">Возможности</span>
            <h2>Всё нужное для семейного бюджета</h2>
            <p>Ничего лишнего: операции, цели, семья и понятная аналитика.</p>
          </div>
          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <span className="feature-icon">
                  <Icon name={feature.icon} size={24} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-label">Как это работает</span>
            <h2>Три простых шага</h2>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <article className="step-card" key={step.title}>
                <span className="step-number">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-wrap">
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>Пора навести порядок в семейном бюджете</h2>
              <p>Зарегистрируйтесь и добавьте первую операцию — это займёт меньше минуты.</p>
            </div>
            <Link to={session ? '/app' : '/register'} className="btn btn-light btn-lg">
              {session ? 'Перейти в кабинет' : 'Создать аккаунт'}
              <Icon name="arrowRight" size={18} />
            </Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container footer-inner">
          <div className="brand brand-light">
            <span className="brand-mark brand-mark-light">
              <Icon name="paw" size={18} />
            </span>
            FamilyBudget
          </div>
          <span>Учебный проект студентов РИС-25-1 и РИС-25-2, 2026 год</span>
        </div>
      </footer>
    </div>
  )
}
