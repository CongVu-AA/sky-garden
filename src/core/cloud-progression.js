// R9 cloud progression. Confirmed screenshot rules distinguished from remake parameters.
const CLOUD_RULES=Object.freeze(Object.fromEntries([3,15,30,45,60,75,90,105,120,140,160,180,205,230,260,300,350,400,450].map((level,i)=>{const floor=i+2; return [floor,Object.freeze({level,divine:1,orange:floor<10?0:[5,10,15,20,30,40,50,60,80,100,120][floor-10]})];})));
const RAINBOW_RULES=Object.freeze({level:500,max:5,cost:[1,2,3,4,5],bonusPerLevel:15,moonChance:0.10,wishCost:5});
function newCloudProgress(){return {highest:1,rainbow:0,questStart:0,questClaimed:[],rainbowStart:0,rainbowClaimed:[]};}
function cloudCount(id){const n=STATE.inventory[id];return Number.isSafeInteger(n)&&n>=0?n:0;}
function cloudGemQuote(id,qty,mode){
 const item=SPECIAL_ITEMS[id];
 if(!item||!['item_vial_pink','item_vial_orange'].includes(id)||!['gold','xu'].includes(mode)||!Number.isSafeInteger(qty)||qty<1||qty>(item.singlePurchase?1:99))return null;
 const unit=mode==='gold'?item.priceGold:item.priceXu,total=unit*qty;
 if(!Number.isSafeInteger(total)||total<=0)return null;
 const balance=STATE[mode],count=cloudCount(id);
 return {id,qty,mode,total,affordable:!STATE.visitingFriend&&Number.isSafeInteger(balance)&&balance>=total&&Number.isSafeInteger(count+qty)};
}
function buyCloudGem(id,qty,mode){const q=cloudGemQuote(id,qty,mode);if(!q?.affordable)return false;STATE[q.mode]-=q.total;STATE.inventory[q.id]=cloudCount(q.id)+q.qty;return true;}
function repairCloudProgress(){
 const old=STATE.cloudProgress;
 if(!old||!Number.isInteger(old.highest)||old.highest<1||old.highest>20){
  // R8 migration: preserve every previously accessible floor, even if new thresholds are higher.
  STATE.cloudProgress={...newCloudProgress(),highest:STATE.floor20Unlocked?20:Math.min(19,2+Math.floor((STATE.level-1)/3)),questStart:STATE.stats.cropHarvested??STATE.stats.harvested??0,rainbowStart:STATE.stats.cropHarvested??STATE.stats.harvested??0};
 }
 const p=STATE.cloudProgress; p.rainbow=Math.max(0,Math.min(5,Number.isInteger(p.rainbow)?p.rainbow:0));
 if(p.highest!==20)p.rainbow=0;
 for(const k of ['questStart','rainbowStart']) if(!Number.isSafeInteger(p[k])||p[k]<0)p[k]=STATE.stats.cropHarvested??STATE.stats.harvested??0;
 for(const k of ['questClaimed','rainbowClaimed'])if(!Array.isArray(p[k]))p[k]=[];
 for(const id of ['item_vial_pink','item_vial_orange','gem_rainbow','gem_moonstone'])if(!Number.isSafeInteger(STATE.inventory[id])||STATE.inventory[id]<0)STATE.inventory[id]=0;
 STATE.floor20Unlocked=p.highest===20;
}
function cloudRequirement(floor= maxCloudFloor()+1){const rule=CLOUD_RULES[floor];if(!rule)return null;return {...rule,floor,eligible:!STATE.visitingFriend&&floor===maxCloudFloor()+1&&STATE.level>=rule.level,hasGems:cloudCount('item_vial_pink')>=rule.divine&&cloudCount('item_vial_orange')>=rule.orange};}
function unlockCloudFloor(floor){const q=cloudRequirement(floor);if(!q?.eligible||!q.hasGems)return false;STATE.inventory.item_vial_pink-=q.divine;STATE.inventory.item_vial_orange-=q.orange;STATE.cloudProgress.highest=floor;STATE.floor20Unlocked=floor===20;STATE.cloudProgress.questStart=STATE.stats.cropHarvested??STATE.stats.harvested??0; if(floor===20)STATE.cloudProgress.rainbowStart=STATE.stats.cropHarvested??STATE.stats.harvested??0;return true;}
function cloudQuest(floor=maxCloudFloor()+1){const q=cloudRequirement(floor);if(!q)return null;const target=floor===2?10:floor<10?20+(floor-3)*10:60+(floor-10)*20;return {floor,target,progress:Math.max(0,(STATE.stats.cropHarvested??STATE.stats.harvested??0)-STATE.cloudProgress.questStart),reward:q.orange||1,id:q.orange?'item_vial_orange':'item_vial_pink',claimed:STATE.cloudProgress.questClaimed.includes(floor),eligible:q.eligible};}
function claimCloudQuest(floor){const q=cloudQuest(floor);if(!q?.eligible||q.claimed||q.progress<q.target)return false;STATE.inventory[q.id]=cloudCount(q.id)+q.reward;STATE.cloudProgress.questClaimed.push(floor);return true;}
function rainbowEligible(){return !STATE.visitingFriend&&maxCloudFloor()===20&&STATE.level>=RAINBOW_RULES.level;}
function rainbowQuest(){const n=STATE.cloudProgress.rainbow+1;const target=100*n;return {n,target,progress:Math.max(0,(STATE.stats.cropHarvested??STATE.stats.harvested??0)-STATE.cloudProgress.rainbowStart),reward:RAINBOW_RULES.cost[n-1]||0,claimed:STATE.cloudProgress.rainbowClaimed.includes(n)};}
function claimRainbowQuest(){const q=rainbowQuest();if(!rainbowEligible()||q.n>5||q.claimed||q.progress<q.target)return false;STATE.inventory.gem_rainbow=cloudCount('gem_rainbow')+q.reward;STATE.cloudProgress.rainbowClaimed.push(q.n);return true;}
function upgradeRainbow(){const n=STATE.cloudProgress.rainbow+1,cost=RAINBOW_RULES.cost[n-1];if(!rainbowEligible()||!cost||cloudCount('gem_rainbow')<cost)return false;STATE.inventory.gem_rainbow-=cost;STATE.cloudProgress.rainbow=n;STATE.cloudProgress.rainbowStart=STATE.stats.cropHarvested??STATE.stats.harvested??0;return true;}
function rainbowBonus(floor){return !STATE.visitingFriend&&STATE.map==='clouds'&&floor===1?STATE.cloudProgress.rainbow*RAINBOW_RULES.bonusPerLevel:0;}
function claimMoonstone(floor,rng=Math.random){if(!rainbowBonus(floor)||rng()>=RAINBOW_RULES.moonChance)return false;STATE.inventory.gem_moonstone=cloudCount('gem_moonstone')+1;return true;}
function redeemCloudWish(){if(!rainbowEligible()||!STATE.cloudProgress.rainbow||cloudCount('gem_moonstone')<RAINBOW_RULES.wishCost)return false;STATE.inventory.gem_moonstone-=RAINBOW_RULES.wishCost;STATE.inventory.fert_6=(STATE.inventory.fert_6||0)+3;return true;}
