
(()=>{
const src={"eq_slot":"assets/ui/r7/eq_slot.png","close":"assets/ui/r7/close.png","small_gold":"assets/ui/r7/small_gold.png","check_on":"assets/ui/r7/check_on.png","dock_prev":"assets/ui/r7/dock_prev.png","arrow_left":"assets/ui/r7/arrow_left.png","small_blue":"assets/ui/r7/small_blue.png","check_off":"assets/ui/r7/check_off.png","card":"assets/ui/r7/card.png","gift_frame_active":"assets/ui/r7/gift_frame_active.png","dock_next":"assets/ui/r7/dock_next.png","tab_active":"assets/ui/r7/tab_active.png","arrow_right":"assets/ui/r7/arrow_right.png","gold":"assets/ui/r7/gold.png","grey":"assets/ui/r7/grey.png","slot":"assets/ui/r7/slot.png","round_gold":"assets/ui/r7/round_gold.png","gift_frame":"assets/ui/r7/gift_frame.png","vine_outline":"assets/ui/r7/vine_outline.png","price":"assets/ui/r7/price.png","small_green":"assets/ui/r7/small_green.png","mini_panel":"assets/ui/r7/mini_panel.png","paper":"assets/ui/r7/paper.png","red":"assets/ui/r7/red.png","round_blue":"assets/ui/r7/round_blue.png","tab_normal":"assets/ui/r7/tab_normal.png","radio_off":"assets/ui/r7/radio_off.png","blue":"assets/ui/r7/blue.png","frame_blue":"assets/ui/r7/frame_blue.png","radio_on":"assets/ui/r7/radio_on.png","green":"assets/ui/r7/green.png","frame_gold":"assets/ui/r7/frame_gold.png","banner":"assets/ui/r7/banner.png","wood_texture":"assets/ui/r7/wood_texture.png"}, images={}, cache=new Map(); const scale=2.5;
const all=Promise.all(Object.entries(src).map(([k,v])=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{images[k]=i;resolve()};i.onerror=reject;i.src=v})));
function cached(key,make){if(cache.has(key))return cache.get(key);const v=make();if(cache.size>160)cache.delete(cache.keys().next().value);cache.set(key,v);return v}
function raster(w,h,paint){const c=document.createElement('canvas');c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);const x=c.getContext('2d');x.scale(c.width/w,c.height/h);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';paint(x,w,h);return c.toDataURL('image/png')}
// Render an entire button once. Ends stay proportional to height; the middle uses a clean continuous cross-section, not CSS border-image.
function buttonArt(k,w,h){return cached(`btn71:${k}:${w}:${h}:${window.devicePixelRatio||1}`,()=>{
  const i=images[k]||images.gold, iw=i.naturalWidth, ih=i.naturalHeight;
  const canvas=document.createElement('canvas');
  // Work in physical pixels: no fractional destination joins or compositing seams.
  const ratio=Math.max(3,Math.ceil((window.devicePixelRatio||1)*2));
  const W=canvas.width=Math.max(1,Math.round(w*ratio)), H=canvas.height=Math.max(1,Math.round(h*ratio));
  const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const cap=Math.min(Math.round(iw*.22),Math.round(ih*.8));
  const D=Math.min(Math.floor((W-1)/2),Math.max(1,Math.round(cap*H/ih)));
  // Resample each slice separately to integer pixels, then copy their disjoint pixel buffers.
  // No overlapping draw, no partial-alpha boundary between pieces, no CSS border-image.
  for(const [sx,sw,dx,dw] of [[0,cap,0,D],[cap,iw-2*cap,D,W-2*D],[iw-cap,cap,W-D,D]]){
    if(dw<=0)continue;
    const piece=document.createElement('canvas');piece.width=dw;piece.height=H;
    const pc=piece.getContext('2d',{willReadFrequently:true});pc.imageSmoothingEnabled=true;pc.imageSmoothingQuality='high';
    pc.drawImage(i,sx,0,sw,ih,0,0,dw,H);
    ctx.putImageData(pc.getImageData(0,0,dw,H),dx,0);
  }
  return canvas.toDataURL('image/png');
})}
function roundPath(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function gradient(c,y,h,stops){const g=c.createLinearGradient(0,y,0,y+h);for(const [a,b]of stops)g.addColorStop(a,b);return g}
// Nine regions sampled from one coherent authored frame; top and bottom center use uninterrupted straight artwork, corners keep their own aspect ratio.
function blue(c,w,h){const i=images.vine_outline,iw=i.naturalWidth,ih=i.naturalHeight;const sx=Math.round(iw*.19),sy=Math.round(ih*.25),by=Math.round(ih*.30),d=Math.min(34,w*.19),t=Math.min(30,h*.25),b=Math.min(33,h*.30);
// A single opaque painted blue surface; ornaments are an independent transparent overlay.
roundPath(c,6,8,w-12,h-16,8);c.fillStyle=gradient(c,8,h-16,[[0,'#269ec4'],[.55,'#168bb6'],[1,'#137ca6']]);c.fill();c.save();c.clip();c.globalAlpha=.047;c.strokeStyle='#d0f1f8';c.lineWidth=1;for(let y=24;y<h;y+=27)for(let x=24+(Math.round(y/27)%2)*14;x<w;x+=28){c.beginPath();c.arc(x,y,6,0,Math.PI*1.4);c.stroke();}c.restore();
const xx=[0,sx,iw-sx,iw],yy=[0,sy,ih-by,ih],dx=[0,d,w-d,w],dy=[0,t,h-b,h];for(let y=0;y<3;y++)for(let x=0;x<3;x++){if(x===1&&y===1)continue;let l=xx[x],r=xx[x+1],u=yy[y],v=yy[y+1];if(x===1&&y===0){l=Math.round(iw*.30);r=Math.round(iw*.40)}if(x===1&&y===2){l=Math.round(iw*.42);r=Math.round(iw*.56)}if(y===1){u=Math.round(ih*.44);v=Math.round(ih*.47)}c.drawImage(i,l,u,r-l,v-u,dx[x],dy[y],dx[x+1]-dx[x],dy[y+1]-dy[y])}}
function metalFrame(c,w,h,wood){const r=10;roundPath(c,3,3,w-6,h-6,r);c.fillStyle=wood?'#6a432b':'#d8ad62';c.fill();c.save();c.clip();if(wood){c.drawImage(images.wood_texture,0,0,w,h)}else{c.fillStyle=gradient(c,0,h,[[0,'#f8dda0'],[.45,'#e8c37d'],[1,'#ba8343']]);c.fillRect(0,0,w,h)}c.restore();roundPath(c,3,3,w-6,h-6,r);c.strokeStyle='#583b24';c.lineWidth=3;c.stroke();roundPath(c,5,5,w-10,h-10,r-1);c.strokeStyle=gradient(c,0,h,[[0,'#fff2be'],[.22,'#c9954f'],[.75,'#b87c37'],[1,'#ffe2a0']]);c.lineWidth=2;c.stroke();roundPath(c,10,10,w-20,h-20,5);c.strokeStyle=wood?'#d3a96e':'#ae7b41';c.lineWidth=1;c.stroke();for(const [x,y,flipX,flipY]of [[9,9,1,1],[w-9,9,-1,1],[9,h-9,1,-1],[w-9,h-9,-1,-1]]){c.save();c.translate(x,y);c.scale(flipX,flipY);c.beginPath();c.moveTo(0,22);c.bezierCurveTo(0,-1,20,-1,20,10);c.bezierCurveTo(20,17,9,17,10,10);c.strokeStyle='#54391f';c.lineWidth=5;c.lineCap='round';c.stroke();c.strokeStyle='#d8a74e';c.lineWidth=3;c.stroke();c.strokeStyle='#fff0b0';c.lineWidth=.75;c.stroke();c.restore()}}
function frameArt(k,w,h){return cached(`frame:${k}:${w}:${h}`,()=>raster(w,h,(c)=>k==='blue'?blue(c,w,h):metalFrame(c,w,h,k==='wood')))}
const modal=document.getElementById('modal-box'), root=document.getElementById('game-root')||document.body;
const selectors='.kvtm-btn,.kvtm-vine-btn,.wood-confirm-btn,.buy-action-btn,.stage-fight-btn,.chest-menu-btn,.pam-btn,.mush-zbtn,.mush-dbtn,.arena-action-btn,#btn-eq-lvlup,#btn-clear-tool,#btn-leave-friend';
let pending=false;
function kind(b){if(b.disabled)return 'grey';if(b.classList.contains('grey'))return 'grey';if(b.classList.contains('red')||b.classList.contains('orange')||b.classList.contains('xu')||b.classList.contains('stage-fight-btn'))return 'red';if(b.classList.contains('green')||b.classList.contains('clover')||b.classList.contains('active'))return 'green';if(b.classList.contains('blue'))return 'blue';return 'gold'}
function paint(){pending=false; if(!images.gold)return;document.querySelectorAll(selectors).forEach(b=>{if(!b.classList.contains('r7-btn'))b.classList.add('r7-btn');if(b.offsetWidth<2||b.offsetHeight<2)return;let w=b.offsetWidth,h=b.offsetHeight,k=kind(b);if(w/h<3.0&&['gold','blue','green'].includes(k))k='small_'+k;const key=`${k}:${w}:${h}:${window.devicePixelRatio||1}`;if(b.dataset.r7Key!==key){b.dataset.r7Key=key;b.style.setProperty('--r7-art',`url("${buttonArt(k,w,h)}")`)}});if(!modal||!modal.offsetWidth||!modal.offsetHeight)return;let k=modal.matches('.equip-theme')?'wood':modal.matches('.stage-scroll')?'gold':'blue';let w=modal.offsetWidth,h=modal.offsetHeight;let surface=modal.querySelector(':scope>.r7-surface');if(!surface){surface=document.createElement('img');surface.className='r7-surface';surface.alt='';surface.setAttribute('aria-hidden','true');modal.prepend(surface)}let key=`${k}:${w}:${h}`;if(surface.dataset.r7Key!==key){surface.dataset.r7Key=key;surface.src=frameArt(k,w,h)}}
function schedule(){if(!pending){pending=true;requestAnimationFrame(paint)}}
all.then(()=>{const obs=new MutationObserver(schedule);obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']});new ResizeObserver(schedule).observe(modal);window.addEventListener('resize',schedule);schedule();window.__r7ArtReady=true}).catch(e=>console.error('R7 asset init',e));
})();
