"""
Netlify Drop 自动化部署脚本
将 dist 文件夹上传到 Netlify，获得永久外网地址
"""
import time
import os
from playwright.sync_api import sync_playwright

DIST_DIR = r"d:\项目跟进\2026人防演战平台项目\三系统综合解决方案\设计稿原型\react-app\dist"
NETLIFY_DROP_URL = "https://app.netlify.com/drop"

def main():
    print(f"Starting Netlify Drop deployment...")
    print(f"Source: {DIST_DIR}")
    print(f"Target: {NETLIFY_DROP_URL}")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=False)
        ctx = browser.new_context(viewport={"width": 1280, "height": 900})
        page = ctx.new_page()

        print("Navigating to Netlify Drop...")
        page.goto(NETLIFY_DROP_URL, wait_until="domcontentloaded")
        page.wait_for_timeout(3000)

        print("Looking for drop zone...")

        # 尝试找到 drop zone 并上传文件夹
        # Netlify Drop 使用 file input 来接收上传
        drop_zone = page.locator("[data-testid='dropzone'], [class*='drop'], input[type='file']").first

        if not drop_zone.is_visible():
            print("Trying alternative selectors...")
            # 查找页面上的 file input
            file_input = page.locator("input[type='file']").first
            if not file_input.is_visible():
                # 点击页面中央或上传区域
                page.mouse.click(640, 450)
                page.wait_for_timeout(1000)
                file_input = page.locator("input[type='file']").first

        # 上传文件夹
        if file_input.is_visible():
            print(f"Uploading folder: {DIST_DIR}")
            file_input.set_input_files(DIST_DIR)
            print("Upload started...")

            # 等待上传完成（通常需要 10-30 秒）
            time.sleep(15)

            # 检查页面是否显示成功
            # 成功后 Netlify 会显示部署 URL
            page.wait_for_timeout(5000)

            # 尝试获取 URL
            url_element = page.locator("a[href*='netlify.app'], [class*='url'], [class*='domain']").first
            if url_element.is_visible():
                deployed_url = url_element.get_attribute("href") or url_element.text_content()
                print(f"\n{'='*60}")
                print(f"DEPLOYED URL: {deployed_url}")
                print(f"{'='*60}\n")
            else:
                print("Waiting for deployment URL to appear...")
                # 多等一会儿
                page.wait_for_timeout(10000)

                # 截图保存
                page.screenshot(path="netlify_result.png", full_page=True)
                print("Screenshot saved to netlify_result.png")

                # 打印页面内容供调试
                content = page.content()
                if "netlify.app" in content:
                    print("Found netlify.app URL in page!")
                    import re
                    matches = re.findall(r'https://[a-zA-Z0-9-]+\.netlify\.app', content)
                    if matches:
                        print(f"DEPLOYED URL: {matches[0]}")
                else:
                    print("URL not found in page content. Check netlify_result.png")
        else:
            print("ERROR: Could not find file upload input")
            page.screenshot(path="netlify_error.png")
            print("Error screenshot saved")

        browser.close()

if __name__ == "__main__":
    main()