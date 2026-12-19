from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],headless=True)
 c=b.new_context(viewport={'width':1200,'height':768});p=c.new_page();p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 def serve(r):
  if not r.request.url.startswith('https://kvtm.test/'):return r.abort()
  f=root/r.request.url.split('https://kvtm.test/',1)[1].split('?')[0]
  if f.is_file(): r.fulfill(status=200,content_type=mimetypes.guess_type(f.name)[0] or 'application/octet-stream',path=f)
  else:r.fulfill(status=404,body='not found')
 p.route('https://**/*',lambda route:route.abort())
 html=(root/'dist/KVTM.html').read_text();store={}
 def boot(store):
  import json
  content=html.replace('<head>','<head><script>const __testStore='+json.dumps(store)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>__testStore[k]??null,setItem:(k,v)=>__testStore[k]=String(v),removeItem:k=>delete __testStore[k]}});</script>',1)
  p.set_content(content,wait_until='load',timeout=20000)
 boot(store)
 p.wait_for_function('typeof saveReady!=="undefined"&&saveReady&&assetsLoaded===assetKeys.length',timeout=15000)
 print('boot',p.evaluate('({loaded:assetsLoaded,good:assetKeys.filter(k=>IMAGES[k]?.naturalWidth>0).length,highest:maxCloudFloor()})'),flush=True);assert p.evaluate('assetKeys.length===413&&assetKeys.every(k=>IMAGES[k].naturalWidth>0)')
 p.evaluate('STATE.gold=270000;STATE.xu=400;STATE.level=3;openBuyModal("item_vial_pink","gems")');assert p.locator('#qty-plus').is_disabled();p.locator('#do-buy-confirm').click();assert p.evaluate('STATE.gold===0&&cloudCount("item_vial_pink")===1')
 p.evaluate('openCloudUnlockModal()');p.locator('#cloud-unlock').click();assert p.evaluate('maxCloudFloor()===2&&cloudCount("item_vial_pink")===0')
 p.evaluate('openBuyModal("item_vial_orange","gems")');assert p.locator('#do-buy-confirm').is_disabled();p.locator('[data-pay-mode="xu"]').click();p.locator('#qty-plus').click();p.locator('#do-buy-confirm').click();assert p.evaluate('STATE.xu===0&&cloudCount("item_vial_orange")===2')
 print('PASS purchases and floor 2',flush=True)
 p.evaluate('STATE.activeTab="crate";renderDock()');assert p.locator('[data-item-id="item_vial_orange"] .dock-count').inner_text()=='2';assert p.locator('[data-item-id="item_vial_orange"] img').evaluate('(el)=>el.naturalWidth>0');print('PASS gem in warehouse dock',flush=True)
 p.evaluate('STATE.level=450;STATE.cloudProgress.highest=19;STATE.inventory.item_vial_pink=1;STATE.inventory.item_vial_orange=119;openCloudUnlockModal()');assert p.locator('#cloud-unlock').is_disabled();p.evaluate('STATE.inventory.item_vial_orange=120;openCloudUnlockModal()');p.wait_for_timeout(250);p.screenshot(path=str(root/'docs'/'R9_1_Floor20.png'));p.locator('#cloud-unlock').click();assert p.evaluate('maxCloudFloor()===20&&cloudCount("item_vial_orange")===0&&cloudCount("item_vial_pink")===0')
 p.evaluate('STATE.level=500;STATE.stats.harvested+=100;openRainbowModal()');p.locator('#rainbow-claim').click();p.locator('#rainbow-up').click();assert p.evaluate('STATE.cloudProgress.rainbow===1');p.wait_for_timeout(200);p.screenshot(path=str(root/'docs'/'R9_1_Rainbow.png'));p.evaluate('STATE.map="clouds";STATE.floorBottom=1;STATE.inventory.gem_moonstone=7;openCloudWishModal()');p.locator('#wish-redeem').click();assert p.evaluate('cloudCount("gem_moonstone")===2');p.evaluate('writeProgress()');print('PASS floor20, rainbow, wish',flush=True)
 store=p.evaluate('__testStore');p.close();p=c.new_page();p.on('pageerror',lambda e:errors.append(str(e)));p.route('https://**/*',lambda route:route.abort());boot(store);p.wait_for_function('typeof saveReady!=="undefined"&&saveReady&&assetsLoaded===assetKeys.length',timeout=15000);assert p.evaluate('maxCloudFloor()===20&&STATE.cloudProgress.rainbow===1&&cloudCount("gem_moonstone")===2');print('PASS simulated storage restore',flush=True)
 assert not errors,errors;print('PASS no JS errors',flush=True);b.close()
