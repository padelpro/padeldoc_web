/* Identification never assigns a damaged structure to a symptom. */
let inspected=null,study=null,matchesAtPoint=[],surfaceHit=null
const kindText={muscles:'Muscle / group',bones:'Bone',joints:'Joint',tendons:'Tendon',ligaments:'Ligament'}
const keyColour={muscles:'#b34236',bones:'#87724e',joints:'#00899a',tendons:'#1864cc',ligaments:'#8834ce'}
const sideText=it=>it.side==='L'?'Left ':it.side==='R'?'Right ':''
const itemType=it=>(it.side?sideText(it)+'· ':'')+kindText[it.kind||it.layer]
function canPinHere(){
 if(!surfaceHit||Math.abs(surfaceHit.id)<2||role!=='player'||mode==='review'||(current&&surfaceHit.id!==selected?.id))return false
 try{structureFromTap(inspected,surfaceHit);return true}catch{return false}
}
function clearInspection(){
 viewGeneration++
 inspected=surfaceHit=null;matchesAtPoint=[]
}
function updateInspector(){
 window.saveState?.()
 const on=layerOn()&&!list
 $('#ident').hidden=!on
 $('#viewer').classList.toggle('exploring',on)
 const sub=$('#subtitle')
 if(on){
  if(sub.textContent!==sub.dataset.guide)sub.dataset.normal=sub.textContent
  sub.dataset.guide=role==='coach'||mode==='review'?'Tap to identify anatomy. Close the layers to review pins.':'Tap a structure, then choose Pin here to include its name.'
  sub.textContent=sub.dataset.guide
 }else if(sub.textContent===sub.dataset.guide)sub.textContent=sub.dataset.normal
 $('#findStructure').disabled=!model
 if(!on)return
 const saved=mode==='review'&&inspected&&inspected.kind===selected?.structure?.layer&&inspected.id===selected.structure.id
 $('#anatomyKind').textContent=inspected?(saved?'Player selected · ':'')+itemType(inspected):'Anatomy guide'
 $('#anatomyName').textContent=inspected?.name||(surfaceHit?'No named structure here':'Tap a coloured structure to see its name')
 const count=matchesAtPoint.length-1
 $('#overlap').hidden=count<=0
 $('#overlap').textContent='+'+count
 $('#overlap').title='See all '+matchesAtPoint.length+' structures here'
 $('#lookCloser').hidden=!inspected
 $('#pinHere').hidden=!canPinHere()
 if(inspected&&surfaceHit&&role==='player'&&mode!=='review'&&!canPinHere()){
  $('#anatomyKind').textContent=itemType(inspected)+' · '+(Math.abs(surfaceHit.id)<2?'View only':current&&surfaceHit.id!==selected?.id?'Outside this check-in':'Turn to the same side')
 }
 if(surfaceHit)$('#pinHere').title=inspected?'Include '+sideText(inspected)+inspected.name:'Mark the surface at '+label(surfaceHit.id).toLowerCase()
}
function identifyAt(x,y,padding=0){
 if(!model?.hit||!model.catalog||!px)return []
 const i=Math.round(x*dpr),j=Math.round(y*dpr),w=canvas.width,k=j*w+i
 if(i<0||i>=w||j<0||j>=canvas.height||model.hit[k]<0)return []
 const c=model.catalog,front=model.z[k],paths=[]
 for(const s of segments){
  if(!toggled[s.it.kind])continue
  const t=clamp(((i-s.x)*s.dx+(j-s.y)*s.dy)/s.len,0,1)
  const dist=Math.hypot(i-s.x-t*s.dx,j-s.y-t*s.dy),depth=s.z+s.dz*t
  if(dist>s.radius+padding*dpr||front-depth>s.limit)continue
  paths.push({it:s.it,away:Math.max(0,dist-s.radius),z:depth+.42*Math.sqrt(Math.max(0,1-(dist/s.radius)**2))+(s.it===inspected?60:0)})
 }
 paths.sort((a,b)=>a.away-b.away||b.z-a.z)
 const hits=new Set(paths.filter(v=>!v.away).map(v=>v.it))
 if(toggled.joints)for(const {it,cx,cy,cz,radius,limit} of jointShapes){
   if(front-cz<=limit&&(cx-i)**2+(cy-j)**2<radius*radius)hits.add(it)
 }
 const b=model.bones
 if(toggled.bones&&b?.hit?.[k]>=0&&front-b.z[k]<=26)hits.add(c.bones[b.boneIDs[b.hit[k]]])
 if(toggled.muscles&&c.muscles&&model.muscleAt?.[k])hits.add(c.muscles[model.muscleAt[k]])
 // Only expand a touch into empty space when the same visible path is close by.
 if(!hits.size&&padding&&paths.length){
   const s=paths[0].it
   for(const a of segments)if(a.it===s){
    const t=clamp(((i-a.x)*a.dx+(j-a.y)*a.dy)/a.len,0,1)
    const u=Math.round(a.x+t*a.dx),v=Math.round(a.y+t*a.dy)
    if(Math.hypot(u-i,v-j)<=a.radius+padding*dpr&&identifyAt(u/dpr,v/dpr,0).includes(s)){hits.add(s);break}
   }
 }
 return [...hits].filter(Boolean)
}
function inspectTap(x,y,obj,pointerType){
 viewGeneration++;clearTip()
 surfaceHit=pick(x,y,false)||null
 matchesAtPoint=identifyAt(x,y,pointerType==='touch'?4:0)
 inspected=matchesAtPoint[0]||null
 updateInspector();schedule()
}
function anatomyView(it,keepAngle){
 const [x,y,z]=it.loc,area=classify(x,y,z,female),r=Math.abs(area),sign=Math.sign(x)
 let yaw=z<-1.8?Math.PI:0,pitch=.04
 if(r>=10&&r<18){
  const core=y<22?10.9:9.4
  yaw=Math.atan2(sign*(core-Math.abs(x)),z-(y<44?0:1))
  if(it.kind==='joints'||/femur|tibia$|patella/i.test(it.name))yaw=0
  if(/achilles/i.test(it.name))yaw=Math.PI
 }else if(r===4||r===5){
  const radial=Math.abs(x)-center(y,female)
  if(Math.abs(radial)>1)yaw=Math.atan2(-sign*radial,z-(r===5?2:0))
  if(it.kind==='joints'||it.kind==='bones')yaw=0
 }else if(r===3&&Math.abs(x)>19)yaw=-sign*(z<0?2.45:.73)
 if(r===18)pitch=1.04
 if(keepAngle){yaw=camera.yaw;pitch=camera.pitch}
 const span=it.points?Math.max(...it.points.map(p=>p[1]))-Math.min(...it.points.map(p=>p[1])):(it.max-it.min)||it.rad*2
 const factor=clamp(131/(span+7),2.15,[4,5,13,16,17,18].includes(r)?8:5.5)
 study={area}
 fly({center:[x,y,z],yaw,pitch,zoom:keepAngle?Math.max(factor,camera.zoom):factor})
}
function showNames(items,search=false){
 const container=$('#nameResults')
 if(!container)return
 container.replaceChildren()
 if(!items.length){container.innerHTML='<p>No matching names. Try a shorter search.</p>';return}
 for(const it of items){
  const b=document.createElement('button')
  b.innerHTML='<i style="background:'+keyColour[it.kind]+'"></i><span><b>'+esc(it.name)+'</b><small>'+esc(itemType(it))+'</small></span><span class="nameCount">'+ic(it===inspected?'Check':'ChevronRight')+'</span>'
  b.onclick=()=>{
   dialog.close()
   if(search){
    clearInspection()
    for(const k in toggled)toggled[k]=k===it.kind
    inspected=it;refreshLayers();anatomyView(it,false)
   }else{inspected=it;updateInspector();schedule()}
  }
  container.append(b)
 }
 container.scrollTop=0
}
$('#overlap').onclick=()=>{
 modal('Structures here','<p>Choose a structure to highlight it. The pin stays on the surface.</p><div id="nameResults"></div>')
 showNames(matchesAtPoint)
}
$('#findStructure').onclick=async()=>{
 if(!model)return
 const m=model
 modal('Find anatomy','<label class="search">'+ic('Search')+'<input id="anatomyQuery" type="search" aria-label="Search anatomy" placeholder="Try Achilles, left ATFL or patella"></label><p class="small">Choose a name to show its layer on its own. These are simplified location guides.</p><div id="nameResults"><p>Loading names…</p></div>')
 const input=$('#anatomyQuery')
 input.focus({preventScroll:true})
 const loaded=await Promise.allSettled(['muscles','bones'].map(k=>loadReference(k,m.f)))
 if(!input.isConnected||model!==m)return
 if(loaded.some(v=>v.status==='rejected'))notify('Some anatomy names are unavailable. Reopen to retry.')
 const items=Object.values(m.catalog).flat().filter(it=>it&&it.count!==0).sort((a,b)=>a.name.localeCompare(b.name)||sideText(a).localeCompare(sideText(b)))
 function display(){
  const words=input.value.toLowerCase().trim().split(/\s+/)
  const filtered=items.filter(it=>{
    // The Padel Doc (N3D): plain words for the same structure are searched too (aliases.js). Search only.
    const term=(sideText(it)+it.name+' '+it.kind+' '+kindText[it.kind]+' '+(typeof aliasWords==='function'?aliasWords(it):'')).toLowerCase()
    return words.every(w=>term.includes(w))
  })
  showNames(filtered,true)
 }
 input.oninput=display;display()
}
$('#layerOff').onclick=resetLayers
$('#lookCloser').onclick=()=>{if(inspected)anatomyView(inspected,true)}
// Capture the exact chosen overlap entry before the layer controls reset.
function useInspectedPin(){
 if(!canPinHere())return
 const obj={...surfaceHit,structure:structureFromTap(inspected,surfaceHit)}
 resetLayers();bodyTap(obj)
 if(selected)resetCam()
}
$('#pinHere').onclick=useInspectedPin
function confirmPendingPin(nextStep){
 if(!inspected||!canPinHere()){nextStep();return}
 modal('Use this selection?', '<p>You tapped <strong>'+esc(sideText(inspected)+inspected.name)+'</strong>. Would you like to include that name and pin in this entry?</p><button id="takePin" class="primary wide">Use this selection</button><button id="keepPin" class="textbutton wide">Keep current pin</button>')
 $('#takePin').onclick=()=>{dialog.close();useInspectedPin();nextStep()}
 $('#keepPin').onclick=()=>{dialog.close();resetLayers();nextStep()}
}
// The historical pin and structure are immutable. Looking at another layer
// affects only the view. A later selection can supersede an in-flight load.
let viewGeneration=0
async function showRecordedStructure(scroll=false){
 const entry=selected,ref=entry?.structure,m=model
 if(!m||!ref)return
 clearInspection()
 const generation=++viewGeneration
 for(const k in toggled)toggled[k]=k===ref.layer
 refreshLayers()
 if(scroll&&mobile.matches)$('#viewer').scrollIntoView({block:'start'})
 resetCam()
 try{
  if(!m.catalog[ref.layer])await loadReference(ref.layer,m.f)
  if(generation!==viewGeneration||entry!==selected||!toggled[ref.layer]||model!==m)return
  const it=m.catalog[ref.layer]?.[ref.id]
  if(!it||it.name!==ref.name||it.side!==ref.side)throw Error('Catalogue mismatch')
  inspected=it;updateInspector();schedule()
 }catch{
  if(generation===viewGeneration&&entry===selected)notify('Could not highlight this structure. The saved name and pin are still available.')
 }
}
