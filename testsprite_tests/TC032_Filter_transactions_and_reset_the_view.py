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
        
        # -> Open “Операции” and inspect the transaction list, filter controls, and current summary totals.
        # Операции link
        elem = page.get_by_role("link", name="Операции", exact=True)
        await elem.click(timeout=10000)
        
        # -> Search the transaction list for “Кино” and inspect the filtered results.
        # Категория, счёт, комментарий или автор text field
        elem = page.get_by_role("textbox", name="Поиск")
        await elem.wait_for(state="visible", timeout=10000)
        await elem.fill("\u041a\u0438\u043d\u043e")
        
        # -> Set the transaction type filter to expenses and verify the filtered results.
        # Все типы Доходы Расходы dropdown
        elem = page.locator("xpath=/html/body/div/div/div/main/div[2]/div/div[2]/select").nth(0)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.select_option("")
        
        # -> Inspect the account filter choices before narrowing the matching transactions by account.
        # [internal] get_dropdown_options: index=
        
        # -> Filter the matching transactions to the visible account “Основная карта.”
        # Все счета Основная карта Наличные dropdown
        elem = page.locator("xpath=/html/body/div/div/div/main/div[2]/div/div[3]/select").nth(0)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.select_option("")
        
        # -> Inspect the available category filter choices before selecting the matching category.
        # [internal] get_dropdown_options: index=
        
        # -> Select the “Развлечения” category and verify the matching transaction results remain narrowed.
        # Все категории Продукты Жильё Транспорт Кафе и... dropdown
        elem = page.locator("xpath=/html/body/div/div/div/main/div[2]/div/div[4]/select").nth(0)
        await elem.wait_for(state="visible", timeout=10000)
        await elem.select_option("")
        
        # -> Click “Сбросить” and confirm the full transaction list and baseline summary totals return.
        # Сбросить button
        elem = page.get_by_role("button", name="Сбросить")
        await elem.click(timeout=10000)
        
        # --> Assertions to verify final state
        
        # --> Resetting the filters restored the full list of 30 transactions.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The unfiltered transaction list shows 30 operations.
        await expect(page.locator("#root").nth(0)).to_contain_text("\u041d\u0430\u0439\u0434\u0435\u043d\u043e \u043e\u043f\u0435\u0440\u0430\u0446\u0438\u0439 : 30", timeout=15000), "The unfiltered transaction list shows 30 operations."
        
        # --> Resetting the filters restored the unfiltered summary totals: income 330,000 ₽ and expenses 140,000 ₽.
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The unfiltered income total is 330,000 ₽.
        await expect(page.locator("#root").nth(0)).to_contain_text("330\u00a0000 \u20bd", timeout=15000), "The unfiltered income total is 330,000 \u20bd."
        # Assert-outcome: not verified — the export-time check could not be evaluated
        # Assert: The unfiltered expense total is 140,000 ₽.
        await expect(page.locator("#root").nth(0)).to_contain_text("140\u00a0000 \u20bd", timeout=15000), "The unfiltered expense total is 140,000 \u20bd."
        await asyncio.sleep(5)

    finally:
        if context:
            await context.close()
        if browser:
            await browser.close()
        if pw:
            await pw.stop()

asyncio.run(run_test())
    