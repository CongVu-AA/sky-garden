// R8: offline progression policy. Tunable remake values, not recovered VNG tables.
const PROGRESSION = Object.freeze({ machineMs: 3600000, clamMs: 14400000, treeMs: 600000, giftLimit: 1 });
function expRequired(level) { return Math.round(1500 + 450 * Math.max(1, level) + 18 * Math.pow(Math.max(1, level), 1.65)); }
function maxCloudFloor() { return STATE.cloudProgress?.highest || 1; }
function cloudUnlocked(floor) { return STATE.visitingFriend ? floor <= 2 : floor <= maxCloudFloor(); }
const MAP_LEVELS=Object.freeze({mushroom:5,forest:8,mine:12,twilight:15,arena:8,expedition:12});
function canEnterMap(map){const lv=MAP_LEVELS[map]||1;if(STATE.level<lv){showToast(`Mở khu vực ở cấp ${lv}.`);return false;}return true;}
function floorRequired(floor) { return CLOUD_RULES[floor]?.level || 1; }
function durationText(seconds) { const s=Math.max(0,Math.ceil(seconds)); return s>=3600 ? `${Math.floor(s/3600)} giờ${s%3600 ? ` ${Math.floor(s%3600/60)} phút` : ''}` : s>=60 ? `${Math.floor(s/60)} phút${s%60 ? ` ${s%60} giây` : ''}` : `${s} giây`; }
function dayKey(now=Date.now()) { const d=new Date(now); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function syncDaily(now=Date.now()) {
 const day=dayKey(now); if (STATE.daily?.date && STATE.daily.date >= day) return false;
 STATE.daily={date:day,baseline:{...STATE.stats},photoClaims:0,giftClaims:0,arenaAttempts:0,friendClaims:0};
 STATE.daily.orders=newOrders();
 STATE.questsClaimed={}; STATE.friendActions={}; if(STATE.career){STATE.career.questBaseline={...STATE.stats};STATE.career.wheelPaid=0;} STATE.flyingGifts?.forEach(g=>g.alive=true);STATE.netEnergy=Math.max(STATE.netEnergy,30); STATE.wheelFreeLeft=1; STATE.questRound=1;
 if(STATE.expedition) STATE.expedition.freeLeft=3;
 return true;
}
function claimFriendAction(){syncDaily();if((STATE.daily.friendClaims||0)>=10){showToast("Đã nhận đủ 10 lượt chăm sóc vườn bạn hôm nay.");return false;}STATE.daily.friendClaims=(STATE.daily.friendClaims||0)+1;return true;}
function dailyProgress(stat) { return Math.max(0,(STATE.stats[stat]||0)-(STATE.daily?.baseline?.[stat]||0)); }
const WARRIOR_BASE={war_tomato:[672,185],war_potato:[710,170],war_cucumber:[640,198],war_eggplant:[690,180],war_onion:[660,190]};
function warriorCombatStats(w){const [hp,atk]=WARRIOR_BASE[w.id]||[672,185];const g=w.gear||{};const baseHp=Math.floor(hp*(1+(w.lvl-1)*0.10)),baseAtk=Math.floor(atk*(1+(w.lvl-1)*0.08));return {baseHp,baseAtk,hp:baseHp+['helm','armor','gem1','gem2','gem3','gem4'].reduce((n,k)=>n+(g[k]||0)*145,0),atk:baseAtk+(g.weapon||0)*55+((g.gem1||0)+(g.gem3||0))*26};}
const SEED_LEVELS={...Object.fromEntries(GARDEN_CROPS.map(s=>[s.id,s.level])),flw_purple:1,flw_pink:1,flw_snow:5,flw_rose:8,flw_sunflower:12,flw_red:19,flw_flame:24,crop_onion:15,crop_tomato:18,crop_cucumber:22,crop_monster:8,flw_jelly:10,flw_coral:14};
function canUseSeed(id){return STATE.level>=(SEED_LEVELS[id]||1);}
function initCareer() {
 Object.assign(STATE,{level:1,exp:0,expNext:expRequired(1),gold:6000,clover:0,xu:0,arenaScore:0,netEnergy:30,twilightSec:0,kingdomBoostActive:false,fireflyCount:0,fireflyEggSec:60,questRound:1,ores:{copper:0,silver:0,gold:0}});
 for(const id of Object.keys(STATE.inventory)) STATE.inventory[id]=0;
 Object.assign(STATE.inventory,{pot_clay:3,flw_purple:8,flw_pink:4,fert_1:1,tool_watering_can:1,bug_net:1,item_banana:1,pet_monkey:1});
 for(const w of WAREHOUSE_ITEMS) w.count=0;
 for(const f of Object.keys(STATE.floors)) for(const s of STATE.floors[f]) Object.assign(s,{pot:null,seed:null,decor:null,plantedAt:0,watered:false,fertBoost:0,bug:null});
 for(const mk of Object.values(STATE.monkeys)) Object.assign(mk,{petId:null,fedUntil:0,eatAnim:0,lastAutoCatch:0});
 STATE.cloudProgress = newCloudProgress(); STATE.floor20Unlocked=false;
 const now=Date.now();
 for(let i=0;i<3;i++) Object.assign(STATE.floors[1][i],{pot:'pot_clay',seed:'flw_purple',plantedAt:now,watered:false});
 STATE.droppedCoins=[];
 // Preserve map geometry but remove free high-tier pots and pre-grown harvests.
 for(const list of [STATE.twilightSlots,STATE.mushroomSlots,STATE.mushroomFloor2]) for(const s of list) Object.assign(s,{pot:null,seed:null,plantedAt:0,watered:false,fertBoost:0,bug:null});
 for(const cl of STATE.pearlClams) cl.readyAt=now+PROGRESSION.clamMs;
 for(const s of STATE.greenhouseSlots) Object.assign(s,{plantedAt:now,watered:false,fertBoost:0});
 STATE.roomFireflies=[]; STATE.mushroomDecors={1:[],2:[]}; STATE.lastBugSpawnAt=now;
 STATE.personalSkills={expLv:0,goldLv:0,timeLv:0,rateLv:0,points:0};
 STATE.expedition={tickets:0,freeLeft:3,cleared:{}};
 STATE.kingdomStars.forEach(s=>{s.active=false;s.level=0; s.val=0;}); refreshStarLabels();
 STATE.battle.allies.forEach(w=>{w.lvl=1;Object.keys(w.gear).forEach(k=>w.gear[k]=0);}); STATE.battle.bag=[];
 STATE.mushMachines[1].lastCollectAt=now; STATE.mushMachines[2].lastCollectAt=now;
 STATE.mineReadyAt=0;STATE.daily=null;syncDaily(now);
}

// R10 remake policies: progressively unlocked daily rounds and resource-backed gear.
function repairCareer(){
 if(!STATE.career||typeof STATE.career!=='object')STATE.career={};
 const c=STATE.career;c.questBaseline??={...(STATE.daily?.baseline||STATE.stats)}; c.questBaseline.cropHarvested??=c.questBaseline.harvested||0;c.wheelPaid??=0;c.lastExpedition??=null;c.bossReadyAt??=0; c.story??={chapter:0,base:{...STATE.stats}}; c.story.base??={...STATE.stats}; c.story.chapter=Math.max(0,Math.min(STORY.length,Number.isInteger(c.story.chapter)?c.story.chapter:0));
 for(const q of DAILY_QUESTS)if(STATE.questsClaimed[q.id])STATE.questsClaimed[`r1_${q.id}`]=true;
 STATE.questRound=Math.max(1,Math.min(3,Number.isInteger(STATE.questRound)?STATE.questRound:1));
 if(dailyRoundQuests().every(q=>STATE.questsClaimed[q.id])&&STATE.questRound<3){STATE.questRound++;c.questBaseline={...STATE.stats};}
 for(const k of Object.keys(STATE.expedition.cleared||{}))STATE.expedition.cleared[k]=Math.max(0,Math.min(5,Math.floor(STATE.expedition.cleared[k]||0)));
}
function dailyRoundQuests(){
 const round=STATE.questRound||1;
 const base=DAILY_QUESTS.filter(q=>q.id!=='q_upgrade'&&q.id!=='q_arena'||STATE.level>=8);
 const ids=round===1?['q_harvest','q_plant','q_bugs']:round===2?['q_harvest','q_plant','q_monkey']:['q_harvest','q_plant',STATE.level>=8?'q_arena':'q_bugs'];
 return ids.map(id=>base.find(q=>q.id===id)).filter(Boolean).map(q=>({...q,id:`r${round}_${q.id}`,target:q.target+(q.stat==='cropHarvested'||q.stat==='planted'?(round-1)*2:0),title:q.title.replace(/\d+/,String(q.target+(q.stat==='cropHarvested'||q.stat==='planted'?(round-1)*2:0))),rewardGold:Math.floor((q.rewardGold||0)*.3),rewardExp:Math.floor((q.rewardExp||0)*.5)}));
}
function roundProgress(stat){return Math.max(0,(STATE.stats[stat]||0)-(STATE.career.questBaseline[stat]||0));}
function claimDailyRound(){
 if(STATE.visitingFriend)return [];syncDaily();const quests=dailyRoundQuests();if(quests.every(q=>STATE.questsClaimed[q.id])||quests.some(q=>!STATE.questsClaimed[q.id]&&roundProgress(q.stat)<q.target))return [];
 const pending=quests.filter(q=>!STATE.questsClaimed[q.id]);for(const q of pending){STATE.questsClaimed[q.id]=true;STATE.gold+=q.rewardGold||0;STATE.clover+=q.rewardClover||0;STATE.xu+=q.rewardXu||0;if(q.rewardItem){const [id,n]=q.rewardItem;STATE.inventory[id]=(STATE.inventory[id]||0)+n;}if(q.rewardExp)gainExp(q.rewardExp);}
 if(STATE.questRound<3){STATE.questRound++;STATE.career.questBaseline={...STATE.stats};}
 if(STATE.level>=12)STATE.expedition.tickets++;
 return pending;
}
function warriorLevelCost(w){return 12000+4000*w.lvl;}
function enhanceCost(stars){return 12000*(stars+1)**2;}
function forgeCandidate(){const bag=STATE.battle.bag;for(let i=0;i<bag.length;i++)for(let j=i+1;j<bag.length;j++)if(bag[i].slot===bag[j].slot&&bag[i].stars===bag[j].stars&&bag[i].stars<5)return [i,j];return null;}
function fuseGear(){const pair=forgeCandidate();if(!pair||STATE.gold<60000||STATE.battle.active||STATE.forestBoss.active)return false;const [i,j]=pair,bag=STATE.battle.bag,a=bag[i];STATE.gold-=60000;bag.splice(j,1);bag.splice(i,1,{...a,stars:a.stars+1,id:'f'+Date.now(),name:a.name.replace(/\s*\d★$/,'')+' '+(a.stars+1)+'★',hp:Math.round(a.hp*1.25),atk:Math.round(a.atk*1.25)});return true;}
function expeditionUnlocked(id){const idx=EXPEDITION_STAGES.findIndex(s=>s.id===id);return idx>=0&&(idx===0||(STATE.expedition.cleared[id]||0)>0||(STATE.expedition.cleared[EXPEDITION_STAGES[idx-1].id]||0)>=5);}
function resolveExpedition(st,match,rng=Math.random){
 syncDaily();if(STATE.visitingFriend||STATE.level<12||!expeditionUnlocked(st.id)||!Number.isInteger(match)||match<1||match>Math.min(5,(STATE.expedition.cleared[st.id]||0)+1))return null;
 const ex=STATE.expedition;if(ex.freeLeft>0)ex.freeLeft--;else if(ex.tickets>0)ex.tickets--;else return null;
 const atk=STATE.battle.allies.reduce((n,w)=>n+warriorCombatStats(w).atk,0),maxHp=STATE.battle.allies.reduce((n,w)=>n+warriorCombatStats(w).hp,0),bossMax=Math.round(st.hp*(.85+match*.12));
 let hp=maxHp,boss=bossMax;const turns=[];
 for(let i=0;i<400&&hp>0&&boss>0;i++){const ally=i%2===0,dmg=Math.max(1,Math.round((ally?atk:st.hp*.025+match*80)*(.85+rng()*.30)));if(ally)boss=Math.max(0,boss-dmg);else hp=Math.max(0,hp-dmg);turns.push({ally,dmg,hp,boss});}
 const won=boss===0,first=won&&match>(ex.cleared[st.id]||0),gold=won?Math.floor(st.gold*(first?1:.15)):0,exp=won?Math.floor(st.exp*(first?1:.15)):0,clover=won?(first?150:15):0;
 if(won){ex.cleared[st.id]=Math.max(ex.cleared[st.id]||0,match);STATE.gold+=gold;STATE.clover+=clover;STATE.stats.arenaWins++;gainExp(exp);}
 const result={stage:st.id,match,won,first,gold,exp,clover,maxHp,bossMax,turns};STATE.career.lastExpedition={...result,turns:undefined};writeProgress();return result;
}

const MUSH_FLOOR_LEVELS=[0,5,10,20,30,40];
function maxMushroomFloor(){return MUSH_FLOOR_LEVELS.reduce((m,l,i)=>STATE.level>=l?i:m,1);}
function canEnterMushroomFloor(f){if(!Number.isInteger(f)||f<1||f>5)return false;if(STATE.level<MUSH_FLOOR_LEVELS[f]){showToast(`Khu ${f} mở ở cấp ${MUSH_FLOOR_LEVELS[f]}.`);return false;}return true;}

// R11 — remake balance, not verified historical rates. Existing owned goods are never confiscated.
function potRequired(id){if(POTS[id]?.family)return POTS[id].required;const i=POT_UPGRADE_CHAIN.indexOf(id);return i<=0?1: i<=4?[1,5,10,15,20][i]:25+(i-5)*5;}
function itemRequired(id){return SEEDS[id]?SEED_LEVELS[id]||1:POTS[id]?potRequired(id):1;}
function canBuyGardenItem(id){return !STATE.visitingFriend&&STATE.level>=itemRequired(id);}
function updateSlotRate(slot){if(slot.seed)getGrowthProgress(slot);}
function waterCrop(slot){if(!ownedPlot(slot)||!slot.seed||slot.watered||getGrowthProgress(slot)>=1)return false;slot.watered=true;updateSlotRate(slot);STATE.stats.watered=(STATE.stats.watered||0)+1;return true;}
function fertilizeCrop(slot,id){const f=FERTILIZERS[id];if(!ownedPlot(slot)||!f||!slot.seed||slot.fertilized||!(STATE.inventory[id]>0)||getGrowthProgress(slot)>=1)return false;STATE.inventory[id]--;slot.fertilized=true;slot.fertBoost=Math.min(1,(slot.fertBoost||0)+f.boost);if(id==='fert_1'||id==='fert_3')slot.watered=true;updateSlotRate(slot);STATE.stats.fertilized=(STATE.stats.fertilized||0)+1;return true;}
const STORY=Object.freeze([
 {title:'Những hạt giống đầu tiên',level:1,stat:'watered',target:3,gold:150,item:['flw_purple',3]},
 {title:'Vụ hoa đầu tiên',level:1,stat:'cropHarvested',target:6,gold:300,item:['flw_purple',3]},
 {title:'Gieo mùa mới',level:1,stat:'planted',target:12,gold:350,item:['fert_1',1]},
 {title:'Chinh phục tầng mây thứ hai',level:3,floor:2,gold:500,item:['pot_clay',1]},
 {title:'Vườn hoa khỏe mạnh',level:5,stat:'cropHarvested',target:30,gold:800,item:['flw_snow',3]},
 {title:'Người thợ làm vườn',level:8,stat:'potsUpgraded',target:1,gold:1200,item:['fert_2',1]},
 {title:'Tiến lên tầng mây thứ ba',level:15,floor:3,gold:2000,item:['pot_clay',1]},
 {title:'Nhà vườn trưởng thành',level:30,floor:4,gold:3500,item:['fert_3',2]},
 ...Array.from({length:16},(_,i)=>{
   const floor=i+5, stat=['planted','watered','cropHarvested','fertilized'][i%4];
   const title=['Gieo mầm','Tưới vườn','Thu hoạch','Bón phân'][i%4];
   return [
     {title:title+' trên đường lên tầng '+floor,get level(){return floorRequired(floor-1)},stat,
      target:stat==='fertilized'?3+i:floor*2,gold:floor*450,item:['fert_2',2]},
     {title:floor===20?'Đỉnh trời Ngũ Sắc':'Mở tầng mây '+floor,get level(){return floorRequired(floor)},
      floor,gold:floor*900,item:['fert_3',Math.ceil(floor/4)]}
   ];
 }).flat()
]);

// Orders count newly gathered produce. Inventory seeds are never debited.
function newOrders(){
 const pool=Object.keys(SEEDS).filter(id=>itemRequired(id)<=STATE.level);
 const date=STATE.daily.date;
 const offset=Math.floor(Date.parse(date+'T00:00:00Z')/86400000)%pool.length;
 return {date,items:Array.from({length:3},(_,i)=>({
   seed:pool[(offset+i)%pool.length],count:0,paid:false
 })),bonus:false};
}
function orderGoal(i){return [2,3,5][i];}
function validOrders(o,date){
 return !!o && o.date===date && Array.isArray(o.items)&&o.items.length===3 &&
 o.items.every((r,i)=>r && typeof r.seed==='string' && Object.hasOwn(SEEDS,r.seed) &&
 Number.isInteger(r.count)&&r.count>=0&&r.count<=orderGoal(i)&&typeof r.paid==='boolean'&&
 (!r.paid||r.count===orderGoal(i))) && typeof o.bonus==='boolean' &&
 (!o.bonus||o.items.every(r=>r.paid));
}
function ordersToday(){
 syncDaily();
 if(!STATE.daily.orders) STATE.daily.orders=newOrders();
 return STATE.daily.orders;
}
function packHarvest(id){
 if(STATE.visitingFriend)return;
 const list=ordersToday().items;
 const i=list.findIndex((r,j)=>r.seed===id&&r.count<orderGoal(j));
 if(i>=0)list[i].count++;
}
function orderPay(i){return [300,550,1000][i];}
function deliverOrder(date,i){
 const o=ordersToday();
 if(o.date!==date||STATE.visitingFriend||saveBlocked||!saveReady)return false;
 const r=o.items[i], oldGold=STATE.gold, oldClover=STATE.clover;
 if(i===3){
   if(o.bonus||!o.items.every(x=>x.paid))return false;
   o.bonus=true; STATE.clover+=3;
 }else{
   if(!Number.isInteger(i)||!r||r.paid||r.count!==orderGoal(i))return false;
   r.paid=true; STATE.gold+=orderPay(i);
 }
 if(writeProgress())return true;
 if(i===3)o.bonus=false;else r.paid=false;
 STATE.gold=oldGold;STATE.clover=oldClover;return false;
}
function openOrders(){
 const o=ordersToday(), all=o.items.every(r=>r.paid);
 const rows=o.items.map((r,i)=>{
   const seed=SEEDS[r.seed], goal=orderGoal(i);
   return `<div class="parcel">${inlineIco(seed.sprite,44)}
   <div><b>${seed.name}</b><div class="parcel-track"><i style="width:${r.count/goal*100}%"></i></div>
   ${r.count}/${goal} cây • ${fmt(orderPay(i))} vàng</div>
   <button class="kvtm-btn gold" data-order="${i}" ${r.paid||r.count<goal?'disabled':''}>${r.paid?'Đã giao':'Giao'}</button></div>`;
 }).join('');
 showModal(`<div class="kvtm-modal-header">Đơn hàng trên mây</div>
 <section id="parcels"><div>Thu hoạch để đóng gói lần lượt từ trên xuống. Đổi đơn lúc 0 giờ.</div>
 ${rows}<footer><button class="kvtm-btn blue" id="to-daily">Hằng ngày</button>
 <button class="kvtm-btn gold" data-order="3" ${!all||o.bonus?'disabled':''}>${o.bonus?'Đã nhận':'Thưởng đủ 3 đơn'} · 3 Cỏ 4 Lá</button></footer></section>`);
 document.querySelector('#to-daily').onclick=openQuestsModal;
 document.querySelectorAll('#parcels [data-order]').forEach(btn=>btn.onclick=()=>{
   const i=Number(btn.dataset.order);
   if(deliverOrder(o.date,i)){
     updateHUD();showToast(i===3?'+3 Cỏ 4 Lá':'+'+fmt(orderPay(i))+' Vàng');
   }else if(o.date!==STATE.daily.date)showToast('Đã đổi đơn ngày mới.');
   else if(STATE.visitingFriend)showToast('Hãy về vườn nhà để giao đơn.');
   openOrders();
 });
}

function storyStatus(){const c=STATE.career.story,q=STORY[c.chapter];if(!q)return null;const progress=q.floor?Math.min(q.floor,maxCloudFloor()):Math.min(q.target,Math.max(0,(STATE.stats[q.stat]||0)-(c.base[q.stat]||0)));const target=q.floor||q.target;return {...q,progress,target,ready:!STATE.visitingFriend&&STATE.level>=q.level&&progress>=target};}
function claimStory(){const q=storyStatus();if(!q?.ready)return false;STATE.career.story.chapter++;STATE.career.story.base={...STATE.stats};STATE.gold+=q.gold;if(q.item)STATE.inventory[q.item[0]]=(STATE.inventory[q.item[0]]||0)+q.item[1];return true;}
function refreshButterflies(now=Date.now()){for(const b of STATE.butterflies)if(!b.alive&&(!b.respawnAt||now>=b.respawnAt)){b.alive=true;b.respawnAt=0;}}
function markButterflyCaught(b){b.alive=false;b.respawnAt=Date.now()+120000;}

function starValue(st,level=st.level){return Math.min(10,Math.max(0,level))*({gold:.04,exp:.04,speed:.025,clover:.01}[st.kind]||0);}
function starLabel(st,lv){const labels={gold:' Vàng rau củ',exp:' EXP rau củ',speed:' tốc độ trồng',clover:' cơ hội Cỏ 4 Lá'};return '+'+Math.round(starValue(st,lv)*1000)/10+'%'+labels[st.kind];}
function refreshStarLabels(){for(const st of STATE.kingdomStars){if(!Number.isInteger(st.level)||st.level<0)st.level=0;st.val=starValue(st);st.bonusText=starLabel(st,st.level);st.nextText=st.level>=10?'Tối đa':starLabel(st,st.level+1);if(!st.level)st.active=false;}}
function kingdomBonus(kind){return STATE.kingdomStars.filter(s=>s.kind===kind&&s.active).reduce((n,s)=>n+starValue(s),0);}
function starCost(st){return {gold:5000*(st.level+1),clover:10*(st.level+1)};}
function upgradeKingdomStar(st){if(!STATE.kingdomStars.includes(st)||STATE.level<15||STATE.visitingFriend||st.level>=10)return false;const c=starCost(st);if(STATE.gold<c.gold||STATE.clover<c.clover)return false;syncCropRates();STATE.gold-=c.gold;STATE.clover-=c.clover;st.level++;st.active=true;refreshStarLabels();syncCropRates();return true;}
function openKingdomStarModal(st){const c=starCost(st);showModal(`<div class="kvtm-modal-header">${st.name}</div><div style="text-align:center;line-height:1.7">Cấp ${st.level}/10<br/>${st.bonusText}<br/>${st.level<10?'Cấp tiếp: '+st.nextText+'<br/>Chi phí: '+fmt(c.gold)+' Vàng · '+fmt(c.clover)+' Cỏ 4 Lá':'Đã đạt cấp tối đa'}</div><div style="display:flex;justify-content:center;gap:8px"><button id="star-up" class="kvtm-btn gold" ${st.level>=10||STATE.gold<c.gold||STATE.clover<c.clover?'disabled':''}>Nâng cấp</button><button id="star-toggle" class="kvtm-btn blue" ${st.level===0?'disabled':''}>${st.active?'Tắt':'Bật'}</button></div>`,true);document.getElementById('star-up').onclick=()=>{if(upgradeKingdomStar(st)){updateHUD();openKingdomStarModal(st);}};document.getElementById('star-toggle').onclick=()=>{if(!STATE.visitingFriend&&st.level>0){syncCropRates();st.active=!st.active;syncCropRates();updateHUD();openKingdomStarModal(st);}};}
function arrangeOwnedDecorations(existing,layout){const pool=existing.slice(),placed=[];for(const spot of layout){const i=pool.findIndex(d=>d.id===spot.id);if(i!==-1){placed.push({...pool.splice(i,1)[0],...spot});}}return placed.concat(pool);}

function catchButterfly(b){if(STATE.map!=="twilight"||STATE.visitingFriend||!b?.alive||STATE.netEnergy<=0)return false;markButterflyCaught(b);STATE.netEnergy--;STATE.clover+=1;STATE.gold+=120;STATE.stats.bugsCaught++;SFX.harvest();addBurst(b.x,b.y);addFloatText(b.x,b.y-16,"+1 Cỏ 4 Lá · +120 Vàng","#8cff5c");gainExp(12);updateHUD();return true;}

// R12: shared transaction and resource accounting. UI is only a caller.
function gardenItem(id){return POTS[id]||SEEDS[id]||FERTILIZERS[id]||DECORS[id]||(typeof MUSH_DECORS!=='undefined'?MUSH_DECORS[id]:null)||GUARDIAN_PETS[id]||CARE_ITEMS[id]||SPECIAL_ITEMS[id];}
function gardenPurchaseQuote(id,qty,mode){
 const item=gardenItem(id),fields={gold:'priceGold',clover:'priceClover',xu:'priceXu'};
 if(!item||item.rewardOnly||!Object.hasOwn(fields,mode)||!Number.isSafeInteger(qty)||qty<1||qty>(item.singlePurchase?1:99))return {ok:false,reason:'Giao dịch không hợp lệ.'};
 const total=item[fields[mode]]*qty,count=STATE.inventory[id]??0,balance=STATE[mode];
 if(!Number.isSafeInteger(total)||total<=0||!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(count+qty)||!Number.isSafeInteger(balance)||balance<0)return {ok:false,reason:'Giao dịch không hợp lệ.'};
 if(STATE.visitingFriend)return {ok:false,total,reason:'Về vườn nhà để mua.'};
 if(!canBuyGardenItem(id))return {ok:false,total,reason:`Mở ở cấp ${itemRequired(id)}.`};
 if(balance<total)return {ok:false,total,missing:total-balance,reason:`Còn thiếu ${fmt(total-balance)} ${mode==='gold'?'Vàng':mode==='clover'?'Cỏ 4 Lá':'Xu'}.`};
 return {ok:true,total,reason:'Đủ điều kiện mua.',after:balance-total};
}
function buyGardenItem(id,qty,mode){const q=gardenPurchaseQuote(id,qty,mode);if(!q.ok)return false;STATE[mode]=q.after;STATE.inventory[id]=(STATE.inventory[id]||0)+qty;return true;}
function settlePendingCoins(now=Date.now(),afterRestore=false){
 let gold=0;const keep=[];
 for(const c of STATE.droppedCoins){
  // Old saves lack an absolute deadline; settle those on recovery rather than lose them.
  const visible=!STATE.visitingFriend&&c.map===STATE.map&&(c.map!=='clouds'||c.floor===STATE.floorBottom||c.floor===STATE.floorBottom+1);
  const due=Number.isFinite(c.collectBy)?now>=c.collectBy:afterRestore;
  if(due&&(afterRestore||!visible||now>=(c.collectBy||0)+4000)){gold+=c.value;}else keep.push(c);
 }
 if(gold){STATE.droppedCoins=keep;STATE.gold+=gold;return gold;}return 0;
}
function plantCrop(slot,id,map=STATE.map){
 const area=ownedPlot(slot);if(!area||area.map!==map||!slot.pot||slot.seed||!SEEDS[id]||!canUseSeed(id)||!(STATE.inventory[id]>0)||(map==='twilight'&&!SEEDS[id].isVeg))return false;
 STATE.inventory[id]--;Object.assign(slot,{seed:id,plantedAt:Date.now(),watered:false,fertilized:false,fertBoost:0,bug:null,artificialBug:false,growthEpoch:null});getGrowthProgress(slot);STATE.stats.planted++;return true;
}
function gardenOverview(){
 const rows=[];for(let f=1;f<=maxCloudFloor();f++)rows.push({label:`Tầng mây ${f}`,map:'clouds',floor:f,slots:STATE.floors[f]||[]});
 if(STATE.level>=5)rows.push({label:'Rừng nấm · Tầng 1',map:'mushroom',floor:1,slots:STATE.mushroomSlots});
 if(STATE.level>=10)rows.push({label:'Rừng nấm · Tầng 2',map:'mushroom',floor:2,slots:STATE.mushroomFloor2});
 if(STATE.level>=15)rows.push({label:'Vương Quốc Trên Mây',map:'twilight',floor:1,slots:STATE.twilightSlots});
 return rows.map(({slots,...row})=>{let pots=0,empty=0,ready=0,growing=0,bugs=0,water=0;for(const s of slots){if(!s.pot)continue;pots++;if(!s.seed){empty++;continue;}if(s.bug)bugs++;if(getGrowthProgress(s)>=1)ready++;else{growing++;if(!s.watered)water++;}}return {...row,pots,empty,ready,growing,bugs,water};});
}
