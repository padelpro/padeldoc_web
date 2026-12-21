/* Reference layers in the surface model's centimetre coordinates.
   Identification is independent of the surface points used for check-ins. */
const toggled={muscles:false,bones:false,joints:false,tendons:false,ligaments:false}
const anatomyCache=new Map()
function layerOn(){return Object.values(toggled).some(Boolean)}
function ensureCatalog(m){
 if(m.catalog)return
 const f=m.f,u=1.6*f
 const joints=[[18.5-u,144,-.5,4.9,'Shoulder joint (glenohumeral)'],[28.8-u,115.5,-1,3.8,'Elbow joint'],[37.9-u,89,1.8,2.7,'Wrist joint'],
 [8.6+.6*f,89,-.5,4.4,'Hip joint'],[9.4,49,1,5.1,'Knee joint'],[10.9,7.5,0,3.2,'Ankle joint']]
 const c=m.catalog={joints:[null]}
 for(const s of [-1,1])for(const [x,y,z,rad,name] of joints)c.joints.push({name,kind:'joints',id:c.joints.length,side:s<0?'R':'L',loc:[s*x,y,z],rad})
 for(const kind of ['tendons','ligaments']){
  const paths=kind==='tendons'?tendonPaths(f):ligamentPaths(f)
  c[kind]=[null,...paths.map((v,i)=>({...v,kind,id:i+1,loc:[0,1,2].map(a=>v.points.reduce((n,p)=>n+p[a],0)/v.points.length)}))]
 }
}
function loadReference(kind,f){
 const m=models[f],bone=kind==='bones',prefix=bone?'bone':'muscle',suffix=(f?'f':'m')+'.bin',url=kind+'-'+suffix
 ensureCatalog(m)
 if(!anatomyCache.has(url)){
  async function get(name){
    const r=await fetch(name)
    if(!r.ok)throw Error('Missing layer '+name)
    return name.endsWith('.json')?r.json():r.arrayBuffer()
  }
  anatomyCache.set(url,Promise.all([get(url),get(prefix+'-ids-'+suffix),get(prefix+'-names.json')]).then(([buf,tagbuf,names])=>{
    const ref=bone?new Surface(buf,f):new Uint8Array(buf),tags=new Uint16Array(tagbuf)
    if(tags.length!==(bone?ref.m:m.n)||(!bone&&ref.length!==m.p.length))throw Error('Layer mismatch')
    const catalog=names.map((v,id)=>id?{...v,id,kind,loc:[0,0,0],min:Infinity,max:-Infinity,count:0}:null)
    for(let i=0;i<tags.length;i++){
      const id=tags[i];if(!id)continue
      const it=catalog[id],p=bone?ref.at(i):m.p.subarray(3*i,3*i+3)
      if(!it)throw Error('Name mismatch')
      for(let j=0;j<3;j++)it.loc[j]+=p[j]
      it.count++;it.min=Math.min(it.min,p[1]);it.max=Math.max(it.max,p[1])
    }
    for(const it of catalog)if(it&&it.count)it.loc=it.loc.map(v=>v/it.count)
    if(bone){ref.isBone=true;ref.boneIDs=tags}else m.muscleIDs=tags
    m[kind]=ref;m.catalog[kind]=catalog
  }).catch(e=>{anatomyCache.delete(url);throw e}))
 }
 return anatomyCache.get(url)
}
function refreshLayers(){
 const m=model
 if(m)ensureCatalog(m)
 for(let b of all('[data-layer]')){
   const k=b.dataset.layer
   b.setAttribute('aria-pressed',String(toggled[k]))
   b.removeAttribute('aria-busy')
   if(!m||!toggled[k]||m.catalog[k])continue
   b.setAttribute('aria-busy','true')
   loadReference(k,m.f).catch(()=>{
     if(model===m&&toggled[k]){
       toggled[k]=false;b.setAttribute('aria-pressed','false')
       notify('Could not load '+k+'. Tap the switch to retry.')
     }
   }).finally(()=>{if(model===m){b.removeAttribute('aria-busy');updateInspector();schedule()}})
 }
 clearTip();updateInspector();schedule()
}
all('[data-layer]').forEach(b=>b.onclick=()=>{
 const k=b.dataset.layer
 toggled[k]=!toggled[k];clearInspection()
 if(!layerOn()&&study)resetCam()
 refreshLayers()
})
function resetLayers(){
 for(let k in toggled)toggled[k]=false
 clearInspection();if(study)resetCam()
 refreshLayers()
}
// These projected shapes are also used for picking. Retain all overlapping paths.
let boneFrame,segments=[],jointShapes=[],pathDepth
function shapeVisible(it,area,isolate){
 if(!isolate)return true
 const r=Math.abs(area),[x,y,z]=it.loc,i=Math.abs(classify(x,y,z,female)),arm=i>=3&&i<=5
 if(r>=10)return i>=9&&Math.sign(area)===Math.sign(x)
 if(r>=3&&r<=5)return (r===3&&!arm)||(arm&&Math.sign(area)===Math.sign(x))
 return i!==4&&i!==5
}
function renderLayers(w,h,cam,isolate){
 segments=[];jointShapes=[]
 if(!layerOn())return
 const bones=toggled.bones&&model.bones, muscles=toggled.muscles&&model.muscles
 if(bones){
   if(boneFrame?.length!==w*h)boneFrame=new Uint32Array(w*h)
   bones.draw(boneFrame,w,h,cam,cam.area,'',0,isolate)
   const depth=model.z,bz=bones.z
   for(let i=0;i<px.length;i++){
    const skin=px[i]
    if(!skin||model.hit[i]<0)continue
    const d=depth[i]-bz[i],bone=boneFrame[i]
    if(!bone||d>26){
      px[i]=(skin&0xffffff)|((255*(muscles?.65:.31))<<24)
      continue
    }
    const a=(cam.muscleKey && model.muscleAt?.[i]===cam.muscleKey) ? .38 : (muscles ? .81 : .97)
    const r=(bone&255)*a+(skin&255)*(1-a),g=((bone>>8)&255)*a+((skin>>8)&255)*(1-a),b=((bone>>16)&255)*a+((skin>>16)&255)*(1-a)
    px[i]=0xff000000|(b<<16)|(g<<8)|r
   }
 }
 if(toggled.joints)for(const it of model.catalog.joints){
  if(!it||!shapeVisible(it,cam.area,isolate))continue
  let [cx,cy,cz]=project(it.loc)
  cx*=dpr;cy*=dpr
  const radius=it.rad*cam.scale,limit=it.rad*2+4,active=it===inspected
  jointShapes.push({it,cx,cy,cz,radius,limit})
  const xa=Math.max(0,Math.floor(cx-radius)),xb=Math.min(w-1,Math.ceil(cx+radius)),ya=Math.max(0,Math.floor(cy-radius)),yb=Math.min(h-1,Math.ceil(cy+radius))
  for(let j=ya;j<=yb;j++)for(let i=xa;i<=xb;i++){
    const k=j*w+i,base=px[k]
    if(!base||model.z[k]-cz>limit)continue
    const a=(i-cx)/radius,b=(j-cy)/radius,n=a*a+b*b
    if(n>=1)continue
    const glint=Math.max(0,1-3*((a+.32)**2+(b+.4)**2))**3
    const t=Math.max(0,Math.min(1,(1-n)*radius*.55))*((active?.68:.49)+.31*n*n)
    const r=(base&255)*(1-t)+(active?248:4+68*glint)*t,
        g=((base>>8)&255)*(1-t)+(active?149:173-66*n+64*glint)*t,
        bl=((base>>16)&255)*(1-t)+(active?27:190-57*n+64*glint)*t
    px[k]=0xff000000|(bl<<16)|(g<<8)|r
  }
 }
 if(!toggled.tendons&&!toggled.ligaments)return
 if(pathDepth?.length!==w*h)pathDepth=new Float32Array(w*h)
 pathDepth.fill(-Infinity)
 for(const kind of ['tendons','ligaments'])if(toggled[kind])for(const it of model.catalog[kind]){
  if(!it||!shapeVisible(it,cam.area,isolate))continue
  const active=it===inspected
  const colour=active?[254,161,29]:kind==='tendons'?[27,132,248]:[160,76,237]
  const radius=Math.max(dpr*(active?2.45:1.55),it.width*.53*cam.scale)+(active?.55*dpr:0)
  const pts=it.points.map(p=>{let [x,y,z]=project(p);return [x*dpr,y*dpr,z]})
  for(let n=1;n<pts.length;n++){
   const [x,y,z]=pts[n-1],[x1,y1,z1]=pts[n],dx=x1-x,dy=y1-y,dz=z1-z,len=dx*dx+dy*dy||1
   const x0=Math.max(0,Math.floor(Math.min(x,x1)-radius)),xx=Math.min(w-1,Math.ceil(Math.max(x,x1)+radius))
   const y0=Math.max(0,Math.floor(Math.min(y,y1)-radius)),yy=Math.min(h-1,Math.ceil(Math.max(y,y1)+radius))
   if(xx<x0||yy<y0)continue
   const limit=it.loc[1]>80&&Math.abs(it.loc[0])<24?21:it.loc[1]<20?9:13
   segments.push({it,x,y,z,dx,dy,dz,len,radius,limit})
   for(let j=y0;j<=yy;j++)for(let i=x0;i<=xx;i++){
     const k=j*w+i;if(!px[k])continue
     const t=clamp(((i-x)*dx+(j-y)*dy)/len,0,1),a=i-x-t*dx,b=j-y-t*dy,d2=(a*a+b*b)/(radius*radius)
     if(d2>1)continue
     const depth=z+dz*t,gap=model.z[k]-depth
     if(gap>limit)continue
     const normal=Math.sqrt(1-d2),order=depth+normal*.42+(active?60:0)
     if(order<pathDepth[k])continue
     pathDepth[k]=order
     const light=(.52+.5*normal-.12*(a+b)/radius)*(1-.19*clamp(gap/limit,0,1))
     const spec=35*Math.max(0,normal-(a+b)*.23/radius)**9
     px[k]=0xff000000|(Math.min(255,colour[2]*light+spec)<<16)|(Math.min(255,colour[1]*light+spec)<<8)|Math.min(255,colour[0]*light+spec)
   }
  }
 }
}
