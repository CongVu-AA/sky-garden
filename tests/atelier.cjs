const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
process.chdir(__dirname+'/..')
const elements={crop:{value:'',add(){}},scale:{setAttribute(){}},gallery:{classList:{toggle(){}}}}
const env=vm.createContext({document:{querySelector:s=>elements[s.slice(1)]},Option:class{}})
const html=fs.readFileSync('chau.html','utf8')
for(const m of html.matchAll(/<script(?: src="(.*?)")?>([\s\S]*?)<\/script>/g)){
 vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],env)
}
const run=s=>vm.runInContext(s,env)
for(const crop of ['', 'flw_purple','crop_daisy','crop_tulip','crop_berry','crop_lemon','crop_heart','crop_starfruit','crop_lotus','crop_eggplant','crop_cherryred','crop_iris']){
 elements.crop.value=crop
 run('render()')
 const content=elements.gallery.innerHTML
 assert.equal(content.split('<figure>').length,41)
 assert(!/undefined|NaN/.test(content))
 for(const [,path] of content.matchAll(/src="([^"]+)"/g))assert(fs.existsSync(path),path)
}
const ids=run('Object.keys(SEASON_SOIL)')
assert.equal(ids.length,100)
for(const id of ids){
 const path=run('ASSET_DATA.'+id)
 assert(path.startsWith('assets/pots/atelier/'))
 assert(run('SEASON_SOIL.'+id+'.every(n=>n>0&&n<1)'))
}
console.log('PASS: 100 images and anchors, 12 gallery modes')
for(const [code] of run('POT_FAMILIES.slice(14)')){
 const stages=run("SERIES_POTS.filter(p=>p.id.startsWith('pot_"+code+"_'))")
 assert.equal(stages.length,5)
 const anchor=run('SEASON_SOIL.'+stages[0].id).join()
 for(const [i,p] of stages.entries()){
  assert.equal(run('SEASON_SOIL.'+p.id).join(),anchor)
  assert.equal(p.next,stages[i+1]?.id??null)
 }
}
const zodiacEnv=vm.createContext({document:{querySelector:s=>elements[s.slice(1)]||{}},Option:class{},location:{search:'?bo=giap'}})
for(const m of html.matchAll(/<script(?: src="(.*?)")?>([\s\S]*?)<\/script>/g)){
 vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],zodiacEnv)
}
assert.equal(elements.gallery.innerHTML.split('<figure>').length,61)
assert(!/undefined|NaN/.test(elements.gallery.innerHTML))
for(const [,path] of elements.gallery.innerHTML.matchAll(/src="([^"]+)"/g))assert(fs.existsSync(path),path)
console.log('60 zodiac previews OK')
elements.detail={}
vm.runInContext('Object.assign(inspect,{classList:{toggle(){}},showModal(){this.open=true},querySelector(){return {focus(){}}}})',zodiacEnv)
for(const id of ids.filter(id=>id.startsWith("pot_giap_"))){
 vm.runInContext('examine("'+id+'")',zodiacEnv)
 const view=elements.detail.innerHTML
 assert.equal(view.split("data-step=").length,6)
 assert(view.includes(id+'.webp')&&!view.includes("undefined"))
 assert.equal(view.split('aria-current="true"').length,2)
}
console.log('All 60 stage selectors passed')
for(const id of ids.filter(id=>id.startsWith('pot_giap_'))){
 const face=run('ASSET_DATA.front_'+id)
 assert(fs.existsSync(face),id)
 for(const path of [face,run('ASSET_DATA.'+id)]){
   const data=fs.readFileSync(path)
   assert.equal(data.toString("ascii",8,12),"WEBP")
   assert(data.length>900,path)
 }
}
console.log('All 60 foreground and base image pairs present')
const pairEnv=vm.createContext({document:{querySelector:s=>elements[s.slice(1)]||{}},Option:class{},location:{search:'?bo=ti-than'}})
for(const m of html.matchAll(/<script(?: src="(.*?)")?>([\s\S]*?)<\/script>/g)){
 vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],pairEnv)
}
assert.equal(elements.gallery.innerHTML.split('<figure>').length,11)
for(const sign of ['ti','than'])for(let i=0;i<5;i++){
 const id='pot_giap_'+sign+'_'+i
 assert(elements.gallery.innerHTML.includes('data-view="'+id+'"'))
 assert(elements.gallery.innerHTML.includes(run('ASSET_DATA.front_'+id)))
}
console.log('All ten Tỵ and Thân previews passed')
