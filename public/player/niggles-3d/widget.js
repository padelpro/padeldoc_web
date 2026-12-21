all('[data-i]').forEach(el=>el.insertAdjacentHTML('afterbegin',ic(el.dataset.i)))
const el=$('#panel'),dialog=$('#dialog'),query=$('#regions')
let uid=0,historyIndex=0,noticeTimer,fromList=false,reviewOnly=false
const stamp=(d=new Date())=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)
function past(days,h=12,m=0){let d=new Date();d.setDate(d.getDate()-days);d.setHours(h,m,0,0);return stamp(d)}
function fmt(t,withTime=true){return new Date(t).toLocaleString('en-IE',{day:'numeric',month:'short',...(withTime?{hour:'2-digit',minute:'2-digit',hour12:false}:{})}).replace(' at ', ' · ')}
function ago(t){let today=stamp().slice(0,10),yest=past(1).slice(0,10)
 return t.startsWith(today)?'Today':t.startsWith(yest)?'Yesterday':fmt(t,false)}
function esc(s){let d=document.createElement('span');d.textContent=s;return d.innerHTML.replaceAll('"','&quot;')}
const activeRecords=()=>records.filter(o=>!o.done)
const last=o=>o.logs[o.logs.length-1]
const spotName=d=>spots[Math.abs(d.id)]?.[d.spot]||(!d.point?'General area':'Pinned spot')
const details=d=>label(d.id)+' · '+spotName(d)
function compactName(d){
 const a=d.structure
 return a?'<span class="savedName" style="--key:'+keyColour[a.layer]+'">'+esc(sideText(a)+a.name)+'</span>':''
}
function selectionCard(d,review=false){
 const a=d.structure
 if(!a)return review?'<p class="withoutName">No structure recorded for this check-in.</p>':''
 const carried=mode==='update'&&current&&last(current).structure===a
 const title=review?'Player selected':carried?'Kept from last check-in':'Your selection'
 return '<div class="structureCard" style="--key:'+keyColour[a.layer]+'"><div class="selectionTitle">'+title+' · '+esc(itemType(a))+'</div>'+
  '<strong>'+esc(a.name)+'</strong>'+
  (review?'':'<p>Visible to anyone you share this check-in with.</p>')+
  '<div class="selectionActions"><button type="button" class="textbutton" id="showSaved">'+ic('Scan')+'Show on map</button>'+
  (review?'':'<button type="button" class="textbutton" id="removeSaved">Remove name</button>')+'</div></div>'
}
function wireSelection(){
 const show=$('#showSaved'),remove=$('#removeSaved')
 if(show)show.onclick=()=>showRecordedStructure(true)
 if(remove)remove.onclick=()=>{
  selected={...selected,structure:null}
  resetLayers();if(mode==='spot')spotPanel();else updateSummary();schedule()
  notify('Name removed. Your pin is unchanged.')
 }
}
var saveState=()=>{}   // set by the open form (formPanel); var, so identify.js can call window.saveState
function refreshSelection(){
 const card=$('#playerSelection')
 if(card){card.innerHTML=selectionCard(selected);wireSelection()}
 saveState()
}
function notify(msg,another=false){
 const t=$('#toast')
 t.hidden=false;t.innerHTML='<span>'+msg+'</span>'+(another?'<button>Flag another</button>':'')
 if(another)t.querySelector('button').onclick=()=>{t.hidden=true;begin()}
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>t.hidden=true,another?5200:3300)
}
function modal(title,html){
 $('#modal').innerHTML='<div class="between"><h2 id="modalHeading">'+title+'</h2><button class="icon" aria-label="Close dialog" id="closeDialog">'+ic('X')+'</button></div>'+html
 $('#closeDialog').onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function graph(logs,large=false,n=logs.length-1){
 const points=logs.map((l,i)=>[logs.length===1?52:3+102*i/(logs.length-1),34-3.1*l.pain])
 const line=points.map(p=>p.join(',')).join(' '),end=points[n],c=large?'#334e75':colour(logs.at(-1).pain)
 return '<svg class="spark" aria-label="Pain scores '+logs.map(l=>l.pain).join(', ')+' out of 10" role="img" viewBox="0 0 108 38" preserveAspectRatio="none"><polygon points="'+points[0][0]+',37 '+line+' '+points.at(-1)[0]+',37" fill="'+c+'" opacity=".09"/><polyline points="'+line+'" fill="none" stroke="'+c+'" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/>'+(large?points.map(([x,y],i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(i===n?1.88:1.04)+'" ry="'+(i===n?3.15:1.75)+'" fill="'+(i===n?colour(logs[i].pain):c)+'" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke"/>').join(''):'<circle cx="'+end[0]+'" cy="'+end[1]+'" r="3.2" fill="'+c+'"/>')+'</svg>'
}
const score=p=>'<span class="score '+(p<6?'yellow':'')+'" style="--dot:'+colour(p)+';--light:'+(p<6?'#fff5df':'#fff0ef')+'">'+p+'<sub>/10</sub></span>'
function trend(logs){
 if(logs.length===1)return '<span class="trend muted">First check-in</span>'
 const diff=logs.at(-1).pain-logs.at(-2).pain
 return '<span class="trend '+(diff>0?'up':diff<0?'down':'muted')+'">'+ic(diff>0?'TrendingUp':diff<0?'TrendingDown':'Minus')+(diff?Math.abs(diff)+(diff>0?' higher':' lower'):'No change')+'</span>'
}
function homePanel(){
 const rows=activeRecords()
 el.innerHTML='<section class="panel"><div class="row activeHead"><h2>Active niggles</h2><span class="count">'+rows.length+'</span><small>Pain out of 10</small></div>'+
 rows.map(o=>{
   const d=last(o)
   return '<button class="item" data-open="'+o.uid+'"><div class="between"><div><div class="name"><span class="bullet" style="--dot:'+colour(d.pain)+'"></span><h3>'+label(d.id)+'</h3></div><div class="spotline">'+spotName(d)+'</div>'+compactName(d)+'</div>'+score(d.pain)+'</div><div class="between graphrow">'+graph(o.logs.slice(-7))+trend(o.logs)+'</div><div class="between itemfoot"><span>'+ago(d.time)+' · '+d.time.slice(11)+'</span><span class="link">'+(role==='coach'?'View timeline':'Check in')+'</span></div></button>'
 }).join('')+(!rows.length?'<div class="pad"><p>No active niggles.</p></div>':'')+'</section>'+
 '<section class="panel pad visibility"><span class="badge">'+ic(role==='coach'?'Eye':'ShieldCheck')+'</span><div><h3>'+(role==='coach'?'Read-only review':'Location history')+'</h3><p>'+(role==='coach'?'Select a check-in to see the player’s pin and chosen name. Only the player can edit entries.':'Open History to compare earlier pins, scores and dates. Private notes stay in Player view.')+'</p></div></section>'
 all('[data-open]').forEach(b=>b.onclick=()=>openRecord(records.find(o=>o.uid==b.dataset.open)))
}
function render(){
 clearInspection()
 let edit=!!selected,coach=role==='coach'
 document.body.classList.toggle('edit',edit)
 $('#mapbtn').parentElement.hidden=edit
 $('#whole').hidden=!edit;$('#model').hidden=list;query.hidden=!list
 $('#listbtn').setAttribute('aria-pressed',list);$('#mapbtn').setAttribute('aria-pressed',!list)
 $('#new').hidden=coach||mode!=='home'
 $('#history').setAttribute('aria-label','History')
 
 $('#listbtn').hidden=coach
 $('#subtitle').textContent=coach?'Read-only view. Select a marker to review the player’s check-ins.':mode==='home'?'Tap the body to log a niggle or a marker to check in.':mode==='choose'?'Select an area, then place your pin in the close-up.':mode==='review'?'Select a check-in to see the pin at that time.':'Tap the close-up to adjust your pin.'
 if(mode==='home')homePanel()
 if(mode==='choose')choosePanel()
 if(mode==='spot')spotPanel()
 if(mode==='log'||mode==='update')formPanel()
 if(mode==='review')timeline()
 if(list)locationList(query)
 clearTip();updateInspector();schedule()
}
function locationList(target){
 target.innerHTML='<h3>Choose a location</h3><label class="search">'+ic('Search')+'<input type="search" placeholder="Find a body area" aria-label="Find a body area"></label><div class="locations">'+regions.slice(2).map(([code,name,lr],i)=>'<div class="location" data-word="'+name.toLowerCase()+'"><b>'+name+'</b><div class="row">'+(lr?[-1,1]:[1]).map(s=>'<button data-region="'+s*(i+2)+'" aria-label="'+label(s*(i+2))+'">'+(lr?(s<0?'Right':'Left'):'Select')+'</button>').join('')+'</div></div>').join('')+'</div><p class="small" hidden>No matching areas.</p>'
 target.querySelector('input').oninput=e=>{
  let matches=0
  for(let b of target.querySelectorAll('.location')){
   b.hidden=!b.dataset.word.includes(e.target.value.trim().toLowerCase());if(!b.hidden)matches++
  }
  target.querySelector('p').hidden=matches>0
 }
 target.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>selectArea({id:+b.dataset.region,spot:'',f:female},true))
}
const heading=(name,action='Cancel')=>'<div class="between"><div class="eyebrow">'+name+'</div><button id="cancel" class="icon" aria-label="'+action+'">'+ic('X')+'</button></div>'
function choosePanel(){
 el.innerHTML='<section class="panel group">'+heading('New niggle')+'<div class="scroll"></div></section>'
 locationList(el.querySelector('.scroll'))
 $('#cancel').onclick=()=>home()
}
function bringIntoView(){
 if(mobile.matches)$('#viewer').scrollIntoView({block:'start'})
 let heading=el.querySelector('h2')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function setMode(m,reposition=true){
 mode=m;focusId=selected?.id||0;list=false
 render()
 if(reposition)resetCam()
 if(m==='review'&&selected?.structure)showRecordedStructure()
 bringIntoView()
}
function home(reset=true){
 if(layerOn())resetLayers()
 selected=current=draft=null;fromList=false;reviewOnly=false;historyIndex=0
 setMode('home',reset)
}
function begin(){
 if(canPinHere()&&inspected){useInspectedPin();return}
 resetLayers()
 if(activeRecords().length>=10)return notify('You have 10 active niggles. Resolve one before adding another.')
 selected=current=draft=null;mode='choose';fromList=false;list=false;focusId=0
 render();full();bringIntoView()
}
function selectArea(obj,byList=false){
 if(activeRecords().length>=10)return notify('The 10 active niggle limit has been reached.')
 fromList=byList;current=null;draft=null
 selected={...obj};setMode('spot')
}
function bodyTap(obj){
 if(role==='coach'||mode==='review')return notify('Read-only view. Choose a check-in to see its pin.')
 if(Math.abs(obj.id)<2)return notify('The '+(obj.id===0?'head':'chest')+' is outside this map’s 17 areas.')
 if(!selected){selectArea(obj);return}
 if(current&&obj.id!==selected.id)return notify('Keep this check-in on the same body area. Log a new niggle for another area.')
 if(!obj.structure&&selected.structure)notify('Pin moved. Select a structure again to include a name.')
 obj={...obj,structure:obj.structure||null}
 if(obj.id!==selected.id){
  selected={...selected,...obj}
  focusId=obj.id
  if(mode==='spot')spotPanel()
  else updateSummary()
  resetCam();return
 }
 selected={...selected,...obj}
 if(mode==='spot')spotPanel()
 else updateSummary()
 schedule()
}
function pickSpot(name){
 if(layerOn())resetLayers()
 const pt=name?anchor(selected.id,name):undefined
 if(selected.structure)notify('Location changed. The previous name has been cleared.')
 selected={...selected,spot:name,point:pt,f:female,structure:null}
 spotPanel();resetCam()
}
function spotPanel(){
 let d=selected,r=Math.abs(d.id),options=Object.entries(spots[r]||{})
 el.innerHTML='<section class="panel group">'+heading('New niggle')+'<h2>'+label(d.id)+'</h2><p class="small">'+(d.structure?'Your pin is set. Moving it on the skin clears the name.':'Tap the close-up to place the pin exactly where it hurts.'+(options.length?' Choose a spot to move to it.':''))+'</p>'+
 '<div id="playerSelection">'+selectionCard(d)+'</div><div class="choices">'+options.concat([['','General area only']]).map(([code,name])=>'<button data-spot="'+code+'" aria-pressed="'+(code?d.spot===code:!d.point)+'">'+name+'<span class="circle"></span></button>').join('')+'</div>'+
 (r===18?'<button id="sole" class="textbutton wide">View sole</button>':'')+
 '<button class="primary wide" id="continue">'+(d.point?'Use this pin':'Use general area')+'</button><button id="another" class="textbutton wide">Change area</button></section>'
 wireSelection()
 $('#cancel').onclick=()=>home();$('#another').onclick=()=>{let b=fromList;home();if(b)showList()}
 all('[data-spot]').forEach(b=>b.onclick=()=>pickSpot(b.dataset.spot))
 if($('#sole'))$('#sole').onclick=()=>fly({...camera,center:[10.8*Math.sign(d.id),3,7],pitch:-1.52,yaw:0,zoom:5})
 $('#continue').onclick=()=>confirmPendingPin(()=>{resetLayers();if(!draft)draft={time:stamp(),pain:3,start:stamp().slice(0,10),trigger:'',note:''};setMode('log',false)})
}
function openRecord(o){
 resetLayers()
 current=o;historyIndex=o.logs.length-1
 selected={...last(o)};reviewOnly=role==='coach'||!!o.done
 if(reviewOnly){setMode('review');return}
 startUpdate()
}
function startUpdate(){
 if(layerOn())resetLayers()
 selected={...last(current)};draft={...selected,time:stamp(),note:''}
 setMode('update')
}
function updateSummary(){
 const s=$('#summary')
 if(s)s.textContent=details(selected)
 refreshSelection()
}
function formPanel(){
 const isUpdate=mode==='update',d=draft
 el.innerHTML='<form class="panel group" id="entry">'+heading(isUpdate?'Check in':'New niggle')+
 '<h2 id="summary">'+details(selected)+'</h2><div id="playerSelection">'+selectionCard(selected)+'</div><div class="between"><small class="muted">Tap the model to move the pin. To include a name, tap a structure and choose “Pin here”.</small><button type="button" class="textbutton" id="change">'+(isUpdate?'Timeline':'Change')+'</button></div>'+
 (isUpdate?'<div class="between small"><span>Last check-in · '+fmt(last(current).time)+'</span><b>'+last(current).pain+'/10</b></div>':'')+
 '<div class="check"><div class="between"><label for="pain"><b>Pain level</b></label><div id="output"></div></div><input id="pain" type="range" min="0" max="10" value="'+d.pain+'"><div class="between muted small"><span>0 · No pain</span><span>10 · Worst pain</span></div></div>'+
 '<label class="form">When did you feel it?<input id="time" type="datetime-local" value="'+d.time+'" required max="'+stamp()+'"></label>'+
 (!isUpdate?'<label class="form">When did it start?<input type="date" id="start" value="'+d.start+'" max="'+d.time.slice(0,10)+'" required></label>':'')+
 '<label class="form">What makes it worse?<input type="text" maxlength="160" id="trigger" placeholder="e.g. Hitting a volley" value="'+esc(d.trigger)+'"></label>'+
 '<label class="form">Private note (optional)<input type="text" id="note" maxlength="240" placeholder="Only in Player view" value="'+esc(d.note)+'"></label>'+
 '<button class="primary wide" type="submit" id="saveEntry" aria-describedby="saveWhy">'+ic('Check')+(isUpdate?'Save check-in':'Save niggle')+'</button><span id="saveWhy" class="sr"></span>'+
 (isUpdate?'<button type="button" class="textbutton wide" id="resolve">Mark as resolved</button>':'')+'</form>'
 wireSelection()
 $('#cancel').type='button';$('#cancel').onclick=()=>home()
 $('#change').onclick=()=>{resetLayers();if(isUpdate){historyIndex=current.logs.length-1;selected={...last(current)};setMode('review')}else setMode('spot',false)}
 function updatePain(){
  d.pain=+$('#pain').value
  $('#output').innerHTML=score(d.pain)
  $('#pain').style.setProperty('--progress',d.pain*10+'%')
  $('#pain').setAttribute('aria-valuetext',d.pain+' out of 10')
  selected.pain=d.pain
  schedule()
 }
 // Save only when something changed (N3D4, CHANGES.md item 8). A new niggle is all new. A check-in on a day with none
 // yet is new too: the day gets its score. With a check-in already saved today, Save is quiet (a grey outline,
 // aria-disabled with its reason, and it does nothing) until the score, the pin, the name, the time or a note
 // differs from that check-in; moving them back makes it quiet again.
 const time0=d.time,was=isUpdate?last(current):null,today=was&&was.time.slice(0,10)===stamp().slice(0,10)
 const same=(a,b)=>(a.spot||'')===(b.spot||'')&&JSON.stringify(a.point||null)===JSON.stringify(b.point||null)&&(a.structure?.layer||'')===(b.structure?.layer||'')&&(a.structure?.id||0)===(b.structure?.id||0)
 const differs=()=>!today||d.pain!==was.pain||d.time!==time0||d.trigger.trim()!==(was.trigger||'')||!!d.note.trim()||!same(selected,was)||!!(inspected&&canPinHere())
 saveState=()=>{
  const b=$('#saveEntry');if(!b)return
  const on=differs()
  b.setAttribute('aria-disabled',String(!on));$('#saveWhy').textContent=on?'':'Nothing to save yet. Change the score, the pin, the time or a note first.'
 }
 $('#pain').oninput=()=>{updatePain();saveState()};updatePain()
 for(const k of ['time','start','trigger','note'])if($('#'+k))$('#'+k).oninput=e=>{
   d[k]=e.target.value;if(k==="time")schedule()
   if(k==='time'&&$('#start')){
    $('#start').max=d.time.slice(0,10)
    if(d.start>$('#start').max)d.start=$('#start').value=$('#start').max
   }
   saveState()
 }
 saveState()
 $('#entry').onsubmit=e=>{
   e.preventDefault()
   if(!differs())return
   if(isUpdate&&d.time.slice(0,10)<current.start)return notify('Choose a time on or after the niggle started.')
   if(inspected&&canPinHere())return confirmPendingPin(()=>$('#entry').requestSubmit())
   const log={...selected,structure:readStructure(selected.structure,selected.id,selected.point),pain:d.pain,time:d.time,trigger:d.trigger.trim(),note:d.note.trim()}
   const checkIn=exportLog(log)
   save({type:isUpdate?'check-in':'create',id:current?.key??null,startedOn:current?.start||d.start,checkIn})

 }
 if(isUpdate)$('#resolve').onclick=()=>{
  modal('Resolve '+label(selected.id).toLowerCase()+'?','<p>It will move to History, with the previous check-ins intact. Unsaved changes will be discarded.</p><button class="primary wide" id="ok">Mark as resolved</button>')
  $('#ok').onclick=()=>{dialog.close();save({type:'resolve',id:current.key})}
 }
}
function timeline(){
 const logs=current.logs,d=logs[historyIndex]
 el.innerHTML='<section class="panel group">'+heading(current.done?'Resolved':'Timeline','Close timeline')+'<h2>'+label(d.id)+'</h2><p class="small">Started '+fmt(current.start+'T12:00',false)+' · '+logs.length+' check-in'+(logs.length===1?'':'s')+'</p>'+
 selectionCard(d,true)+'<div class="chart">'+graph(logs,true,historyIndex)+'<div class="between small muted"><span>'+fmt(logs[0].time,false)+'</span><span>'+fmt(logs.at(-1).time,false)+'</span></div></div>'+
 '<div class="divider"></div><div class="between"><h3>'+spotName(d)+'</h3>'+score(d.pain)+'</div><p>'+fmt(d.time)+'</p>'+
 (d.trigger?'<p style="overflow-wrap:anywhere;margin-top:8px">'+esc(d.trigger)+'</p>':'')+
 (role==='player'&&d.note?'<p class="small" style="overflow-wrap:anywhere;margin-top:8px">Private · '+esc(d.note)+'</p>':'')+
 '<div class="choices scroll">'+logs.map((v,i)=>'<button data-day="'+i+'" aria-pressed="'+(i===historyIndex)+'"><span>'+fmt(v.time)+'<span class="rowLocation">'+spotName(v)+'</span>'+compactName(v)+'</span><b>'+v.pain+'/10</b></button>').reverse().join('')+'</div>'+
 (!reviewOnly?'<button class="primary wide" id="checkin">New check-in</button>':'')+'</section>'
 wireSelection()
 $('#cancel').onclick=()=>home()
 all('[data-day]').forEach(b=>b.onclick=()=>{
  resetLayers();historyIndex=+b.dataset.day;selected={...logs[historyIndex]};timeline()
  if(selected.structure)showRecordedStructure()
  else resetCam()
  const active=el.querySelector('[aria-pressed=true]')
  active.focus({preventScroll:true})
  const box=active.parentNode
  if(active.offsetTop-box.offsetTop+active.offsetHeight>box.clientHeight)box.scrollTop=active.offsetTop-box.offsetTop-box.clientHeight+active.offsetHeight
  if(mobile.matches)$('#viewer').scrollIntoView({block:'start'})
 })
 if($('#checkin'))$('#checkin').onclick=()=>startUpdate()
}
function showList(){list=true;render();$('#regions input').focus({preventScroll:true})}
$('#listbtn').onclick=showList
$('#mapbtn').onclick=()=>{list=false;render();full()}
$('#whole').onclick=()=>home()
$('#new').onclick=begin
$('#figure').onchange=e=>loadBody(e.target.selectedIndex)
$('#history').onclick=()=>{
 modal('History','<p>Choose a niggle to review each recorded pin and pain score.</p><div class="choices">'+records.map(o=>'<button data-hist="'+o.uid+'"><span>'+details(last(o))+compactName(last(o))+'<br><small>'+fmt(last(o).time)+' · '+o.logs.length+' check-in'+(o.logs.length===1?'':'s')+'</small></span><small>'+(o.done?'Resolved':'Active')+'</small></button>').join('')+'</div>')
 all('[data-hist]').forEach(b=>b.onclick=()=>{
  dialog.close();resetLayers();current=records.find(o=>o.uid==b.dataset.hist);reviewOnly=role==='coach'||!!current.done
  historyIndex=current.logs.length-1;selected={...last(current)};setMode('review')
 })
}
$('#help').onclick=()=>modal('Using the body map','<h3>Find a spot</h3><p>Drag to turn the figure. Use + or pinch to zoom. Tap a body area, then tap again in the close-up for a precise pin. Left and right always belong to the player.</p><h3>Explore anatomy</h3><p>Turn on a layer and tap a structure for its name. Use the count to see overlapping structures. Select Find anatomy to search by name. Tendons are blue, ligaments are purple and major joints are teal. Choose Pin here to include the visible name and side with the surface point. You can remove the name before saving. Moving the pin without a layer clears the name. An unchanged check-in keeps the previous selection. These simplified guides show selected structures and groups and cannot identify the cause of pain.</p><h3>Track changes</h3><p>Tap an existing marker to check in. Move the pin if the sore spot has shifted. History shows the pin and player-selected structure for each check-in. Choose Show on map to return to the saved selection. A hollow circle marks the prior pin when both locations are visible and far enough apart. Red indicates a score of 6 or higher.</p><h3>Keyboard controls</h3><p>List offers all 17 locations and named spots. On the map, use arrow keys to rotate, + and − to zoom and Home to fit.</p><h3>Access</h3><p>Only the player can save a check-in. Your selected figure is remembered on this device.</p>')
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!saving&&!dialog.open&&(mode!=='home'||list))home()})
/* Host boundary. No fixtures, remote endpoints or role switch in this build. */
let onCommit=null,saving=false,connected=false,lastRequest=null
const surfaceVersion='tpd-surface-1'
function requireValue(ok,kind){if(!ok)throw new Error('Invalid '+kind)}
function readRecords(data){
 requireValue(Array.isArray(data),'records')
 const unique=new Set()
 return data.map(rec=>{
   requireValue(typeof rec.id==='string'&&rec.id.trim()&&!unique.has(rec.id),'niggle ID')
   unique.add(rec.id)
   const area=regions.findIndex(a=>a[0]===rec.region)
   requireValue(area>=2,'region')
   const sided=!!regions[area][2]
   requireValue(sided?['L','R'].includes(rec.side):rec.side==null,'side')
   const id=rec.side==='R'?-area:area
   requireValue(Array.isArray(rec.checkIns)&&rec.checkIns.length,'check-ins')
   requireValue(/^\d{4}-\d{2}-\d{2}$/.test(rec.startedOn)&&Number.isFinite(Date.parse(rec.startedOn)),'start date')
   let logs=rec.checkIns.map(l=>{
     requireValue(Number.isInteger(l.pain)&&l.pain>=0&&l.pain<=10,'pain')
     requireValue(typeof l.when==='string'&&/T.+(?:Z|[+-]\d\d:\d\d)$/.test(l.when)&&Number.isFinite(Date.parse(l.when)),'timestamp')
     const spot=l.spot??''
     requireValue(typeof spot==='string'&&(!spot||Object.hasOwn(spots[area],spot)),'spot')
     let point
     if(l.pin!=null){
       const v=l.pin.xyz
       requireValue(l.pin.mesh===surfaceVersion&&Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Math.abs(v[0])<56&&v[1]>=-2&&v[1]<182&&Math.abs(v[2])<26,'surface point')
       requireValue(!sided||v[0]*Math.sign(id)>=0,'pin side')
       point=v.slice()
     }
     return {id,spot,point,structure:readStructure(l.structure,id,point),pain:l.pain,time:stamp(new Date(l.when)),instant:Date.parse(l.when),
       trigger:typeof l.trigger==='string'?l.trigger.slice(0,160):'',
       note:role==='player'&&typeof l.privateNote==='string'?l.privateNote.slice(0,240):''}
   }).sort((a,b)=>a.instant-b.instant)
   return {key:rec.id,uid:++uid,start:rec.startedOn,logs,done:rec.resolved===true}
 })
}
function exportLog(log){
 const r=Math.abs(log.id),s=Math.sign(log.id)
 let xyz=log.point?.slice()
 if(xyz&&r>=3&&r<=5&&log.f===1)xyz[0]+=s*1.6
 return {region:regions[r][0],side:regions[r][2]?(s<0?'R':'L'):null,
   structure:readStructure(log.structure,log.id,xyz),
   spot:log.spot||null,pin:xyz?{mesh:surfaceVersion,xyz:xyz.map(n=>+n.toFixed(5))}:null,
   pain:log.pain,when:new Date(log.time).toISOString(),
   trigger:log.trigger||'',privateNote:log.note||''}
}
async function save(change){
 if(saving||role!=='player'||!onCommit)return
 const body=JSON.stringify(change)
 if(lastRequest?.body!==body)lastRequest={body,key:crypto.randomUUID()}
 saving=true
 $('main').inert=true
 $('main').setAttribute('aria-busy','true')
 notify('Saving…')
 try{
    const rows=readRecords(await onCommit({...change,requestId:lastRequest.key}))
    const named=change.checkIn?.structure
    // Warn if a legacy host stored the pin but returned no selection.
    // The host may have committed the write, so do not encourage a duplicate.
    const returned=!named||rows.some(row=>{
      if(change.id!=null?row.key!==change.id:records.some(prior=>prior.key===row.key))return false
      return row.logs.some(log=>log.instant===Date.parse(change.checkIn.when)&&
         log.structure?.catalog===named.catalog&&log.structure.layer===named.layer&&log.structure.id===named.id)
    })
    records=rows
    lastRequest=null
    home()
    if(!returned){notify('The app did not confirm the selected name. Check History before trying again.');return}
    notify(change.type==='resolve'?'Moved to History':change.type==='create'?'Niggle saved':'Check-in saved',change.type!=='resolve')
 }catch{
    notify('Could not confirm the save. Your entry is still here. Try again.')
 }finally{
    saving=false;$('main').inert=false;$('main').removeAttribute('aria-busy')
 }
}
window.connectNiggles=async options=>{
 if(connected)throw Error('Map already mounted')
 requireValue(['player','coach','physio'].includes(options.role),'role')
 role=options.role==='player'?'player':'coach'
 if(role==='player')requireValue(typeof options.onCommit==='function','save handler')
 onCommit=role==='player'?options.onCommit:null
 records=readRecords(options.records)
 connected=true
 let f=0
 try{f=localStorage.getItem('niggles-figure')==='1'?1:0}catch{}
 $('#figure').selectedIndex=f
 $('#widgetStatus').hidden=true
 $('main').hidden=false
 render()
 await loadBody(f)
}
