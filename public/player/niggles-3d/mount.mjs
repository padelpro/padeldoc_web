/** Mount the map from the same origin. Pass only records already authorised for this viewer. */
export function mountNiggles(container,options){
  if(!(container instanceof HTMLElement))throw Error('Expected a DOM container')
  const url=new URL('./index.html',import.meta.url)
  if(url.origin!==location.origin)throw Error('Serve the map on the same origin as the player app')
  const frame=document.createElement('iframe')
  frame.title='Niggles • interactive body map'
  frame.style.cssText='display:block;width:100%;height:clamp(570px,86svh,940px);border:0;background:transparent'
  let removed=false
  const ready=new Promise((resolve,reject)=>{
    frame.onload=async()=>{
      if(removed)return
      try{
        await frame.contentWindow.connectNiggles(options)
        if(!removed)resolve()
      }catch(e){if(!removed)reject(e)}
    }
    frame.onerror=()=>reject(Error('Body map failed to load'))
  })
  frame.src=url.href
  container.replaceChildren(frame)
  return {ready,destroy(){removed=true;frame.onload=frame.onerror=null;frame.remove()}}
}
