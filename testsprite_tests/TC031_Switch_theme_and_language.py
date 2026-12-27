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
        
        # -> Open the “Настройки” page to inspect the available theme and language controls.
        # Настройки link
        elem = page.get_by_role("link", name="Настройки")
        await elem.click(timeout=10000)
        
        # -> Select “Тёмная” and verify that the app interface switches to the dark theme.
        # Тёмная button
        elem = page.get_by_role("button", name="Тёмная")
        await elem.click(timeout=10000)
        
        # -> Select “EN · English” in the language settings and verify that the interface switches to English.
        # EN · English button
        elem = page.get_by_role("button", name="EN · English")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The dark theme is applied.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The theme control indicates that the dark theme is active.
        await expect(page.get_by_role("button", name="Switch to light theme").nth(0)).to_have_attribute("aria-label", "Switch to light theme", timeout=15000), "The theme control indicates that the dark theme is active."
        
        # --> The interface language is English.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The settings page displays its labels in English.
        await expect(page.locator("#root").nth(0)).to_contain_text("Appearance and interface language.", timeout=15000), "The settings page displays its labels in English."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    