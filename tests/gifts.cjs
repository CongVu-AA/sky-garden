process.chdir(require("path").join(__dirname,".."));
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let now=1700000000000,storage=new Map(),n=0,failWrites=false;
function boot(){const c=vm.createContext({console,clock:()=>now,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(failWrites)throw Error('quota test');storage.set(k,String(v));}},window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},setTimeout(){},queueMicrotask:f=>f()});vm.runInContext(`const VW=972,VH=594;const RealDate=Date;Date=class extends RealDate {constructor(...args){super(...(args.length?args:[clock()]));}static now(){return clock();}};const SFX=new Proxy({}, {get:()=>()=>{}});`,c);for(const f of ['data/catalogs','core/state','gameplay/mushroom-machines','gameplay/garden-init','gameplay/garden-actions','ui/hud-dock','ui/upgrade-and-activities','core/progression','core/cloud-progression','gameplay/farming','core/persistence'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),c);vm.runInContext('showToast=()=>{};updateHUD=()=>{};renderDock=()=>{};initGardens();initCareer();restoreProgress();STATE.map="clouds";',c);return c;}
let c=boot();const run=s=>vm.runInContext(s,c),check=s=>{assert.ok(run(s),s);n++};
run(fs.readFileSync('src/assets/registry.js','utf8'))
check('claimGardenCode("__proto__")!==""')
run('STATE.visitingFriend=true')
check('claimGardenCode("GIAP12")!==""&&!STATE.redeemedCodes.GIAP12')
run('STATE.visitingFriend=null;var before=JSON.stringify(STATE.inventory);')
failWrites=true
check('claimGardenCode("GIAP12")!==""&&!STATE.redeemedCodes.GIAP12&&JSON.stringify(STATE.inventory)===before')
failWrites=false
let balance=run('STATE.gold')
for (const code of ['GIAP12','VUONXINH','CHAMSOC','KVTM2026','GIANGSINH','MAYHONG','ZINGME']){
 run('var gift="'+code+'",priorBag={...STATE.inventory},g=STATE.gold,cl=STATE.clover')
 check('claimGardenCode(" "+gift.toLowerCase()+" ")===""')
 check('Object.entries(gardenCodes[gift]).every(([id,v])=>id==="gold"?STATE.gold===g+v:id==="clover"?STATE.clover===cl+v:STATE.inventory[id]===(priorBag[id]||0)+v)')
 if(code==='CHAMSOC')assert.equal(run('STATE.gold'),balance)
 c=boot()
 check('STATE.redeemedCodes["'+code+'"]&&claimGardenCode("'+code+'")!==""')
}
check('STATE.inventory.pot_giap_ty_0===1&&STATE.inventory.crop_heart===3')
run(fs.readFileSync('src/assets/registry.js','utf8'))
run('var nodes={};showModal=()=>{};document.getElementById=k=>nodes[k]??={};document.querySelectorAll=()=>[];openGiftcodeModal()')
for(const code of run('Object.keys(gardenCodes)')){
 run('nodes["inp-giftcode"].value="'+code+'";nodes["inp-giftcode"].oninput()')
 check('!nodes["code-loot"].innerHTML.includes("undefined")&&nodes["btn-submit-code"].disabled')
}
console.log(n,'gift checks')
