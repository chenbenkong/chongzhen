#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""诊断空白界面问题 - 截图 + 控制台错误"""

from playwright.sync_api import sync_playwright
import sys

URL = "http://localhost:5175/"

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1920, "height": 1080})

        # 收集控制台消息
        console_msgs = []
        page.on("console", lambda msg: console_msgs.append(f"[{msg.type}] {msg.text}"))
        page.on("pageerror", lambda err: console_msgs.append(f"[pageerror] {err}"))

        try:
            page.goto(URL, wait_until="networkidle", timeout=15000)
        except Exception as e:
            print(f"[goto error] {e}")

        page.wait_for_timeout(2000)
        page.screenshot(path="c:/Users/moli/Desktop/Trae/diag-blank.png", full_page=False)

        # 报告控制台日志
        print("=== 控制台消息 ===")
        for m in console_msgs:
            print(m)

        # 报告 DOM
        print("\n=== DOM 状态 ===")
        info = page.evaluate("""() => ({
            rootChildren: document.getElementById('root')?.children?.length || 0,
            rootInnerLen: document.getElementById('root')?.innerHTML?.length || 0,
            loaderExists: !!document.querySelector('.app-loading'),
            bodyBg: getComputedStyle(document.body).backgroundColor,
            bodyColor: getComputedStyle(document.body).color,
            title: document.title,
            url: location.href,
        })""")
        for k, v in info.items():
            print(f"  {k}: {v}")

        # 报告 #root 的 HTML 摘要
        html = page.evaluate("() => document.getElementById('root')?.innerHTML?.slice(0, 800)")
        print(f"\n=== #root innerHTML 摘要 (前 800 字符) ===\n{html}")

        browser.close()

if __name__ == "__main__":
    main()
