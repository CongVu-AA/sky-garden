from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
html=(root/'dist/KVTM.html').read_text()
shim='''<script>const __store={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>__store[k]??null,setItem:(k,v)=>__store[k]=String(v)}});</script>'''
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'],headless=True);p=b.new_page(viewport={'width':1200,'height':768});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('https://**/*',lambda r:r.abort());p.set_content(html.replace('<head>','<head>'+shim,1),wait_until='load',timeout=15000);p.wait_for_function('typeof saveReady!=="undefined"&&saveReady&&assetsLoaded===assetKeys.length',timeout=10000)
 assert p.evaluate('assetKeys.length===413&&assetKeys.every(k=>IMAGES[k].naturalWidth>0)');print('PASS 413/413 images; inline Chromium with simulated storage',flush=True)
 p.evaluate('openProfileModal()');assert p.locator('#save-export').count()==1;assert p.locator('#save-now').count()==1;print('PASS save controls present',flush=True)
 p.locator('#save-now').click(timeout=4000);assert p.evaluate('validSave(JSON.parse(localStorage.getItem(SAVE_KEY)))')
 p.evaluate('openQuestsModal()');assert p.locator('#btn-dq-claim').is_disabled();p.evaluate('for(const q of dailyRoundQuests())STATE.stats[q.stat]=STATE.career.questBaseline[q.stat]+q.target;openQuestsModal()');p.locator('#btn-dq-claim').click(timeout=4000);assert p.evaluate('STATE.questRound===2');print('PASS quest UI, next round',flush=True)
 p.evaluate('STATE.level=15;STATE.gold=1000000;STATE.battle.bag=[{id:"x",slot:"helm",stars:2,name:"Mũ 2★",sprite:"gear_helm",hp:100,atk:10},{id:"y",slot:"helm",stars:2,name:"Mũ 2★",sprite:"gear_helm",hp:100,atk:10}];openWarriorUpgradeModal()');p.locator('#btn-eq-fuse').click(timeout=4000);assert p.evaluate('STATE.battle.bag.length===1&&STATE.battle.bag[0].stars===3');print('PASS gear forge UI',flush=True)
 p.evaluate('openQuestsModal()');p.locator('#open-story').click(timeout=4000);assert p.locator('#story-claim').is_disabled();p.evaluate('STATE.stats.watered=(STATE.career.story.base.watered||0)+3;openStoryModal()');p.locator('#story-claim').click(timeout=4000);assert p.evaluate('STATE.career.story.chapter===1');print('PASS story UI, claim and next chapter',flush=True)
 p.evaluate('STATE.level=1;openBuyModal("pot_hermes","pots")');assert p.locator('#do-buy-confirm').is_disabled();print('PASS locked pot purchase UI',flush=True)
 p.evaluate('STATE.level=15;STATE.gold=10000;STATE.clover=20;openKingdomStarModal(STATE.kingdomStars[0])');p.locator('#star-up').click(timeout=4000);assert p.evaluate('STATE.kingdomStars[0].level===1&&STATE.gold===5000&&STATE.clover===10');print('PASS constellation UI, resource deduction',flush=True)
 assert not errors,errors;print('PASS no page errors',flush=True);b.close()
