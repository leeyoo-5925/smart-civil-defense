from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://localhost:5175/twin")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(2000)

    img = page.locator(".twin-viewport img").first
    blocks = page.locator(".twin-scene-block")
    
    # Initial measurements
    img_bbox0 = img.bounding_box()
    block0 = blocks.first.bounding_box()
    print(f"=== INITIAL STATE ===")
    print(f"Image: {img_bbox0['width']:.0f}x{img_bbox0['height']:.0f} at ({img_bbox0['x']:.0f}, {img_bbox0['y']:.0f})")
    print(f"Block[0]: {block0['width']:.0f}x{block0['height']:.0f} at ({block0['x']:.0f}, {block0['y']:.0f})")

    # Click zoom in (aria-label='放大')
    zoom_in = page.locator(".twin-viewport [aria-label='放大']")
    print(f"\nClicking zoom in...")
    zoom_in.click()
    page.wait_for_timeout(300)

    img_bbox1 = img.bounding_box()
    block1 = blocks.first.bounding_box()
    print(f"\n=== AFTER ZOOM IN (120%) ===")
    print(f"Image: {img_bbox1['width']:.0f}x{img_bbox1['height']:.0f} at ({img_bbox1['x']:.0f}, {img_bbox1['y']:.0f})")
    print(f"Block[0]: {block1['width']:.0f}x{block1['height']:.0f} at ({block1['x']:.0f}, {block1['y']:.0f})")

    # Verify
    img_grew = img_bbox1['width'] != img_bbox0['width'] or img_bbox1['height'] != img_bbox0['height']
    block_size_same = abs(block1['width'] - block0['width']) < 2 and abs(block1['height'] - block0['height']) < 2
    print(f"\n=== VERIFICATION ===")
    print(f"Image size changed: {img_grew}")
    print(f"Block size unchanged: {block_size_same}")
    print(f"Block position changed: {abs(block1['x'] - block0['x']) > 2 or abs(block1['y'] - block0['y']) > 2}")

    # Take final screenshot
    page.screenshot(path="shot_twin_final.png", full_page=True)
    print("\nFinal screenshot saved: shot_twin_final.png")
    browser.close()
