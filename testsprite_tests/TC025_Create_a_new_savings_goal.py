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
        
        # -> Open the sign-in page using the visible “Войти” link.
        # Войти link
        elem = page.get_by_role("navigation").get_by_role("link", name="Войти")
        await elem.click(timeout=10000)
        
        # -> Enter the supplied demo credentials in the login form and submit it.
        # demo или demo@family.ru text field
        elem = page.get_by_role("textbox", name="Логин или email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("demo")
        
        # -> Enter the supplied demo credentials in the login form and submit it.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("123456")
        
        # -> Enter the supplied demo credentials in the login form and submit it.
        # Войти button
        elem = page.get_by_role("button", name="Войти", exact=True)
        await elem.click(timeout=10000)
        
        # -> Open the “Цели” page and inspect the available goal-creation controls.
        # Цели link
        elem = page.get_by_role("link", name="Цели", exact=True)
        await elem.click(timeout=10000)
        
        # -> Open “Новая цель” and inspect the goal-creation form.
        # Новая цель button
        elem = page.get_by_role("button", name="Новая цель")
        await elem.click(timeout=10000)
        
        # -> Create a uniquely named savings goal with a positive target amount by submitting the visible “Создать цель” form.
        # Например, Отпуск на море text field
        elem = page.get_by_role("textbox", name="Название цели")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("\u0422\u0435\u0441\u0442\u043e\u0432\u0430\u044f \u0446\u0435\u043b\u044c 27.12.2026")
        
        # -> Create a uniquely named savings goal with a positive target amount by submitting the visible “Создать цель” form.
        # 120000 number field
        elem = page.get_by_role("spinbutton", name="Нужная сумма, ₽")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("15000")
        
        # -> Create a uniquely named savings goal with a positive target amount by submitting the visible “Создать цель” form.
        # Создать цель button
        elem = page.get_by_role("button", name="Создать цель")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The new goal card for “Тестовая цель 27.12.2026” is displayed.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The new goal card is displayed.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u0422\u0435\u0441\u0442\u043e\u0432\u0430\u044f \u0446\u0435\u043b\u044c 27.12.2026", timeout=15000), "The new goal card is displayed."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    