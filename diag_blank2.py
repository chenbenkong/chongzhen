from playwright.sync_api import sync_playwright
import sys

URL = "http://localhost:5175/"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1920, "height": 1080})

    console_msgs = []
    page.on("console", lambda msg: console_msgs.append(f"[{msg.type}] {msg.text}"))
    page.on("pageerror", lambda err: console_msgs.append(f"[pageerror] {err}"))

    try:
        page.goto(URL, wait_until="networkidle", timeout=20000)
    except Exception as e:
        print(f"[goto error] {e}", file=sys.stderr)

    page.wait_for_timeout(2500)
    page.screenshot(path="c:/Users/moli/Desktop/Trae/diag-blank.png", full_page=False)

    print("=== 控制台消息 ===")
    for m in console_msgs:
        print(m)

    print("\n=== DOM 状态 ===")
    info = page.evaluate("""() => ({
        rootChildren: document.getElementById('root')?.children?.length || 0,
        rootInnerLen: document.getElementById('root')?.innerHTML?.length || 0,
        loaderExists: !!document.querySelector('.app-loading'),
        bodyBg: getComputedStyle(document.body).backgroundColor,
        bodyColor: getComputedStyle(document.body).color,
        title: document.title,
        url: location.href,
        reactRootExists: !!document.querySelector('[data-reactroot]'),
    })""")
    for k, v in info.items():
        print(f"  {k}: {v}")

    html = page.evaluate("() => document.getElementById('root')?.innerHTML?.slice(0, 1500)")
    print(f"\n=== #root innerHTML (前 1500 字符) ===\n{html}")

    browser.close()
