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
        
        # -> Enter the provided demo credentials in the sign-in form and submit it with “Войти”.
        # demo или demo@family.ru text field
        elem = page.get_by_role("textbox", name="Логин или email")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("demo")
        
        # -> Enter the provided demo credentials in the sign-in form and submit it with “Войти”.
        # Минимум 6 символов password field
        elem = page.get_by_role("textbox", name="Пароль")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("123456")
        
        # -> Enter the provided demo credentials in the sign-in form and submit it with “Войти”.
        # Войти button
        elem = page.get_by_role("button", name="Войти", exact=True)
        await elem.click(timeout=10000)
        
        # -> Open the “Аналитика” section from the dashboard navigation.
        # Аналитика link
        elem = page.get_by_role("link", name="Аналитика")
        await elem.click(timeout=10000)
        
        # -> Change the analytics period to “За всё время” and verify the displayed analytics update.
        # Текущий месяц За всё время dropdown
        elem = page.locator("xpath=/html/body/div/div/div/main/div/div[2]/select").nth(0)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.select_option("")
        
        # -> Click the “Доход” control in the category breakdown and verify the displayed income categories.
        # Доход button
        elem = page.get_by_role("button", name="Доход")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> The analytics summary is displayed.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The analytics summary is displayed.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u0434\u043e\u0445\u043e\u0434\u044b \u043c\u0438\u043d\u0443\u0441 \u0440\u0430\u0441\u0445\u043e\u0434\u044b", timeout=15000), "The analytics summary is displayed."
        
        # --> The income category breakdown is displayed.
        await page.get_by_text("Зарплата315 000 ₽95%").nth(0).scroll_into_view_if_needed()
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The income category breakdown is displayed.
        await expect(page.get_by_text("Зарплата315 000 ₽95%").nth(0)).to_be_visible(timeout=15000), "The income category breakdown is displayed."
        
        # --> The monthly income and expense trend chart is displayed.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The monthly income and expense trend chart is displayed.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u0414\u043e\u0445\u043e\u0434\u044b \u0438 \u0440\u0430\u0441\u0445\u043e\u0434\u044b \u043f\u043e \u043c\u0435\u0441\u044f\u0446\u0430\u043c \u0437\u0430 \u043f\u043e\u0441\u043b\u0435\u0434\u043d\u0438\u0435 6 \u043c\u0435\u0441\u044f\u0446\u0435\u0432", timeout=15000), "The monthly income and expense trend chart is displayed."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    