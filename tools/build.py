"""Build self-contained HTML from editable source. Standard library only."""
from pathlib import Path
import base64, json, re, argparse
ROOT = Path(__file__).resolve().parents[1]

def build(split_scripts=False):
    manifest=json.loads((ROOT/'docs/asset-manifest.json').read_text(encoding='utf-8'))
    mime={x['path']:x['mime'] for x in manifest['references']}
    cache={}
    def uri(p):
        p=p.removeprefix('../../')
        if p not in cache:
            cache[p]='data:'+mime[p]+';base64,'+base64.b64encode((ROOT/p).read_bytes()).decode('ascii')
        return cache[p]
    def embed(text):
        return re.sub(r'(?:\.\./\.\./)?assets/[\w./-]+\.(?:png|webp|jpg|gif|mp3|svg)',lambda m:uri(m[0]),text)
    html=(ROOT/'index.html').read_text(encoding='utf-8')
    html=re.sub(r'<link rel="stylesheet" href="(src/[^"]+)"\s*/>',lambda m:'<style>'+embed((ROOT/m[1]).read_text(encoding='utf-8'))+'</style>',html)
    def script(m):
        text=embed((ROOT/m[1]).read_text(encoding='utf-8'))
        text=text.replace('/\\.(?:png|webp|jpe?g|gif|svg)$/i.test(ASSET_DATA[k])','ASSET_DATA[k].startsWith("data:image/")')
        return '<script>'+text+'</script>'
    html=re.sub(r'<script src="(src/[^"]+)"></script>',script,html)
    # favicon only; do not reprocess already embedded URLs
    html=re.sub(r'href="(assets/[^\"]+\.svg)"',lambda m:'href="'+uri(m[1])+'"',html)
    if not split_scripts:
        # Match baseline hoisting within original main script by merging consecutive tags.
        html=re.sub(r'</script>\s*<script>', '\n', html, count=len(manifest['script_order'])-2)
    return html

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--output',default='dist/KVTM.html');args=p.parse_args()
    dst=ROOT/args.output;dst.parent.mkdir(parents=True,exist_ok=True);dst.write_text(build(),encoding='utf-8');print(dst)
