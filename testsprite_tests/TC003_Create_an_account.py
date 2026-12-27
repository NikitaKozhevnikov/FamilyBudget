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
        
        # -> Open the sign-in page by selecting the visible “Войти” link.
        # Войти link
        elem = page.get_by_role("navigation").get_by_role("link", name="Войти")
        await elem.click(timeout=10000)
        
        # -> Enter the supplied demo credentials and submit the sign-in form.
        # demo или demo@family.ru text field
        elem = page.get_by_role("textbox", name="Логин или email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("demo")
        
        # -> Enter the supplied demo credentials and submit the sign-in form.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("123456")
        
        # -> Enter the supplied demo credentials and submit the sign-in form.
        # Войти button
        elem = page.get_by_role("button", name="Войти", exact=True)
        await elem.click(timeout=10000)
        
        # -> Open the “Счета” section to view the family’s accounts.
        # Счета link
        elem = page.get_by_role("link", name="Счета", exact=True)
        await elem.click(timeout=10000)
        
        # -> Open the “Новый счёт” form to begin creating a new account.
        # Новый счёт button
        elem = page.get_by_role("button", name="Новый счёт")
        await elem.click(timeout=10000)
        
        # -> Enter a unique account name and a zero opening balance, then create the account.
        # Например, Зарплатная карта text field
        elem = page.get_by_role("textbox", name="Название счёта")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("QA Test Account 2026-12-27")
        
        # -> Enter a unique account name and a zero opening balance, then create the account.
        # 0 number field
        elem = page.get_by_role("spinbutton", name="Начальный остаток, ₽")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("0")
        
        # -> Enter a unique account name and a zero opening balance, then create the account.
        # Создать счёт button
        elem = page.get_by_role("button", name="Создать счёт")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The new account “QA Test Account 2026-12-27” appears in the active accounts list.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The new account name appears on the accounts page.
        await expect(page.locator("#root").nth(0)).to_contain_text("QA Test Account 2026-12-27", timeout=15000), "The new account name appears on the accounts page."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    