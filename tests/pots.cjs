process.chdir(require("path").join(__dirname,".."));
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let now=1700000000000,storage=new Map(),n=0,failWrites=false;
function boot(){const c=vm.createContext({console,clock:()=>now,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error('quota test');storage.set(k,String(v));}},window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},setTimeout(){},queueMicrotask:f=>f()});vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate {constructor(...args){super(...(args.length?args:[clock()]));}static now(){return clock();}};const SFX=new Proxy({}, {get:()=>()=>{}});`,c);for(const f of ['data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init','gameplay/garden-actions','ui/hud-dock','ui/upgrade-and-activities','core/progression','core/cloud-progression','gameplay/farming','core/persistence'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);vm.runInContext('showToast=()=>{};updateHUD=()=>{};renderDock=()=>{};initGardens();initCareer();restoreProgress();STATE.map="clouds";',c);return c;}
let c=boot();const run=s=>vm.runInContext(s,c),check=s=>{assert.ok(run(s),s);n++};
run(fs.readFileSync('src/assets/registry.js','utf8'))
check('Object.keys(POTS).length===186&&POT_RECIPES.length===162')
check('buyGardenItem("pot_grove_0",1,"gold")&&STATE.gold===600')
run('var slot=STATE.floors[1][3];STATE.gold=6e8;STATE.clover=5000;STATE.ores={gold:8000,copper:4000,silver:4000};WAREHOUSE_ITEMS.find(x=>x.id==="wh_log").count=2500;')
for(let i=0;i<159;i++){
 run('var p=SERIES_POTS['+i+'];slot.pot=p.id;STATE.level=p.required;')
 assert.ok(fs.existsSync(run("ASSET_DATA[p.id]")))
 check('buyGardenItem(p.id,1,"gold")')
 if(i<44?i%4!==3:(i-44)%5!==4){
 check('!potUpgradeQuote(slot).ok')
 run('STATE.level=POTS[p.next].required;var gold=STATE.gold,fee=potUpgradeQuote(slot).gold')
 check('!tryUpgradePot(slot,false,()=>.99).success&&slot.pot===p.id&&STATE.gold===gold-fee')
 check('tryUpgradePot(slot,true,()=>0).success&&slot.pot===p.next')
 }else check('!tryUpgradePot(slot).ok')
 check('(()=>{STATE.level=150;return forgePot(p.id)})()')
}
check('writeProgress()');c=boot()
check('STATE.floors[1][3].pot==="pot_giap_hoi_4"&&Object.keys(farmBook().forged).length===159')
run('var a=STATE.floors[1];for(let i=0;i<3;i++)a[i].pot="pot_grove_"+i;var g=STATE.gold,e=STATE.exp;')
now+=3600000
check('potSetBonus(a[0])===5&&harvestSlot(a[0],0,0,1,true)&&STATE.gold===g+Math.floor(SEEDS.flw_purple.gold*1.11)&&STATE.exp===e+Math.floor(SEEDS.flw_purple.exp*1.11)')
run('a[2].pot="pot_nova_0"');check('potSetBonus(a[0])===0')
console.log(n,'checks passed')
run(fs.readFileSync('src/assets/registry.js','utf8'))
check('Object.keys(SEEDS).length===46 && Object.keys(FARM_CARE).length===46')
for(let i=0;i<33;i++){
 run('var seed=GARDEN_CROPS['+i+'];STATE.level=seed.level;var plot=STATE.floors[1][3];')
 assert.ok(fs.existsSync(run('ASSET_DATA[seed.id]')))
 check('seed.level===1||(()=>{STATE.level--;let ok=!buyGardenItem(seed.id,1,"gold");STATE.level++;return ok})()')
 check('buyGardenItem(seed.id,1,"gold") && plantCrop(plot,seed.id) && waterCrop(plot)')
 check('!harvestSlot(plot,0,0,1,true)')
 now+=run('seed.growSec')*1000+1000
 check('harvestSlot(plot,0,0,1,true)&&farmBook().harvests[seed.id]===1')
}
check('writeProgress()');c=boot()
check('GARDEN_CROPS.every(s=>farmBook().harvests[s.id]===1)')
console.log(n,'total checks passed')
run(fs.readFileSync('src/assets/registry.js','utf8'))
run(fs.readFileSync('src/ui/shop-and-dialogs.js','utf8'))
run('var html="";showModal=h=>html=h;document.getElementById=()=>({addEventListener(){}});document.querySelectorAll=()=>[]')
for(let i=0;i<34;i++){
 run('openShopModal("pots",0,POT_FAMILIES['+i+'][1])')
 check('html.split("data-buy-id=").length===1+POT_FAMILIES['+i+'][2].length && !html.includes("undefined")')
 run('openPotForgeModal('+(i+1)+')')
 check('html.split("data-forge-pot=").length===1+POT_FAMILIES['+i+'][2].length && !html.includes("undefined")')
}
check('Object.values(POTS).every(p=>ASSET_DATA[p.sprite])')
console.log(n,'including shop and kiln')
run('var row=STATE.floors[1],z=row[3];STATE.level=150;STATE.gold=10000000;z.pot="pot_melody_3";STATE.personalSkills.rateLv=0')
for(const rate of [45,55,65,75]){
 check('potUpgradeQuote(z).rate==='+rate+'&&!tryUpgradePot(z,false,()=>.999).success')
}
check('writeProgress()');c=boot()
run('var row=STATE.floors[1],z=row[3],balance=STATE.clover')
check('potUpgradeQuote(z,true).rate===100&&potUpgradeQuote(z,true).clover===0')
check('tryUpgradePot(z,true,()=>.999).success&&STATE.clover===balance&&z.pot==="pot_melody_4"')
run('z.pot="pot_melody_3"');check('potUpgradeQuote(z).rate===45')
for(const [count,bonus] of [[3,5],[5,8],[7,12]]){
 run('for(let j=0;j<'+count+';j++)row[j].pot="pot_bloom_"+(j%5)')
 check('potSetBonus(row[0])==='+bonus)
}
check('getEffectiveGrowSec({seed:"flw_purple",watered:true,pot:"pot_bloom_4"})===1584')
check('!(()=>{let o=JSON.parse(localStorage.getItem(SAVE_KEY));o.payload.state.career.farming.misses.pot_bloom_1=5;return validSave(o)})()')
console.log(n,'total checks')
