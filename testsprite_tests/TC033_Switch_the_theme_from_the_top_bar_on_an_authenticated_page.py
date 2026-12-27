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
        
        # -> Open the login page using the visible “Войти” link.
        # Войти link
        elem = page.get_by_role("navigation").get_by_role("link", name="Войти")
        await elem.click(timeout=10000)
        
        # -> Enter the provided demo credentials and submit the sign-in form.
        # demo или demo@family.ru text field
        elem = page.get_by_role("textbox", name="Логин или email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("demo")
        
        # -> Enter the provided demo credentials and submit the sign-in form.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("123456")
        
        # -> Enter the provided demo credentials and submit the sign-in form.
        # Войти button
        elem = page.get_by_role("button", name="Войти", exact=True)
        await elem.click(timeout=10000)
        
        # -> Click the top-bar “Включить тёмную тему” control and verify the interface restyles.
        # Включить тёмную тему button
        elem = page.get_by_role("button", name="Включить тёмную тему")
        await elem.click(timeout=10000)
        
        # -> Click “Включить светлую тему” and verify the dashboard returns to its previous light appearance.
        # Включить светлую тему button
        elem = page.get_by_role("button", name="Включить светлую тему")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The dashboard switched to dark mode after the first theme toggle.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The theme control indicates that dark mode is active.
        await expect(page.get_by_role("button", name="Включить тёмную тему").nth(0)).to_have_attribute("aria-label", "\u0412\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u0441\u0432\u0435\u0442\u043b\u0443\u044e \u0442\u0435\u043c\u0443", timeout=15000), "The theme control indicates that dark mode is active."
        
        # --> The dashboard returned to its light theme after the second toggle.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The theme control indicates that the light theme is active.
        await expect(page.get_by_role("button", name="Включить тёмную тему").nth(0)).to_have_attribute("aria-label", "\u0412\u043a\u043b\u044e\u0447\u0438\u0442\u044c \u0442\u0451\u043c\u043d\u0443\u044e \u0442\u0435\u043c\u0443", timeout=15000), "The theme control indicates that the light theme is active."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    