# Отчёт о тестировании FamilyBudget (TestSprite MCP)

---

## 1️⃣ Document Metadata

- **Project Name:** FamilyBudget
- **Date:** 2026-12-28 (актуализация; первичный отчёт — 2026-12-27)
- **Prepared by:** TestSprite AI Team
- **Покрытие:** полный тест-план TC001–TC050 (50 сценариев)

### Описание проекта

FamilyBudget — веб-приложение учёта семейного бюджета: доходы и расходы, счета семьи,
накопительные цели, аналитика с графиками, общее семейное пространство с приглашением
участников, настройки темы (светлая/тёмная) и языка (русский/английский).

Стек: React 19 + Vite (frontend), localStorage-персистентность данных (`frontend/src/api/db.js`),
демо-учётная запись `demo / 123456`.

### Цели тестирования

1. Проверить критические пользовательские сценарии (вход, операции, счета, цели, приглашения).
2. Проверить сохранность сессии и настроек после перезагрузки страницы.
3. Проверить навигацию между публичным лендингом и авторизованной частью.
4. Проверить отображение аналитики и помесячных данных графиков.
5. Выявить регрессии после внесённых изменений (настройки, локализация, графики).
6. Проверить граничные случаи: валидация форм, guard-ограничения, пустые состояния,
   подтверждения при удалении/архивировании.

### Окружение и инструменты

| Компонент | Значение |
|---|---|
| Инструмент | TestSprite MCP (`generateCodeAndExecute`) |
| Движок тестов | Playwright (async API), Chromium headless 1280×720 |
| Тип тестов | Frontend E2E, scope: codebase |
| Режим сервера | production (`vite build` + `vite preview`) |
| Адрес | `http://localhost:5173` |
| Учётная запись | `demo / 123456` (демо-данные сида) |
| Изоляция | каждый тест — новый incognito-контекст Playwright (localStorage не пересекается) |

### Прогоны

| Прогон | Дата (UTC) | Область | Результат |
|---|---|---|---|
| A — полный регрессионный | 27.12.2026, 12:56:37–12:58:51 | TC001–TC030 | 30/30 PASSED |
| B — генерация + прогон | 27.12.2026, ~18:41–18:44 | TC031–TC050 | 19 PASSED / 1 FAILED (TC042) |
| C — повтор TC042 | 27.12.2026, ~19:03 | TC042 | BLOCKED (ограничение платформы) |

---

## 2️⃣ Requirement Validation Summary

### Сводка результатов (по всем 50 тестам)

| Категория | Количество |
|---|---|
| ✅ Passed | **49** |
| ❌ Failed | **0** |
| ⛔ Blocked | **1** (TC042) |
| **Всего** | **50** |
| Процент успешных | **98.00%** |

### Результаты по всем тестам

#### Требование: Аутентификация и вход

| Тест | Название | Статус |
|---|---|---|
| [TC002](./TC002_Sign_in_with_existing_credentials.py) | Sign in with existing credentials | ✅ Passed |
| [TC004](./TC004_Enter_demo_mode_from_the_login_page.py) | Enter demo mode from the login page | ✅ Passed |
| [TC007](./TC007_Restore_the_signed_in_session_after_refresh.py) | Restore the signed-in session after refresh | ✅ Passed |
| [TC049](./TC049_Show_validation_feedback_for_invalid_login.py) | Show validation feedback for invalid login | ✅ Passed |

#### Требование: Регистрация

| Тест | Название | Статус |
|---|---|---|
| [TC010](./TC010_Register_a_new_family_workspace.py) | Register a new family workspace | ✅ Passed |
| [TC047](./TC047_Show_validation_feedback_for_invalid_registration.py) | Show validation feedback for invalid registration | ✅ Passed |

#### Требование: Сессия и выход

| Тест | Название | Статус |
|---|---|---|
| [TC006](./TC006_Log_out_and_return_to_the_public_landing_page.py) | Log out and return to the public landing page | ✅ Passed |
| [TC012](./TC012_Prevent_access_to_the_app_after_logging_out.py) | Prevent access to the app after logging out | ✅ Passed |

#### Требование: Обзор дашборда

| Тест | Название | Статус |
|---|---|---|
| [TC005](./TC005_Review_dashboard_summary.py) | Review dashboard summary | ✅ Passed |
| [TC014](./TC014_Open_transactions_from_dashboard_shortcut.py) | Open transactions from dashboard shortcut | ✅ Passed |
| [TC018](./TC018_Open_all_transactions_from_dashboard.py) | Open all transactions from dashboard | ✅ Passed |
| [TC020](./TC020_Open_all_accounts_from_dashboard.py) | Open all accounts from dashboard | ✅ Passed |
| [TC027](./TC027_Open_all_goals_from_dashboard.py) | Open all goals from dashboard | ✅ Passed |
| [TC030](./TC030_Inspect_monthly_cash_flow_detail.py) | Inspect monthly cash flow detail | ✅ Passed |

#### Требование: Управление транзакциями

| Тест | Название | Статус |
|---|---|---|
| [TC001](./TC001_Create_a_transaction.py) | Create a transaction | ✅ Passed |
| [TC015](./TC015_Edit_a_transaction.py) | Edit a transaction | ✅ Passed |
| [TC019](./TC019_Delete_a_transaction.py) | Delete a transaction | ✅ Passed |
| [TC032](./TC032_Filter_transactions_and_reset_the_view.py) | Filter transactions and reset the view | ✅ Passed |

#### Требование: Управление счетами

| Тест | Название | Статус |
|---|---|---|
| [TC003](./TC003_Create_an_account.py) | Create an account | ✅ Passed |
| [TC024](./TC024_Edit_an_account.py) | Edit an account | ✅ Passed |
| [TC036](./TC036_Archive_an_account.py) | Archive an account | ✅ Passed |
| [TC037](./TC037_Restore_an_archived_account.py) | Restore an archived account | ✅ Passed |
| [TC050](./TC050_Prevent_archiving_the_last_active_account.py) | Prevent archiving the last active account | ✅ Passed |

#### Требование: Накопительные цели

| Тест | Название | Статус |
|---|---|---|
| [TC008](./TC008_Create_and_fund_a_savings_goal.py) | Create and fund a savings goal | ✅ Passed |
| [TC011](./TC011_Fund_a_goal_from_an_active_account.py) | Fund a goal from an active account | ✅ Passed |
| [TC017](./TC017_Complete_a_goal_by_funding_the_full_target.py) | Complete a goal by funding the full target | ✅ Passed |
| [TC025](./TC025_Create_a_new_savings_goal.py) | Create a new savings goal | ✅ Passed |
| [TC034](./TC034_Use_the_maximum_contribution_shortcut.py) | Use the maximum contribution shortcut | ✅ Passed |
| [TC039](./TC039_Delete_a_goal_and_remove_its_contributions.py) | Delete a goal and remove its contributions | ✅ Passed |
| [TC048](./TC048_Show_validation_when_contribution_exceeds_limits.py) | Show validation when contribution exceeds limits | ✅ Passed |

#### Требование: Семья (участники)

| Тест | Название | Статус |
|---|---|---|
| [TC016](./TC016_Allow_a_new_member_to_sign_in_and_reach_the_shared_workspace.py) | Allow a new member to sign in and reach the shared workspace | ✅ Passed |
| [TC022](./TC022_Invite_a_family_member.py) | Invite a family member | ✅ Passed |
| [TC038](./TC038_Remove_a_family_member.py) | Remove a family member | ✅ Passed |

#### Требование: Аналитика и графики

| Тест | Название | Статус |
|---|---|---|
| [TC021](./TC021_Review_analytics_for_a_selected_period.py) | Review analytics for a selected period | ✅ Passed |
| [TC035](./TC035_Open_analytics_views.py) | Open analytics views | ✅ Passed |
| [TC041](./TC041_Switch_analytics_between_expense_and_income_views.py) | Switch analytics between expense and income views | ✅ Passed |
| [TC042](./TC042_Inspect_monthly_analytics_trend.py) | Inspect monthly analytics trend | ⛔ **Blocked** |
| [TC046](./TC046_Show_analytics_empty_state.py) | Show analytics empty state | ✅ Passed |

#### Требование: Настройки — тема

| Тест | Название | Статус |
|---|---|---|
| [TC026](./TC026_Switch_the_theme_from_settings_and_keep_it_after_refresh.py) | Switch the theme from settings and keep it after refresh | ✅ Passed |
| [TC031](./TC031_Switch_theme_and_language.py) | Switch theme and language | ✅ Passed |
| [TC033](./TC033_Switch_the_theme_from_the_top_bar_on_an_authenticated_page.py) | Switch the theme from the top bar on an authenticated page | ✅ Passed |
| [TC044](./TC044_Show_confirmation_after_changing_theme_in_settings.py) | Show confirmation after changing theme in settings | ✅ Passed |

#### Требование: Настройки — язык

| Тест | Название | Статус |
|---|---|---|
| [TC013](./TC013_Persist_settings_after_refresh.py) | Persist settings after refresh | ✅ Passed |
| [TC029](./TC029_Change_the_language_to_English_from_settings_and_keep_it_after_refresh.py) | Change the language to English and keep it after refresh | ✅ Passed |
| [TC045](./TC045_Show_confirmation_after_changing_language_in_settings.py) | Show confirmation after changing language in settings | ✅ Passed |

#### Требование: Лендинг и навигация

| Тест | Название | Статус |
|---|---|---|
| [TC009](./TC009_Open_the_app_from_landing_when_a_session_exists.py) | Open the app from landing when a session exists | ✅ Passed |
| [TC023](./TC023_Navigate_from_landing_page_to_login.py) | Navigate from landing page to login | ✅ Passed |
| [TC028](./TC028_Navigate_from_landing_page_to_registration.py) | Navigate from landing page to registration | ✅ Passed |
| [TC040](./TC040_Open_the_public_landing_page.py) | Open the public landing page | ✅ Passed |
| [TC043](./TC043_Use_landing_page_section_links_to_jump_to_content.py) | Use landing page section links to jump to content | ✅ Passed |

**Итого: 49 из 50 Passed, 0 Failed, 1 Blocked.**

---

## 3️⃣ Coverage & Matching Metrics

- **98.00%** тестов пройдено (49/50); все 50 сценариев тест-плана были запущены
  (0 не запущено), из них 1 (TC042) имеет статус Blocked — ограничение тестовой
  платформы, а не невыполненный сценарий.

| Requirement | Total | ✅ Passed | ❌ Failed | ⛔ Blocked |
|---|---|---|---|---|
| Аутентификация и вход | 4 | 4 | 0 | 0 |
| Регистрация | 2 | 2 | 0 | 0 |
| Сессия и выход | 2 | 2 | 0 | 0 |
| Обзор дашборда | 6 | 6 | 0 | 0 |
| Управление транзакциями | 4 | 4 | 0 | 0 |
| Управление счетами | 5 | 5 | 0 | 0 |
| Накопительные цели | 7 | 7 | 0 | 0 |
| Семья (участники) | 3 | 3 | 0 | 0 |
| Аналитика и графики | 5 | 4 | 0 | 1 |
| Настройки — тема | 4 | 4 | 0 | 0 |
| Настройки — язык | 3 | 3 | 0 | 0 |
| Лендинг и навигация | 5 | 5 | 0 | 0 |
| **Итого** | **50** | **49** | **0** | **1** |

### Исправленные ранее ошибки (подтверждены)

#### TC017 — ❌ Failed (26.12) → ✅ Passed

- **Симптом:** достигнутая цель не показывала дату завершения.
- **Исправление:** строка «Дата завершения: {дата}» на карточке достигнутой цели
  (`actual_date_of_finish`, fallback — дата последнего пополнения), ключ `goal.finished_on`
  в словарях `i18n/ru.js` и `i18n/en.js`.
- **Файлы:** `frontend/src/pages/Goals.jsx`, `frontend/src/i18n/ru.js`, `frontend/src/i18n/en.js`.
- **Подтверждение:** прогоны A, B — ✅ Passed.

#### TC030 — ⛔ Blocked (26.12) → ✅ Passed

- **Симптом:** помесячные данные графика доступны только при hover, точки неинтерактивны.
- **Исправление:** постоянный readout с месяцем (`aria-live`), фокусируемые точки
  (`tabIndex`, `role="button"`, Enter/Space), видимый список `.chart-data`,
  guard пустого массива перенесён до вычисления readout.
- **Файлы:** `frontend/src/components/charts/LineChart.jsx`, `frontend/src/index.css`.
- **Подтверждение:** прогоны A, B — ✅ Passed.

### Регрессионное тестирование (прогон A, 27.12.2026)

- TC001–TC030 после исправлений TC017/TC030: **30/30 PASSED**, регрессий не выявлено.
- Демо-данные и git-состояние после тестов не изменены (изолированные incognito-контексты).

### Прогон B: TC031–TC050 (27.12.2026) — аудит и особые условия

Перед прогоном сценарии TC031–TC050 сверены с актуальным кодом frontend. Отмечены и
честно обойдены (без изменения кода приложения) ограничения:

| Сценарий | Особенность | Как обойдено | Итог |
|---|---|---|---|
| TC036/TC038/TC039 | `window.confirm()` при архивировании/удалении | скрипты принимают диалог | ✅ |
| TC037 | в сиде нет архивных счетов | скрипт сначала архивирует счёт, затем восстанавливает | ✅ |
| TC046 | demo-сид содержит транзакции текущего месяца → графики видны | скрипт регистрирует свежего пользователя (`qa_fresh_20261227`) с пустым датасетом → empty state | ✅ |
| TC043 | burger-кнопка лендинга скрыта на десктопе (`.header-burger { display: none }`, показывается при ≤820px) | на 1280×720 ссылки секций уже видны — скрипт кликает ссылку напрямую; ассерты (секция `#features` видна, URL с `#features`) выполнены. Шаг «открыть toggle» неприменим на десктопном вьюпорте — отклонение шага зафиксировано | ✅ |
| TC050 | guard единственного активного счета | реализован в `api/db.js` (`err.last_account` → notify); в сиде 2 активных счета | ✅ |
| TC047/TC048/TC049 | валидация форм | ошибки из `api/db.js` отображаются в UI (`.form-error`, ошибка модалки) | ✅ |
| TC042 | требует hover по столбцу графика | см. Blocked ниже | ⛔ |

### TC042 — ⛔ Blocked (детали)

- **Сценарий:** «Interact with a monthly bar group → verify monthly income and expense
  values are shown».
- **Прогон B (FAILED):** сгенерированный скрипт реализовал только прокрутку и ассерт
  заголовка секции, шаг взаимодействия со столбцом пропущен; агент увидел только
  агрегатные итоги (Доходы 330 000 ₽ / Расходы 140 000 ₽) без помесячных значений.
- **Прогон C (повтор с явной инструкцией реализовать hover):** BLOCKED — агент TestSprite
  зафиксировал: «the available browser controls do not provide a way to hover the chart
  bars» — в action space платформы нет операции hover, поэтому проверить месячный readout
  в её окружении невозможно.
- **Приложение ни при чём (проверено по коду):** `components/charts/BarChart.jsx`
  поддерживает hover — `onMouseEnter` на `.bar-group` → `setActive(index)` → readout
  переключается с агрегатных totals на месяц и его значения (`shown.label/income/expense`);
  при отсутствии hover readout показывает totals. Ограничение — на стороне TestSprite,
  не frontend.
- **Решение:** согласно правилу «честно зафиксировать BLOCKED, а не подменять результат» —
  TC042 остаётся ⛔ Blocked; результат не подменялся собственным прогоном.
- **Рекомендация:** покрыть сценарий вручную (навести курсор на столбец, сверить readout)
  или дождаться поддержки hover в TestSprite.

---

## 4️⃣ Key Gaps / Risks

1. **TC042 — Blocked:** платформа TestSprite не поддерживает hover; сценарий
   «interact with monthly bar» невыполним в её окружении (см. раздел 3). Не является
   дефектом приложения.
2. **Окружение headless 1280×720:** мобильные элементы (burger-меню лендинга ≤820px)
   недоступны — TC043 проходит через десктопные ссылки; мобильный вьюпорт не покрыт.
3. **Backend не покрыт:** модуль `backend/` (Express + Prisma) E2E-тестами не проверялся —
   данные фронтенда персистируются в localStorage.
4. **Изоляция и демо-данные:** каждый тест выполняется в новом incognito-контексте;
   localStorage пользовательского браузера и сид-данные не затронуты.
5. **Секреты:** в отчёт не включены API-ключи, подписанные S3-URL, пути к
   envs-файлам и конфигурация TestSprite (`testsprite_tests/tmp/` исключён через
   `.gitignore`); сканирование скриптов TC031–TC050 секретов не выявило.
6. **Артефакты прогона:** `testsprite_tests/tmp/test_results.json` и `raw_report.md` —
   служебные файлы (в gitignore); результаты прогонов сохранены во внешнем бэкапе.

---

## 5️⃣ Итоговые выводы

1. **Все 50 сценариев тест-плана (TC001–TC050) покрыты автоматизированными скриптами
   и запущены**: скрипты TC031–TC050 сгенерированы в рамках этой сессии, ранее
   выполненные TC001–TC030 не изменялись. Из 50 запущенных сценариев 49 пройдены,
   1 (TC042) заблокирован ограничением тестовой платформы.
2. **49 из 50 PASSED (98%)**, Failed — 0, Blocked — 1 (TC042 — ограничение платформы
   TestSprite, не приложения).
3. Регрессий после исправлений TC017/TC030 не обнаружено (прогон A: 30/30).
4. Исходный код приложения во время тестирования **не изменялся**; git-состояние
   (коммиты `e235ea0`, `8579da8`) не затронуто.
5. Основная зона непокрытого риска: hover-сценарии графиков (TC042) и отсутствие
   тестов backend-модуля.

**Вердикт:** frontend-часть приложения — **PASS** (49/50; 1 Blocked — ограничение
тестовой платформы, рекомендован ручной контроль).
