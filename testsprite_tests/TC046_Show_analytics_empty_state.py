import asyncio
import re
from playwright import async_api
from playwright.async_api import expect

async def run_test():
    pw = None
    browser = None
    context = None

    try:
        # Start a Playwright session in asynchronous mode
        pw = await async_api.async_playwright().start()

        # Launch a Chromium browser in headless mode with custom arguments
        browser = await pw.chromium.launch(
            headless=True,
            args=[
                "--window-size=1280,720",
                "--disable-dev-shm-usage",
                "--ipc=host",
                "--single-process"
            ],
        )

        # Create a new browser context (like an incognito window)
        context = await browser.new_context()
        # Wider default timeout to match the agent's DOM-stability budget;
        # auto-waiting Playwright APIs (expect, locator.wait_for) inherit this.
        context.set_default_timeout(15000)

        # Open a new page in the browser context
        page = await context.new_page()

        # Interact with the page elements to simulate user flow
        # -> navigate
        await page.goto("http://localhost:5173")
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        
        # -> Open the Analytics page and check whether an empty-state message appears instead of charts.
        await page.goto("http://localhost:5173/app/analytics")
        try:
            await page.wait_for_load_state("domcontentloaded", timeout=5000)
        except Exception:
            pass
        
        # -> Open the registration page to create a fresh user for the empty-dataset analytics check.
        # Регистрация link
        elem = page.get_by_role("link", name="Регистрация")
        await elem.click(timeout=10000)
        
        # -> Complete the registration form and submit it to create a fresh account with no transactions.
        # Иван Петров text field
        elem = page.get_by_role("textbox", name="Имя и фамилия")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Fresh User")
        
        # -> Complete the registration form and submit it to create a fresh account with no transactions.
        # ivan_26 text field
        elem = page.get_by_role("textbox", name="Логин")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("qa_fresh_20261227")
        
        # -> Complete the registration form and submit it to create a fresh account with no transactions.
        # ivan@mail.ru email field
        elem = page.get_by_role("textbox", name="Email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("qa_fresh_20261227@example.com")
        
        # -> Complete the registration form and submit it to create a fresh account with no transactions.
        # Например, семья Петровых text field
        elem = page.get_by_role("textbox", name="Название семьи")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Fresh Family")
        
        # -> Complete the registration form and submit it to create a fresh account with no transactions.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль", exact=True)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("FreshTest2026!")
        
        # -> Complete the password confirmation and submit the registration form.
        # Ещё раз password field
        elem = page.get_by_role("textbox", name="Повторите пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("FreshTest2026!")
        
        # -> Complete the password confirmation and submit the registration form.
        # Зарегистрироваться button
        elem = page.get_by_role("button", name="Зарегистрироваться")
        await elem.click(timeout=10000)
        
        # -> Open the “Аналитика” page and verify the empty-state message appears without analytics charts.
        # Аналитика link
        elem = page.get_by_role("link", name="Аналитика")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The page displays an empty-state message because there are no expenses for the current month.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The current-month no-expenses empty-state message is visible.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u041c\u044f\u0443! \u0417\u0430 \u0442\u0435\u043a\u0443\u0449\u0438\u0439 \u043c\u0435\u0441\u044f\u0446 \u0440\u0430\u0441\u0445\u043e\u0434\u043e\u0432 \u043f\u043e\u043a\u0430 \u043d\u0435\u0442. \u041f\u043e\u043f\u0440\u043e\u0431\u0443\u0439\u0442\u0435 \u0432\u044b\u0431\u0440\u0430\u0442\u044c \u0434\u0440\u0443\u0433\u043e\u0439 \u043f\u0435\u0440\u0438\u043e\u0434.", timeout=15000), "The current-month no-expenses empty-state message is visible."
        
        # --> The category and monthly analytics sections show empty-data states instead of charts.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The category analytics section reports that there is no data.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u0417\u0430 \u0442\u0435\u043a\u0443\u0449\u0438\u0439 \u043c\u0435\u0441\u044f\u0446 \u0434\u0430\u043d\u043d\u044b\u0445 \u043d\u0435\u0442", timeout=15000), "The category analytics section reports that there is no data."
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The monthly analytics section reports that there is too little data for a chart.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u041f\u043e\u043a\u0430 \u043c\u0430\u043b\u043e \u0434\u0430\u043d\u043d\u044b\u0445 \u0434\u043b\u044f \u0433\u0440\u0430\u0444\u0438\u043a\u0430", timeout=15000), "The monthly analytics section reports that there is too little data for a chart."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    