import requests

url = 'https://leeyoo-5925.github.io/smart-civil-defense/assets/renovation-model.glb'
r = requests.head(url, allow_redirects=True, timeout=30)
print('Headers:')
for k, v in r.headers.items():
    print(f'  {k}: {v}')

# Also check building.glb for comparison
url2 = 'https://leeyoo-5925.github.io/smart-civil-defense/assets/building.glb'
r2 = requests.head(url2, allow_redirects=True, timeout=30)
print('\nBuilding.glb headers:')
for k, v in r2.headers.items():
    print(f'  {k}: {v}')

# Download first 12 bytes of renovation model to check GLB header
r3 = requests.get(url, stream=True, timeout=30)
chunk = next(r3.iter_content(chunk_size=12))
print(f'\nGLB header bytes: {chunk.hex()}')
print(f'Magic: {chunk[:4]}')
# GLB header: magic(4) + version(4) + length(4)
import struct
version = struct.unpack('<I', chunk[4:8])[0]
total_length = struct.unpack('<I', chunk[8:12])[0]
print(f'Version: {version}')
print(f'Total length (from header): {total_length}')
print(f'Pages content-length: {r3.headers.get("content-length")}')
