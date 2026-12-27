# FamilyBudget

Итоговый проект по дисциплине "Разработка приложений на JavaScript" студентов РИС-25-1 и РИС-25-2.
Веб-приложение для совместного учёта семейных доходов и расходов, управления счетами, планирования финансовых целей и просмотра аналитики по категориям.

---

## Технологический стек

* **Frontend:** React 19, Vite 8, React Router 7, CSS3
* **Backend:** Node.js, Express 5, Prisma ORM, PostgreSQL 16, JWT, bcryptjs, Zod
* **Тестирование:** Jest, Supertest (бэкенд), Vitest, React Testing Library (фронтенд)
* **DevOps и CI/CD:** Docker, Docker Compose, GitHub Actions

---

## Вариант 1. Быстрый запуск через Docker (рекомендуемый)

Для запуска всего приложения вместе с базой данных PostgreSQL одной командой выполните в корне репозитория:

```bash
docker compose up --build
```

После сборки сервисы будут доступны по адресам:
* **Фронтенд:** `http://localhost:8080`
* **Бэкенд API:** `http://localhost:3000/api`
* **База данных PostgreSQL:** `localhost:5432`

---

## Вариант 2. Локальный запуск для разработки (без Docker)

### Требования
* **Node.js** версии `20.19+` или `22+`
* **PostgreSQL** версии `15+`

### 1. Запуск бэкенда

1. Перейдите в папку `backend` и установите зависимости:
   ```bash
   cd backend
   npm install
   ```
2. Создайте файл `.env` в папке `backend` со следующими переменными окружения:
   ```env
   PORT=3000
   DATABASE_URL="postgresql://postgres:ПАРОЛЬ@localhost:5432/family_budget?schema=public"
   JWT_SECRET="your-secret-key"
   CORS_ORIGIN="http://localhost:5173"
   ```
3. Создайте базу данных `family_budget` в PostgreSQL, примените схему Prisma, заполните начальные данные и запустите сервер:
   ```bash
   npx prisma generate
   npx prisma db push
   node prisma/seed.js
   npm run dev
   ```
   Сервер запустится на `http://localhost:3000`.

### 2. Запуск фронтенда

1. Откройте новый терминал, перейдите в папку `frontend` и установите зависимости:
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   ```
2. Запустите сервер разработки:
   ```bash
   npm run dev
   ```
   Приложение откроется в браузере по адресу `http://localhost:5173`.

---

## Запуск автотестов

В проекте реализовано **32 автоматических теста**, покрывающих API-эндпоинты, валидацию, бизнес-логику, утилиты и пользовательский интерфейс.

### Тесты бэкенда (Jest + Supertest — 16 тестов)
```bash
cd backend
npm test
```

### Тесты фронтенда (Vitest + React Testing Library — 16 тестов)
```bash
cd frontend
npm test
```

---

## CI/CD (GitHub Actions)

При каждом `push` и создании `Pull Request` в ветку `main` автоматически запускаются линтер и форматтер `.github/workflows/ci.yml`:
1. **CI — Тесты бэкенда:** установка зависимостей и прогон 16 тестов Jest/Supertest.
2. **CI — Тесты и сборка фронтенда:** прогон 16 тестов Vitest и проверка production-сборки Vite.
3. **CD — Сборка и доставка Docker-образов:** выполняется только после успешного прохождения CI (`needs`), собирает образы `backend` и `frontend`.