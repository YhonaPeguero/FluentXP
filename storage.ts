const storageKey='fluentxp.season1.2'
let localOK=true
let storageConflict=false
let snapshot:string|null=null
function storageWarning(){
  return storageConflict
    ? tr('Otra pestaña cambió tu progreso. Recarga antes de seguir.','Progress changed in another tab. Reload before continuing.')
    : tr('Progreso solo en esta sesión.','Progress saved for this session only.')
}
function restore(raw:string|null){
  const p=blank()
  if(!raw || raw.length>50000) return p
  try {
    const data=JSON.parse(raw)
    // Solo se admiten claves conocidas, números finitos y listas acotadas. Nunca se restaura HTML.
    const bounded=(n:unknown,limit=1000000,low=0)=>typeof n==='number' && Number.isSafeInteger(n) && n>=low && n<=limit?n:low
    const numeric=(target:any,source:any)=>{
      for(const k of Object.keys(target)){
        if(typeof target[k]==='boolean' && typeof source?.[k]==='boolean') target[k]=source[k]
        if(typeof target[k]==='number' && Number.isFinite(source?.[k])) target[k]=bounded(source[k],1e14)
      }
    }
    for(const key of ['fxLevel','ambientLevel','voiceLevel'] as const){
      const value=data[key]
      if(!Number.isInteger(value) || value<0 || value>100) delete data[key]
    }
    numeric(p,data)
    p.assistedReviews=bounded(data.assistedReviews,2)
    p.promise=bounded(data.promise,2)
    p.decisions=p.decisions.map((_,i)=>bounded(data.decisions?.[i],2,-1))
    p.ui=bounded(data.ui,1)
    p.language=bounded(data.language,2)
    p.length=bounded(data.length,2)
    p.focus=bounded(data.focus,3)
    p.quality=bounded(data.quality,2)
    p.likes=p.likes.map((v,i)=>bounded(data.likes?.[i]??v,1))
    p.affinity=p.affinity.map((v,i)=>bounded(data.affinity?.[i]??0,4,-4))
    const restoreRuns=(runs:typeof p.runs,source:any)=>runs.forEach((r,i)=>{
      const a=source?.[i]
      if(!a || a.step!==bounded(a.step,missions[i].steps.length-1)) return
      numeric(r,a)
      r.decision=bounded(a.decision,2,-1)
      r.score=bounded(a.score,r.step)
      r.independent=bounded(a.independent,16)
      const goals=missions[i].steps[r.step].goals||[]
      r.done=goals.filter(g=>Array.isArray(a.done)&&a.done.includes(g))
      if(r.done.length===goals.length) r.done=[]
    })
    restoreRuns(p.runs,data.runs)
    restoreRuns(p.storyRuns,data.storyRuns)
    missions.forEach((_,i)=>{
      p.wins[i]=bounded(data.wins?.[i])
      p.best[i]=bounded(data.best?.[i],missions[i].steps.length)
    })
    for(const k of keys){
      const c=p.cards[k],a=data.cards?.[k]
      if(!a) continue
      numeric(c,a)
      if(!c.tries){
        p.cards[k]={...initCard(),seen:c.seen}
        continue
      }
      c.d=Number.isFinite(a.d)?clip(a.d,1,10):5
      c.s=Number.isFinite(a.s)?clip(a.s,0,365):0
      if(c.s<=0 || c.first<=0 || c.last<c.first || c.due<c.last){
        p.cards[k]=initCard()
        continue
      }
      if(c.anchor<c.first || c.anchor>c.last) c.anchor=c.last
      c.free=bounded(c.free,c.tries)
      c.retained=bounded(c.retained,Math.min(c.free,c.tries-1))
      c.grade=bounded(a.grade,3)
      c.variant=bounded(a.variant,1,-1)
      c.checks=c.checks.map((_,i)=>bounded(a.checks?.[i],3))
      c.actual=c.actual.map((_,i)=>bounded(a.actual?.[i]))
    }
    p.stats=p.stats.map((row,i)=>row.map((_,j)=>bounded(data.stats?.[i]?.[j])))
    const ids=keys.concat(missions.map((_,i)=>'m'+i))
    p.recent=Array.isArray(data.recent)?data.recent.filter((s:string)=>ids.includes(s)).slice(0,4):[]
    p.deferred=ids.includes(data.deferred)?data.deferred:''
    p.list=Array.isArray(data.list)?data.list.slice(0,20).map((i:number)=>bounded(i,missions.length-1)):[]
    return p
  } catch {return blank()}
}
function readProfile(){
  try{
    snapshot=localStorage.getItem(storageKey)
    return restore(snapshot)
  }
  catch{localOK=false;return blank()}
}
let player=readProfile()
function save(){
  const wasOK=localOK
  try {
    // Evitar que una partida abierta en otra pestaña revierta un avance o un reinicio.
    storageConflict=localStorage.getItem(storageKey)!==snapshot
    localOK=!storageConflict
    if(localOK){
      const next=JSON.stringify(player)
      if(next!==snapshot) localStorage.setItem(storageKey,next)
      snapshot=next
    }
  } catch {localOK=false}
  if(wasOK && !localOK)toast(storageWarning())
}
function visit(){
  const day=new Date().setHours(0,0,0,0)
  if(player.lastDay!==day){player.visits++;player.lastDay=day}
  save()
}
