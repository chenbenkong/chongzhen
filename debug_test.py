from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    
    console_logs = []
    page.on('console', lambda msg: console_logs.append(f"[{msg.type}] {msg.text}"))
    
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    
    page.goto('http://localhost:5173')
    page.wait_for_load_state('networkidle')
    
    print("=== Page loaded ===")
    page.screenshot(path='c:/Users/moli/Desktop/Trae/debug_1_title.png', full_page=True)
    
    click_btn = page.locator('text=开始游戏')
    if click_btn.count() > 0:
        click_btn.click()
        page.wait_for_timeout(500)
        page.screenshot(path='c:/Users/moli/Desktop/Trae/debug_2_origin.png', full_page=True)
        print("=== Clicked start game, on origin select ===")
        
        origin_cards = page.locator('.origin-card')
        print(f"Found {origin_cards.count()} origin cards")
        
        if origin_cards.count() > 0:
            origin_cards.first.click()
            page.wait_for_timeout(1000)
            page.screenshot(path='c:/Users/moli/Desktop/Trae/debug_3_exam.png', full_page=True)
            print(f"=== Clicked first origin card ===")
            
            body_text = page.locator('body').inner_text()
            print(f"Body text (first 500 chars): {body_text[:500]}")
            
            exam_screen = page.locator('.exam-screen')
            print(f"Exam screen visible: {exam_screen.count() > 0}")
            
            if exam_screen.count() == 0:
                all_elements = page.evaluate('''() => {
                    return Array.from(document.querySelectorAll('*')).map(el => ({
                        tag: el.tagName,
                        class: el.className,
                        text: el.textContent?.substring(0, 50)
                    })).filter(e => e.tag !== 'SCRIPT' && e.tag !== 'STYLE' && e.text).slice(0, 20);
                }''')
                print(f"Page elements: {all_elements}")
    else:
        print("No start button found!")
    
    if console_logs:
        print("\n=== Console Logs ===")
        for log in console_logs[:10]:
            print(log)
    
    if errors:
        print("\n=== Errors ===")
        for err in errors[:10]:
            print(err)
    
    browser.close()
