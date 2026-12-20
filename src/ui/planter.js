const seedOrders={level:'Theo cấp',fresh:'Giống mới',stock:'Có sẵn trước',fast:'Nhanh chín',xp:'EXP / giờ',money:'Lãi vàng / giờ'};
function orderedSeeds(list,order){
 const value=s=>({fresh:-GARDEN_CROPS.indexOf(s),stock:-(STATE.inventory[s.id]||0),fast:s.growSec,
 xp:-s.exp/s.growSec,money:s.priceGold?(s.priceGold-s.gold)/s.growSec:Infinity}[order]??itemRequired(s.id));
 return list.slice().sort((a,b)=>value(a)-value(b)||itemRequired(a.id)-itemRequired(b.id));
}
function seedMenu(order){
 return `<select id="seed-order" aria-label="Sắp xếp theo chỉ số cơ bản">${Object.entries(seedOrders).map(([id,name])=>`<option value="${id}" ${id===order?'selected':''}>${name}</option>`).join('')}</select>`;
}
function sowTargets(slot,id){
 const a=ownedPlot(slot);
 if(!a||a.map!==STATE.map||!slot.pot||slot.seed||!SEEDS[id]||!canUseSeed(id)||(a.map==='twilight'&&!SEEDS[id].isVeg))return [];
 return [slot,...a.slots.filter(s=>s!==slot&&s.pot&&!s.seed)].slice(0,Math.max(0,STATE.inventory[id]||0));
}
function sowGroup(slot,id,count){
 const targets=sowTargets(slot,id);
 if(!Number.isInteger(count)||count<1||count>targets.length)return 0;
 return targets.slice(0,count).filter(s=>plantCrop(s,id)).length;
}
function potLine(id){
 const pot=POTS[id];
 return pot.family?SERIES_POTS.filter(p=>p.family===pot.family).sort((a,b)=>a.tier-b.tier):POT_UPGRADE_CHAIN.map(k=>POTS[k]);
}
function openPlanter(slot,order='stock',page=0,chosen='',preview=slot.pot){
 const a=ownedPlot(slot);if(!a||!slot.pot)return;
 const list=orderedSeeds(Object.values(SEEDS).filter(s=>a.map!=='twilight'||s.isVeg),order);
 const group=list.slice(page*10,page*10+10);
 const seed=group.find(s=>s.id===chosen)||group[0],id=seed.id;
 const line=potLine(slot.pot),ix=Math.max(0,line.findIndex(p=>p.id===preview)),pot=line[ix];
 const n=sowTargets(slot,id).length;
 const seconds=p=>getEffectiveGrowSec({pot:p,seed:id,watered:true},slot);
 const gain=(field,p)=>Math.floor(seed[field]*(1+(p[field+'Bonus']||0)/100));
 const diff=(field)=>fmt(gain(field,POTS[slot.pot]))+(slot.pot===pot.id?'':' → '+fmt(gain(field,pot)));
 const change=slot.pot!==pot.id;
 const button=(key,label,disabled=false,color='blue')=>`<button class="kvtm-btn ${color}" id="plan-${key}" ${disabled?'disabled':''}>${label}</button>`;
 showModal(`<div class="kvtm-modal-header">Chậu & hạt giống</div>
 <div class="nursery">
 <header>${button('left','‹',!ix)}<img src="${ASSET_DATA[pot.sprite]}" alt="">
 <div><strong>${pot.name}</strong> · ${ix+1}/${line.length}
 <small>${change?'Xem thử':'Đang dùng'} · Mở cấp ${potRequired(pot.id)} · Có ${potOwnedCount(pot.id)} chậu</small>
 <small>+${pot.goldBonus}% vàng · +${pot.expBonus}% EXP · Giảm ${pot.timeCut||0}% thời gian</small></div>
 ${button('right','›',ix===line.length-1)}</header>
 <nav>${seedMenu(order)} ${button('prev','Trước',!page)} ${page+1}/${Math.ceil(list.length/10)} ${button('next','Sau',(page+1)*10>=list.length)}</nav>
 <section>${group.map(s=>`<button class="bud" data-sow="${s.id}" aria-pressed="${id===s.id}"><img src="${ASSET_DATA[s.sprite]}" alt=""><span>${s.name}</span><small>${canUseSeed(s.id)?'Kho '+(STATE.inventory[s.id]||0):'Mở cấp '+itemRequired(s.id)}</small></button>`).join('')}</section>
 <article><strong>${seed.name}</strong> · ${durationText(seconds(slot.pot))}${change?' → '+durationText(seconds(pot.id)):''}
 <div>${diff('gold')} vàng · ${diff('exp')} EXP</div>
 <small>${change?'Chậu đang dùng → chậu xem thử':'Chỉ tính thưởng chậu'} · Đã tưới, không sâu</small>
 <small>${slot.seed?'Chậu đã có cây, hãy thu hoạch trước.':change?'Quay về chậu đang dùng để gieo.':!canUseSeed(id)?'Mở ở cấp '+itemRequired(id):'Tầng '+a.floor+' · Có thể gieo '+n+' chậu với hạt trong kho.'}</small></article>
 <footer>${button('upgrade','Nâng cấp',false,'gold')}${button('buy','Mua hạt',!canUseSeed(id))}
 ${change?button('reset','Chậu đang dùng'):button('one','Gieo 1',!n,'green')+(n>1?button('many','Gieo '+n,false,'green'):'')}</footer></div>`);
 const bind=(key,fn)=>{const el=document.getElementById('plan-'+key);if(el)el.onclick=fn};
 const draw=(p=page,s=id,k=pot.id)=>openPlanter(slot,order,p,s,k);
 bind('left',()=>draw(page,id,line[ix-1].id));bind('right',()=>draw(page,id,line[ix+1].id));
 bind('prev',()=>draw(page-1));bind('next',()=>draw(page+1));bind('reset',()=>draw(page,id,slot.pot));
 bind('upgrade',()=>openUpgradePotModal(slot,a.floor,a.slots.indexOf(slot)));
 bind('buy',()=>openBuyModal(id,'seeds',0,()=>openPlanter(slot,'stock',Math.floor(orderedSeeds(list,'stock').findIndex(s=>s.id===id)/10),id,slot.pot)));
 document.getElementById('seed-order').onchange=e=>openPlanter(slot,e.target.value,0,'',pot.id);
 document.querySelectorAll('[data-sow]').forEach(el=>el.onclick=()=>draw(page,el.dataset.sow));
 function plant(count){
  if(change||!sowGroup(slot,id,count))return draw();
  closeModal();renderDock();updateHUD();writeProgress();showToast(`Đã gieo ${count} chậu ${seed.name}. Nhớ tưới nước!`);
 }
 bind('one',()=>plant(1));bind('many',()=>plant(n));
}
