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
        
        # -> Open the “Регистрация” page and inspect the registration form.
        # Регистрация link
        elem = page.get_by_role("link", name="Регистрация")
        await elem.click(timeout=10000)
        
        # -> Complete the visible registration fields and submit the form to check whether a new account and family workspace are created.
        # Иван Петров text field
        elem = page.get_by_role("textbox", name="Имя и фамилия")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Family User")
        
        # -> Complete the visible registration fields and submit the form to check whether a new account and family workspace are created.
        # ivan_26 text field
        elem = page.get_by_role("textbox", name="Логин")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("qa_family_20261227")
        
        # -> Complete the visible registration fields and submit the form to check whether a new account and family workspace are created.
        # ivan@mail.ru email field
        elem = page.get_by_role("textbox", name="Email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("qa.family.20261227@example.com")
        
        # -> Complete the visible registration fields and submit the form to check whether a new account and family workspace are created.
        # Например, семья Петровых text field
        elem = page.get_by_role("textbox", name="Название семьи")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Family 20261227")
        
        # -> Complete the visible registration fields and submit the form to check whether a new account and family workspace are created.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль", exact=True)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("BudgetTest123")
        
        # -> Complete the password confirmation and submit the registration form.
        # Ещё раз password field
        elem = page.get_by_role("textbox", name="Повторите пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("BudgetTest123")
        
        # -> Complete the password confirmation and submit the registration form.
        # Зарегистрироваться button
        elem = page.get_by_role("button", name="Зарегистрироваться")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The FamilyBudget dashboard is displayed after registration.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The dashboard URL should include /app.
        await expect(page).to_have_url(re.compile("/app"), timeout=15000), "The dashboard URL should include /app."
        
        # --> The new family workspace “QA Family 20261227” is available on the dashboard.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The dashboard should show the new family workspace.
        await expect(page.locator("#root").nth(0)).to_contain_text("QA Family 20261227", timeout=15000), "The dashboard should show the new family workspace."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    