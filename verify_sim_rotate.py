from playwright.sync_api import sync_playwright
import os

OUT1 = os.path.join(os.path.dirname(__file__), "sim3d_before.png")
OUT2 = os.path.join(os.path.dirname(__file__), "sim3d_after.png")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    ctx = browser.new_context(viewport={"width": 1680, "height": 900}, device_scale_factor=1.2)
    page = ctx.new_page()
    page.goto("http://localhost:5176/simulation", wait_until="domcontentloaded")
    page.wait_for_timeout(7000)
    page.wait_for_selector("canvas", timeout=15000, state="attached")
    page.wait_for_timeout(2500)

    # 取屏幕 canvas
    canvas = page.locator("canvas").first
    box = canvas.bounding_box()
    print("canvas box:", box)
    cx = box["x"] + box["width"] / 2
    cy = box["y"] + box["height"] / 2

    page.screenshot(path=OUT1, full_page=False)
    print("saved before")

    # 鼠标在 canvas 上按住 drag — 模拟 orbit 旋转
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.wait_for_timeout(100)
    # 向右侧水平拖动，使模型绕 Y 轴旋转（视角向左转）
    page.mouse.move(cx + 220, cy + 40, steps=30)
    page.wait_for_timeout(120)
    page.mouse.up()
    page.wait_for_timeout(800)

    page.screenshot(path=OUT2, full_page=False)
    print("saved after")

    browser.close()
