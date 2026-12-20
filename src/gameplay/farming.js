// R13 — farming policies. Remake tuning, not historical VNG tables.
// Domain operations use owned slots and resources; UI/render are callers.
const FARM_CARE=Object.freeze({...Object.fromEntries(GARDEN_CROPS.map(s=>[s.id,s.care])),flw_purple:[.75,.80],flw_pink:[.70,.82],flw_snow:[.85,.90],flw_rose:[.65,.75],flw_sunflower:[.68,.82],flw_red:[.72,.75],flw_flame:[.85,.88],crop_onion:[.70,.85],crop_tomato:[.60,.72],crop_cucumber:[.60,.76],crop_monster:[.80,.92],flw_jelly:[.62,.90],flw_coral:[.72,.88]});
function cropCare(id){const [dry,pest]=FARM_CARE[id]||[.75,.8];return {dry,pest};}
function ownedGrowingAreas(){const a=[];for(let f=1;f<=maxCloudFloor();f++)a.push({map:'clouds',floor:f,slots:STATE.floors[f]||[]});if(STATE.level>=5)a.push({map:'mushroom',floor:1,slots:STATE.mushroomSlots});if(STATE.level>=10)a.push({map:'mushroom',floor:2,slots:STATE.mushroomFloor2});if(STATE.level>=15)a.push({map:'twilight',floor:1,slots:STATE.twilightSlots});return a;}
function ownedPlot(slot){if(!slot||STATE.visitingFriend)return null;return ownedGrowingAreas().find(a=>a.slots.includes(slot))||null;}
function syncCropRates(){if(typeof getGrowthProgress!=='function')return;for(const a of ownedGrowingAreas())for(const s of a.slots)if(s.seed)getGrowthProgress(s);for(const s of STATE.greenhouseSlots||[])if(s.seed)getGrowthProgress(s);}
function farmBook(){return STATE.career.farming??={harvests:{},forged:{},upgradeAttempts:0};}
function recordCropHarvest(id){packHarvest(id);const b=farmBook();b.harvests[id]=(b.harvests[id]||0)+1;}
function potOwnedCount(id){return (STATE.inventory[id]||0)+[...Object.values(STATE.floors).flat(),...STATE.mushroomSlots,...STATE.mushroomFloor2,...STATE.twilightSlots].filter(s=>s.pot===id).length;}
// Endgame set bonus is local to the plot area, never applies to basic pots.
function nextPotId(id){
 const i=POT_UPGRADE_CHAIN.indexOf(id);
 return POTS[id]?.family?POTS[id].next:i<0?null:POT_UPGRADE_CHAIN[i+1]||null;
}
function potSetBonus(slot,area=ownedPlot(slot)){
 const family=POTS[slot?.pot]?.family;
 if(family){
   const count=area?.slots.filter(x=>POTS[x.pot]?.family===family).length||0;
   return count>=7?12:count>=5?8:count>=3?5:0;
 }
if(!area||!slot?.pot||potRequired(slot.pot)<35)return 0;return area.slots.filter(s=>s.pot===slot.pot).length>=3?5:0;}
// Failure protection follows the exact upgrade step across pots of that type.
function potUpgradeQuote(slot,useClover=false){
 const pot=POTS[slot?.pot],nextId=nextPotId(slot?.pot);
 if(!ownedPlot(slot)||!pot||!nextId)return {ok:false,nextId,reason:!pot||!ownedPlot(slot)?'Chọn chậu trong vườn nhà.':'Đã đạt cấp tối đa.',rate:0,gold:0,clover:0};
 const i=pot.tier??POT_UPGRADE_CHAIN.indexOf(pot.id);
 const gold=Math.round(POTS[nextId].priceGold*.45);
 const misses=pot.family?(farmBook().misses?.[pot.id]||0):0;
 const base=pot.family?[85,70,55,45][i]:Math.max(45,90-i*6);
 const skill=Math.max(0,Math.min(20,(STATE.personalSkills?.rateLv||0)*2));
 const natural=misses>=4?100:Math.min(100,base+skill+10*misses);
 const boost=Math.min(20,100-natural);
 const clover=boost?(pot.family?[5,12,25,40][i]:120+i*80):0;
 const rate=natural+(useClover?boost:0);
 let reason='';
 if(slot.seed)reason='Thu hoạch hoặc nhổ cây trước khi nâng cấp.';
 else if(STATE.level<potRequired(nextId))reason='Mở ở cấp '+potRequired(nextId)+'.';
 else if(STATE.gold<gold)reason='Thiếu '+fmt(gold-STATE.gold)+' Vàng.';
 else if(useClover&&STATE.clover<clover)reason='Thiếu '+(clover-STATE.clover)+' Cỏ 4 Lá.';
 return {ok:!reason,reason,nextId,gold,clover,rate,misses,boost};
}
function tryUpgradePot(slot,useClover=false,rng=Math.random){
 const q=potUpgradeQuote(slot,useClover);
 if(!q.ok)return {ok:false,reason:q.reason};
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=1)return {ok:false,reason:'Kết quả không hợp lệ.'};
 const success=roll*100<q.rate, book=farmBook();
 STATE.gold-=q.gold;
 if(useClover)STATE.clover-=q.clover;
 book.upgradeAttempts++;
 if(POTS[slot.pot].family){
   book.misses??={};
   if(success)delete book.misses[slot.pot];
   else book.misses[slot.pot]=q.misses+1;
 }
 if(success){slot.pot=q.nextId;STATE.stats.potsUpgraded++;}
 return {ok:true,success,nextId:q.nextId};
}
// Resource-backed alternative to buying a new pot; no RNG, no free inputs.
const POT_RECIPES=Object.freeze([{id:'pot_porcelain',level:12,gold:32000,wood:4,ore:'copper',amount:4},{id:'pot_gold',level:15,gold:48000,wood:6,ore:'gold',amount:4},{id:'pot_frost',level:18,gold:90000,wood:8,ore:'silver',amount:8},
 ...SERIES_POTS.map((p,i)=>({id:p.id,level:Math.max(12,p.required),gold:Math.round(p.priceGold*.65),
 wood:[3,6,10,16,22][p.tier],ore:['copper','silver','gold','gold','gold'][p.tier],amount:[2,4,7,12,18][p.tier]+(GIAP.find(g=>"pot_giap_"+g[0]+"_"+p.tier===p.id)?.[3]??POT_FAMILIES.findIndex(f=>f[1]===p.family))}))]);
function potForgeQuote(id){const r=POT_RECIPES.find(x=>x.id===id),wood=WAREHOUSE_ITEMS.find(w=>w.id==='wh_log');if(!r||!wood)return {ok:false,reason:'Không có công thức.'};const reason=STATE.visitingFriend?'Về vườn nhà.':STATE.level<r.level?`Mở ở cấp ${r.level}.`:STATE.gold<r.gold?'Thiếu Vàng.':wood.count<r.wood?'Thiếu gỗ.':(STATE.ores[r.ore]||0)<r.amount?'Thiếu quặng.':(STATE.inventory[id]||0)>=Number.MAX_SAFE_INTEGER?'Kho đã đầy.':'';return {...r,ok:!reason,reason};}
function forgePot(id){const q=potForgeQuote(id);if(!q.ok)return false;STATE.gold-=q.gold;WAREHOUSE_ITEMS.find(w=>w.id==='wh_log').count-=q.wood;STATE.ores[q.ore]-=q.amount;STATE.inventory[id]=(STATE.inventory[id]||0)+1;const b=farmBook();b.forged[id]=(b.forged[id]||0)+1;return true;}
function guardianStatus(floor,now=Date.now()){const mk=STATE.monkeys[floor],pet=GUARDIAN_PETS[mk?.petId];if(!pet)return null;const seconds=Math.max(0,Math.ceil(((mk.fedUntil||0)-now)/1000));return {pet,seconds,active:seconds>0,bonus:seconds>0?pet.expBonus:0};}
function feedGuardian(floor,now=Date.now()){if(STATE.visitingFriend||!Number.isInteger(floor)||floor<1||floor>maxCloudFloor())return false;const st=guardianStatus(floor,now);if(!st||st.active||!(STATE.inventory.item_banana>0))return false;STATE.inventory.item_banana--;STATE.stats.monkeysFed++;Object.assign(STATE.monkeys[floor],{fedUntil:now+1800000,eatAnim:1.3});return true;}
function guardianCareTick(now=Date.now()){if(STATE.visitingFriend||STATE.map!=='clouds')return false;let changed=false;for(let f=1;f<=maxCloudFloor();f++){const mk=STATE.monkeys[f];if(!guardianStatus(f,now)?.active||now-(mk.lastAutoCatch||0)<=2600)continue;const slots=STATE.floors[f],i=slots.findIndex(s=>s.seed&&s.bug);if(i<0)continue;mk.lastAutoCatch=now;mk.eatAnim=.7;const visible=f===STATE.floorBottom||f===STATE.floorBottom+1;catchBugOnSlot(slots[i],278+i*66,f===STATE.floorBottom?430:228,1,visible);changed=true;}return changed;}
