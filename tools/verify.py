"""Check every source asset path, bytes, SHA-256 and source entrypoint dependency."""
from pathlib import Path
import json,hashlib,re,sys
ROOT=Path(__file__).resolve().parents[1]
m=json.loads((ROOT/'docs/asset-manifest.json').read_text(encoding='utf-8'))
seen={}; errors=[]
for item in m['references']:
    p=item['path']; f=ROOT/p
    if p not in seen:
        if not f.is_file():errors.append('Missing '+p);continue
        raw=f.read_bytes();seen[p]=(len(raw),hashlib.sha256(raw).hexdigest())
    if seen[p]!=(item['bytes'],item['sha256']):errors.append('Mismatch '+p)
actual={p.relative_to(ROOT).as_posix() for p in (ROOT/'assets').rglob('*') if p.is_file()}
if actual!=set(seen):errors.append('Asset file set mismatch: '+str(actual^set(seen)))
html=(ROOT/'index.html').read_text(encoding='utf-8')
for p in m['script_order']+m['stylesheet_order']:
    if not (ROOT/p).is_file() or p not in html:errors.append('Missing entrypoint '+p)
for f in [ROOT/'index.html',*(ROOT/'src').rglob('*.js'),*(ROOT/'src').rglob('*.css')]:
    for path in re.findall(r'(?:\.\./\.\./)?assets/[\w./-]+\.(?:png|webp|jpg|gif|mp3|svg)',f.read_text(encoding='utf-8')):
        if path.removeprefix('../../') not in seen:errors.append(f'Unregistered {path} in {f.name}')
original=ROOT/'release/KVTM_R7_6_Original.html'
if hashlib.sha256(original.read_bytes()).hexdigest()!=m['baseline_sha256']:errors.append('Original baseline checksum mismatch')
if errors:print('\n'.join(errors));sys.exit(1)
print(f"PASS: {len(seen)} files, {len(m['references'])} references, original SHA-256 verified")
