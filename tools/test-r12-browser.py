from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'dist/KVTM.html').read_text()
shim='''<script>const __store={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>__store[k]??null,setItem:(k,v)=>__store[k]=String(v)}});</script>'''
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],headless=True);p=b.new_page(viewport={'width':1200,'height':768});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('https://**/*',lambda r:r.abort());p.set_content(html.replace('<head>','<head>'+shim,1),wait_until='load',timeout=16000);p.wait_for_function('typeof saveReady!=="undefined"&&saveReady&&assetsLoaded===assetKeys.length',timeout=10000)
 assert p.evaluate('assetKeys.length===413&&assetKeys.every(k=>IMAGES[k].naturalWidth>0)');print('PASS 413/413 assets',flush=True)
 p.evaluate('openProfileModal()');assert p.locator('#save-status').count()==1;p.locator('#save-now').click(timeout=3000);p.locator('#garden-log').click(timeout=3000);assert p.locator('.r12-garden-row').count()==1;assert p.locator('#log-next').is_disabled();p.screenshot(path='/mnt/data/KVTM_R12_Garden_Log.png',timeout=5000);p.locator('[data-log-row]').first.click(timeout=3000);assert p.evaluate('STATE.map==="clouds"');print('PASS journal navigation + profile save UI',flush=True)
 p.evaluate('openBuyModal("flw_purple","seeds")');p.locator('#do-buy-confirm').click(timeout=3000);assert p.evaluate('STATE.inventory.flw_purple===9&&STATE.gold===5750');p.evaluate('openBuyModal("pot_hermes","pots")');assert p.locator('#do-buy-confirm').is_disabled();print('PASS purchase and lock UI',flush=True)
 p.evaluate('closeModal()');p.locator('#btn-sound').click(timeout=3000);assert p.evaluate('STATE.autoCtrl.sound===false&&JSON.parse(localStorage.getItem(SAVE_KEY)).payload.state.autoCtrl.sound===false');print('PASS audio preference saved',flush=True)
 assert not errors,errors;print('PASS no page errors',flush=True);b.close()
