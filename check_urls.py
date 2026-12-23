import requests

urls = [
    'https://leeyoo-5925.github.io/smart-civil-defense/assets/index-D88c3-rk.js',
    'https://leeyoo-5925.github.io/smart-civil-defense/assets/index-Dy9lCzLh.css',
    'https://leeyoo-5925.github.io/smart-civil-defense/cesium/Cesium.js',
]
for url in urls:
    r = requests.head(url, allow_redirects=True)
    name = url.split('smart-civil-defense/')[-1]
    print(f'{r.status_code} - {name} ({r.headers.get("content-length", "?")} bytes)')
