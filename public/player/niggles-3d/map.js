const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const degree=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const ic=n=>'<svg class="ico" aria-hidden="true"><use href="icons.svg#i'+n+'"></use></svg>'
const label=id=>(regions[Math.abs(id)][2]?(id<0?'Right ':'Left ')+regions[Math.abs(id)][1].toLowerCase():regions[id][1])
const spots={
 2:{front:'Front',back:'Back',left:'Left side',right:'Right side'},
 6:{centre:'Centre',left:'Left side',right:'Right side'},
 8:{upper:'Upper abdomen',lower:'Lower abdomen',left:'Left side',right:'Right side'},
 10:{upper:'Upper groin',inner:'Inner thigh'},11:{upper:'Upper hamstring',middle:'Mid hamstring',lower:'Lower hamstring'},
 12:{upper:'Upper thigh',middle:'Mid thigh',lower:'Lower thigh'},16:{upper:'Upper Achilles',lower:'Near heel'},
 3:{front:'Front',top:'Top (AC joint)',outside:'Outside',back:'Back',blade:'Shoulder blade'},
 4:{outside:'Outside',inside:'Inside',back:'Back',crease:'Front crease',upper_arm:'Upper arm',forearm:'Forearm'},
 5:{top:'Wrist',thumb_side:'Thumb side',little_side:'Little-finger side',palm:'Palm',dorsum:'Back of hand',fingers:'Fingers',thumb:'Thumb'},
 7:{centre:'Centre',left:'Left side',right:'Right side'},9:{front:'Front',outside:'Outside',crest:'Top of hip bone',buttock:'Buttock'},
 13:{kneecap:'Kneecap',below_kneecap:'Below kneecap',inside:'Inside',outside:'Outside',back:'Back of knee'},
 14:{front:'Front',inside:'Inside edge'},15:{inner:'Upper inside',outer:'Upper outside',lower:'Lower calf'},
 17:{outside:'Outside',inside:'Inside',front:'Front'},18:{heel:'Heel',arch:'Arch',ball:'Ball of foot',toes:'Toes',top:'Top of foot'}
}
const defaults=[null,null,[0,153,6],[20,144,6],[29.5,115,3],[40,87,4],[0,133,-13],[0,110,-10],[3,113,11],[15,94,5],[4.4,79,6],[9,70,-8.5],[10,70,9],[9.3,50,8.5],[10,29,5],[10,32,-10],[10.8,14,-5],[11,8,4.4],[11,3.8,10]]
const anchors={
 2:{back:[0,154,-6],left:[6,155,0],right:[-6,155,0]},
 6:{left:[6,133,-12],right:[-6,133,-12]},
 8:{upper:[0,122,10],lower:[0,108,10],left:[15,113,3],right:[-15,113,3]},
 10:{upper:[4.1,83,6],inner:[3.5,75,5]},11:{upper:[9,78,-9],lower:[9,61,-7]},
 12:{upper:[9,79,9],lower:[9,60,8]},16:{lower:[11,8,-4.6]},
 3:{top:[18,151,1],outside:[26,144,1],back:[18,143,-8],blade:[10.4,136,-11]},
 4:{outside:[33.6,115,.95],inside:[25,115,0],back:[29,115,-5],upper_arm:[25,128,6],forearm:[33.7,103,4]},
 5:{top:[38.8,91,-.4],thumb_side:[41.5,90,2],little_side:[35,90,2],palm:[40,85,4],dorsum:[40,85,0],fingers:[42,78,3],thumb:[46.7,83,4.5]},
 7:{left:[8,110,-9],right:[-8,110,-9]},
 9:{outside:[18,91,2],crest:[14,99,5],buttock:[9,90,-12]},
 13:{below_kneecap:[9.4,46.6,7.3],inside:[4.1,50,1],outside:[15,50,2],back:[9,49,-6]},
 14:{inside:[6,31,2]},15:{inner:[7.2,32,-9],outer:[13,35,-9],lower:[10,22,-7]},
 17:{outside:[14.6,7,0],inside:[7.1,8,.7]},18:{heel:[11,3,-6],arch:[8,1,6],ball:[11,0,12],toes:[10,2,18]}
}
let model, female=0, models=[], mode='home', role='player', list=false,selected=null, records=[],current=null,draft=null,focusId=0
let camera={center:[0,90,0],pitch:0.065,yaw:0,zoom:1},hover=0
const canvas=$('#canvas'),ctx=canvas.getContext('2d'),field=$('#field'),layer=$('#markerLayer')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:860px)')
let anim=0,raf=0,raw,px,dpr,scale,width,height,drags=new Map,gesture,moveTimer
const zooms=[0,0,4.1,3.9,6.8,4.65,2.7,3.3,3.25,3.8,4.2,4.1,4.1,5,4,4,6,6.1,5]
function anchor(id,spot=''){
 const r=Math.abs(id),v=[...(anchors[r]?.[spot]||defaults[r])]
 if(r>=3&&r<=5)v[0]-=female*1.6
 if(id<0)v[0]*=-1
 return model?model.nearest(id,v,spot):v
}
function getPos(data){
 if(!data.point)return anchor(data.id,data.spot)
 if(!model)return data.point
 if(data.f==null){
   if(data._projection?.f===female)return data._projection.pt
   let pt=[...data.point]
   if(Math.abs(data.id)>=3&&Math.abs(data.id)<=5)pt[0]-=female*1.6*Math.sign(data.id)
   pt=model.projectPoint(data.id,pt)
   Object.defineProperty(data,'_projection',{value:{pt,f:female},configurable:true})
   return pt
 }
 if(data.f===female)return data.point
 const p=[...data.point]
 if(Math.abs(data.id)>=3&&Math.abs(data.id)<=5)p[0]+=(data.f-female)*1.6*Math.sign(data.id)
 return model.projectPoint(data.id,p)
}
function project(v){
 let [x,y,z]=v.map((n,i)=>n-camera.center[i]),co=Math.cos(camera.yaw),si=Math.sin(camera.yaw),cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch),r=z*co-x*si
 return [width/2+(x*co+z*si)*scale,height/2-(y*cp-r*sp)*scale,r*cp+y*sp]
}
function focusCamera(data){
 const id=data.id,s=Math.sign(id),r=Math.abs(id),p=getPos(data),target=[...defaults[r]]
 if(r>=3&&r<=5)target[0]-=female*1.6
 target[0]*=s;target[2]=r===5?1.9:r===18?9:r===15?-2:0
 if(r===4){target[1]=p[1];target[0]=s*center(p[1],female)}
 if(r===7||r===6||r===8)target[0]=0
 if(r===18)target[1]=3
 let yaw=Math.atan2(target[0]-p[0],p[2]-target[2]),pitch=.04
 if(r===7||r===6)yaw=Math.PI
 if(r===8)yaw=clamp(yaw,-1.15,1.15)
 if(r===3&&data.spot==='blade')yaw=Math.PI
 if(r===3&&data.spot==='top'){yaw=-s*.66;pitch=1.09}
 if(r===9&&data.spot==='buttock')yaw=Math.PI
 if(r===18){
   if(data.spot==='heel'){yaw=Math.PI;pitch=-.55}
   else{yaw=-s*.24;pitch=p[1]<2?-1.42:.93}
 }
 if(r===10){yaw=s*.55;pitch=-.15}
 if(r===5&&data.spot==='thumb')yaw=-s*.45
 if(r===5&&data.spot==='fingers')yaw=0
 if(r===17&&data.spot==='inside')yaw=s*1.2
 if(r===14&&data.spot==='inside')yaw=s*.9
 if(r===2)yaw=Math.abs(yaw)>1.65?Math.PI:yaw
 if(r===4&&p[1]>=108&&p[1]<=122){target[1]=115.5;target[0]=s*center(115.5,female);target[2]=-1}
 if(r===16)yaw=Math.PI
 if(r===4&&p[1]>127){yaw= Math.cos(yaw)<0?Math.PI:0}
 if(r===2&&data.spot==='left')yaw=-Math.PI*.48
 if(r===2&&data.spot==='right')yaw=Math.PI*.48
 if(r===13||r===17)target[2]=1
 return {center:[4,13,17].includes(r)?target:p.map((n,i)=>n*.8+target[i]*.2),yaw,pitch,zoom:zooms[r]}
}
function fly(to,instant=false){
 cancelAnimationFrame(anim);const start=performance.now(),from=camera
 const delta=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw))
 function run(now){
   let a=instant||reduced.matches?1:clamp((now-start)/330,0,1),t=a*a*(3-2*a)
   camera={center:to.center.map((v,i)=>from.center[i]+(v-from.center[i])*t),yaw:from.yaw+t*delta,pitch:from.pitch+(to.pitch-from.pitch)*t,zoom:from.zoom*(to.zoom/from.zoom)**t}
   if(a<1)anim=requestAnimationFrame(run);else anim=0
   draw(a<1)
 }
 anim=requestAnimationFrame(run)
}
// The whole body's tilt, drag and arrow keys: 60 degrees either way (N3D4; .63 as supplied). A close-up keeps its 1.55.
const TILT=1.05
// Is the camera on the opening view (full, below)? Reset shows only when it is not.
function opening(c){return c.zoom<=1.001&&Math.abs(c.pitch-.065)<.004&&Math.cos(c.yaw)>.99999&&Math.abs(c.center[0])<.05&&Math.abs(c.center[1]-90)<.05&&Math.abs(c.center[2])<.05}
function full(instant=false){fly({center:[0,90,0],pitch:.065,yaw:0,zoom:1},instant)}
function resetCam(instant=false){study=null;if(selected)fly(focusCamera(selected),instant);else full(instant)}
function schedule(){
 if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw(!!drags.size||!!anim)})
}
function draw(quick=false){
 if(!model||list||!field.clientHeight)return
 width=field.clientWidth;height=field.clientHeight
 dpr=quick?1:Math.min(2.5,Math.max(1.7,devicePixelRatio))
 const w=Math.round(width*dpr),h=Math.round(height*dpr)
 if(canvas.width!==w||canvas.height!==h||!raw){
   canvas.width=w;canvas.height=h
   raw=ctx.createImageData(w,h);px=new Uint32Array(raw.data.buffer)
 }
 scale=Math.min(height/197,width/119)*camera.zoom
 const cam={...camera,explore:layerOn(),scale:scale*dpr,boneKey:inspected?.kind==='bones'?inspected.id:0,muscleKey:inspected?.kind==='muscles'?inspected.id:0,pin:!layerOn()&&selected?.point?getPos(selected):null,muscles:toggled.muscles}
 const visibleFocus=study?.area||focusId,isolate=visibleFocus!==0&&camera.zoom>2;cam.area=visibleFocus
 model.draw(px,w,h,cam,visibleFocus,selected?.spot,hover,isolate)
 renderLayers(w,h,cam,isolate)
 ctx.putImageData(raw,0,0)
 let deg=(Math.round(camera.yaw/degree)%360+360)%360,front=(deg<45||deg>315),back=Math.abs(deg-180)<45
 $('#angle').textContent=deg+'°'
 $('#front').setAttribute('aria-pressed',front);$('#back').setAttribute('aria-pressed',back)
 const wide=!focusId&&camera.zoom<=1.09&&Math.abs(camera.pitch)<.38
 const floor=$('#floor')
 floor.hidden=!wide
 if(wide){
  const [x,y]=project([0,.5,0])
  floor.style.cssText='left:'+x+'px;top:'+y+'px;width:'+scale*76+'px;height:'+scale*12+'px'
 }
 $('#sideA').textContent=wide&&(front||back)?front?'Your right':'Your left':''
 $('#sideB').textContent=wide&&(front||back)?front?'Your left':'Your right':''
 if(role==='coach'){for(let el of [$('#sideA'),$('#sideB')])el.textContent=el.textContent.replace('Your','Player’s')}
 $('#minus').disabled=camera.zoom<=1.001
 $('#plus').disabled=camera.zoom>=9.999
 const near=isolate?Math.abs(visibleFocus):0
 $('#soleView').hidden=near!==18||Math.abs(focusId)!==18;$('#topView').hidden=near!==2
 $('#resetView').hidden=opening(camera)
 markers(quick)
}
function colour(pain){return pain>=6?'#de4544':'#e8970b'}
function bodyAt(x,y,z){
 const w=canvas.width,h=canvas.height,xc=Math.round(x*dpr),yc=Math.round(y*dpr),r=Math.ceil(3*dpr)
 for(let j=-r;j<=r;j++){
  const yy=yc+j
  if(yy<0||yy>=h)continue
  for(let i=-r;i<=r;i++){
   const xx=xc+i
   if(xx<0||xx>=w||i*i+j*j>r*r)continue
   const k=yy*w+xx
   if(model.hit[k]!==-1&&model.z[k]<=z+.86)return true
  }
 }
 return false
}
function visibleAt(p){
 const [x,y,z]=project(p)
 return x>3&&x<width-3&&y>3&&y<height-3&&bodyAt(x,y,z)
}
function markers(quick){
 let active=records.filter(o=>!o.done&&o!==current).map(o=>[o,o.logs.at(-1)])
 if(selected)active.push([current,selected])
 const keep=new Set()
 const prev=mode==='review'?current?.logs[historyIndex-1]:mode==='update'?current?.logs.filter(v=>v.time<=draft.time).at(-1):null
 $('#compare').hidden=true
 if(selected?.point&&prev?.point&&prev.id===selected.id){
  const pt=getPos(prev),[x,y]=project(pt),pt2=getPos(selected),[cx,cy]=project(pt2)
  if(visibleAt(pt)&&visibleAt(pt2)&&Math.hypot(x-cx,y-cy)>10){
    let ghost=$('#previousPoint')
    if(!ghost){
      ghost=document.createElement('span');ghost.className='ghost';ghost.id='previousPoint';layer.append(ghost)
    }
    keep.add(ghost.id)
    ghost.style.left=x+'px';ghost.style.top=y+'px'
    $('#compare').hidden=false
  }
 }
 for(const [rec,dat] of active){
   const editing=dat===selected
   if(focusId&&dat.id!==focusId&&!editing)continue
   const pt=getPos(dat),[x,y,z]=project(pt)
   if(x<3||x>width-3||y<3||y>height-3||!bodyAt(x,y,z))continue
   let key=editing?'chosen':'item'+rec.uid
   keep.add(key)
   let pin=layer.querySelector('#'+key)
   if(!pin){
     pin=document.createElement('button');pin.className='pin';pin.id=key
     pin.setAttribute('aria-label',(editing?'Selected ':role==='coach'?'View ':'Check in on ')+label(dat.id))
     pin.innerHTML='<i class="leader"><span></span></i>'
     pin.querySelector('span').textContent=label(dat.id)
     if(!editing)pin.onclick=()=>openRecord(rec)
     else{pin.tabIndex=-1;pin.style.pointerEvents='none'}
     layer.append(pin)
   }
   const left=x<width/2
   pin.classList.toggle('left',left);pin.classList.toggle('general',!dat.point)
   pin.style.cssText='left:'+x+'px;top:'+y+'px;--dot:'+(editing&&!rec?'#c9490e':colour(dat.pain))+';--len:'+Math.min(69,width*.1)+'px;'+(editing?'pointer-events:none;z-index:2;':'')
   pin.firstChild.hidden=editing||quick||active.length>3||camera.zoom>1.05||width<575||(left?x:width-x)<178||!((Math.cos(camera.yaw)>.86)||(Math.cos(camera.yaw)<-.86))
 }
 for(let pin of [...layer.children])if(!keep.has(pin.id))pin.remove()
}
function pick(x,y,snap=true){
 if(!model||!model.hit)return
 const w=canvas.width,h=canvas.height,xc=Math.round(x*dpr),yc=Math.round(y*dpr)
 let hit=-1,ox,oy
 const limit=snap?Math.ceil(17*dpr):0
 for(let r=0;r<=limit&&hit===-1;r++){
   for(let i=-r;i<=r&&hit===-1;i++){
     let j=Math.round(Math.sqrt(r*r-i*i))
     for(let q of [-1,1]){
       let xx=xc+i,yy=yc+j*q
       if(xx<0||xx>=w||yy<0||yy>=h)continue
       if(model.hit[yy*w+xx]>=0){hit=yy*w+xx;ox=xx;oy=yy;break}
     }
   }
 }
 if(hit<0)return
 let idx=model.hit[hit],id=model.ids[idx]
 const u=(ox-w*.5)/(scale*dpr),v=(h*.5-oy)/(scale*dpr),d=model.z[hit],co=Math.cos(camera.yaw),si=Math.sin(camera.yaw),cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch),r=d*cp-v*sp
 const p=[u*co-r*si,v*cp+d*sp,r*co+u*si].map((n,i)=>n+camera.center[i])
 return {id,point:p,f:female,spot:inspectZone(id,...p,female)}
}
function zoom(by,pivot){
 let zoom=clamp(camera.zoom*by,1,10)
 if(zoom===1){study=null;full();return}
 let ctr=pivot||camera.center
 fly({...camera,center:ctr,zoom})
}
function pointer(e){
 let r=canvas.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
function clearTip(){
 $('#tip').hidden=true
 if(hover){hover=0;schedule()}
}
canvas.onpointerdown=e=>{
 if(!model||e.button>0)return
 cancelAnimationFrame(anim);anim=0;clearTip()
 canvas.setPointerCapture(e.pointerId)
 let [x,y]=pointer(e)
 drags.set(e.pointerId,[x,y])
 if(drags.size===1)gesture={x,y,cam:camera}
 else{
   let [[a,b],[c,d]]=[...drags.values()]
   gesture={multi:true,moved:true,dist:Math.hypot(a-c,b-d)||1,cam:camera,pivot:pick((a+c)/2,(b+d)/2)?.point||camera.center}
 }
}
canvas.onpointermove=e=>{
 const [x,y]=pointer(e)
 if(!drags.has(e.pointerId)){
  if(e.pointerType!=='mouse'||!model||anim||drags.size)return
  const obj=pick(x,y,false)
  if(layerOn()){
    const item=identifyAt(x,y,0)[0],tip=$('#tip')
    tip.hidden=!item
    if(item){
     tip.textContent=sideText(item)+item.name
     tip.style.left=clamp(x,Math.min(width*.5,135),Math.max(width*.5,width-135))+'px'
     tip.style.top=(y<62?y+66:y-12)+'px'
    }
    return
  }
  let id=obj?.id,valid=Math.abs(id)>=2&&role==='player'
  if((valid?id:0)!==hover){hover=valid?id:0;schedule()}
  const tip=$('#tip')
  tip.hidden=!valid
  if(valid){
   tip.textContent=label(id)+(focusId&&obj.spot?' · '+spots[Math.abs(id)][obj.spot]:'')
   tip.style.left=clamp(x,95,width-95)+'px';tip.style.top=(y<50?y+63:y-15)+'px'
  }
  return
 }
 drags.set(e.pointerId,[x,y])
 const g=gesture
 if(g.multi){
   if(drags.size<2)return
   const [[a,b],[c,d]]=[...drags.values()], zoom=clamp(g.cam.zoom*Math.hypot(a-c,b-d)/g.dist,1,10)
   camera={...g.cam,zoom,center:zoom<1.09?[0,90,0]:g.pivot}
 }else{
   let dx=x-g.x,dy=y-g.y
   if(!g.moved&&Math.hypot(dx,dy)<6)return
   g.moved=true
   if((e.shiftKey||Math.abs(dy)>Math.abs(dx)*1.4)&&g.cam.zoom>1&&!focusId){
     camera={...g.cam,center:[g.cam.center[0],clamp(g.cam.center[1]+dy/scale,0,180),g.cam.center[2]]}
   }else camera={...g.cam,yaw:g.cam.yaw+dx*5/width,pitch:clamp(g.cam.pitch+dy*3/height,focusId?-1.55:-TILT,focusId?1.55:TILT)}
 }
 schedule()
}
canvas.onpointerleave=clearTip
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(!drags.has(e.pointerId))return
 drags.delete(e.pointerId)
 if(drags.size)return
 const [x,y]=pointer(e)
 if(e.type==='pointerup'&&!gesture.moved&&Math.hypot(x-gesture.x,y-gesture.y)<7){
   const obj=pick(x,y)
   if(layerOn())inspectTap(x,y,obj,e.pointerType);else if(obj)bodyTap(obj)
   else if(!focusId&&camera.zoom>1)full()
 }
 schedule()
}
canvas.onwheel=e=>{
 if(!e.ctrlKey&&!e.metaKey)return
 e.preventDefault();zoom(e.deltaY<0?1.3:1/1.3,pick(...pointer(e))?.point)
}
function turn(angle){fly({...camera,yaw:camera.yaw+angle*degree})}
$('#prev').onclick=()=>turn(-45);$('#next').onclick=()=>turn(45)
$('#front').onclick=()=>fly({...camera,yaw:0,pitch:.065})
$('#back').onclick=()=>fly({...camera,yaw:Math.PI,pitch:.065})
$('#plus').onclick=()=>zoom(1.45);$('#minus').onclick=()=>zoom(1/1.45)
$('#fit').onclick=()=>resetCam()
// N3D4 (CHANGES.md item 7). Sole: the camera straight up at the sole, in a close-up of a foot. Top: straight down on
// the head, in a close-up of the neck (the head is not one of the 17 areas). Reset: the opening view, out of any
// close-up; the layers, the figure, the pins and an entry being made all stay.
$('#soleView').onclick=()=>fly({...camera,center:[10.8*Math.sign(focusId),3,7],pitch:-1.52,yaw:0,zoom:5})
$('#topView').onclick=()=>fly({...camera,center:[0,166,0],pitch:1.52,yaw:0,zoom:4.1})
$('#resetView').onclick=()=>{study=null;full();canvas.focus({preventScroll:true})}
canvas.onkeydown=e=>{
 let a={ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus',Home:'resetView'}[e.key]
 if(a){e.preventDefault();$('#'+a).click()}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  const most=focusId?1.54:TILT
  e.preventDefault();fly({...camera,pitch:clamp(camera.pitch+(e.key==='ArrowUp'?.25:-.25),-most,most)})
 }
}
new ResizeObserver(schedule).observe(field)
async function loadBody(f){
 $('#loading').hidden=false
 try{
  if(!models[f]){
    const res=await fetch(f?'female.bin':'male.bin')
    if(!res.ok)throw Error('Missing model')
    models[f]=new Surface(await res.arrayBuffer(),f)
  }
  if($('#figure').selectedIndex!==f)return
  model=models[f];female=f;clearInspection();refreshLayers();$('#loading').hidden=true
  try{localStorage.setItem('niggles-figure',String(f))}catch{}
  resetCam(true)
  if(mode==='review'&&selected?.structure)showRecordedStructure()
 }catch(e){$('#loading').textContent='3D view unavailable. Use the list to select a location.'}
}
