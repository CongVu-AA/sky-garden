process.chdir(require("path").join(__dirname,".."));
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let now=1700000000000,storage=new Map(),n=0,failWrites=false;
function boot(){const c=vm.createContext({console,clock:()=>now,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error('quota test');storage.set(k,String(v));}},window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},setTimeout(){},queueMicrotask:f=>f()});vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate {constructor(...args){super(...(args.length?args:[clock()]));}static now(){return clock();}};const SFX=new Proxy({}, {get:()=>()=>{}});`,c);for(const f of ['data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init','gameplay/garden-actions','ui/hud-dock','ui/upgrade-and-activities','core/progression','core/cloud-progression','gameplay/farming','core/persistence'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);vm.runInContext('showToast=()=>{};updateHUD=()=>{};renderDock=()=>{};initGardens();initCareer();restoreProgress();STATE.map="clouds";',c);return c;}
let c=boot();const run=s=>vm.runInContext(s,c),check=s=>{assert.ok(run(s),s);n++};
run(fs.readFileSync('src/assets/registry.js','utf8'))
run(fs.readFileSync('src/ui/shop-and-dialogs.js','utf8'))
run(fs.readFileSync('src/ui/planter.js','utf8'))
run('var html="",els={};showModal=h=>html=h;document.getElementById=k=>els[k]??={addEventListener(){}};document.querySelectorAll=()=>[];var row=STATE.floors[1],z=row[3];STATE.level=30;STATE.inventory.crop_heart=2;for(let s of row.slice(0,5))s.pot="pot_clay";z.seed=null;row[4].seed=null;')
for(let order of run('Object.keys(seedOrders)')){
 run('openShopModal("seeds",0,"'+order+'")')
 check('html.includes("seed-order")&&html.split("data-buy-id=").length===11')
 for(let p=0;p<5;p++){
  run('openPlanter(z,"'+order+'",'+p+')')
  check('!html.includes("undefined")&&!html.includes("NaN")&&html.includes("data-sow")')
 }
}
for(let id of run('Object.keys(POTS)')){
 run('z.pot="'+id+'";openPlanter(z)')
 check('html.includes(POTS[z.pot].name)&&!html.includes("undefined")&&potLine(z.pot).includes(POTS[z.pot])')
}
for(const id of run("SERIES_POTS.map(p=>p.id)")){
 run("z.pot="+JSON.stringify(id)+";openUpgradePotModal(z,1,3)")
 check('html.split("data-stage=").length===POTS[z.pot].maxTier+1&&html.includes("Hiện tại")&&html.includes("Kế tiếp")===!!nextPotId(z.pot)')
}
run('z.pot="pot_melody_3";openUpgradePotModal(z,1,3);els["plan-seed"].onclick();els["plan-right"].onclick()')
check('html.includes("Xem thử")&&!html.includes("plan-one")&&z.pot==="pot_melody_3"')
check('!sowGroup(z,"crop_heart",3)&&STATE.inventory.crop_heart===2')
run('STATE.visitingFriend=true')
check('!sowGroup(z,"crop_heart",1)')
run('STATE.visitingFriend=false;STATE.level=1')
check('!sowGroup(z,"crop_iris",1)')
check('sowGroup(z,"crop_heart",2)===2&&z.seed==="crop_heart"&&STATE.inventory.crop_heart===0')
check('!sowGroup(z,"crop_heart",1)')
check('writeProgress()');c=boot()
check('STATE.floors[1][3].seed==="crop_heart"&&STATE.floors[1][3].pot==="pot_melody_3"')
console.log(n,'planter checks')
