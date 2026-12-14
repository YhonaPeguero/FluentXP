// Núcleo de memoria adaptado de FSRS v4, licencia MIT incluida en FSRS-LICENSE.txt.
// Se puntúa la producción de una intención, nunca los minutos de pantalla.
const DAY = 86400000
const keys = Object.keys(chunks)
const validKey = (k: unknown): k is string => typeof k === 'string' && keys.includes(k)
const clip = (x:number, lo:number, hi:number) => Math.min(hi, Math.max(lo, x))
const initCard = () => ({s:0,d:5,seen:0,first:0,anchor:0,last:0,due:0,tries:0,free:0,errors:0,retained:0,variant:-1,grade:0,checks:[0,0,0],actual:[0,0,0]})
type CardData = ReturnType<typeof initCard>
const recall = (card:CardData,now:number) => card.s ? 1/(1+Math.max(0,now-card.last)/DAY/(9*card.s)) : 0
function observe(card:CardData, grade:number, now:number, variant=-1) {
  // 1 reparación, 2 modelo o reconstrucción, 3 producción libre. No interpretar práctica masiva como retención.
  const fresh = card.tries===0
  // Una respuesta libre anticipada no desplaza el control. La ayuda sí reinicia el plazo.
  const spaced = !fresh && now-card.anchor>=DAY
  const r = recall(card,now)
  card.tries++
  if (grade===1) card.errors++
  if (grade===3) card.free++
  if (variant>=0) card.variant=variant
  if (fresh) {
    card.first=now
    card.s=[0,.4,.6,2.4][grade]
    card.d=4.93-.94*(grade-3)
  } else if (spaced) {
    const s=card.s,d=card.d
    const gain = Math.exp(1.49)*(11-d)*Math.pow(s,-.14)*(Math.exp((1-r)*.94)-1)
    const lapse = 2.18*Math.pow(d,-.05)*(Math.pow(s+1,.34)-1)*Math.exp((1-r)*1.26)
    card.s=clip(grade===3?s*(1+gain):Math.min(s,lapse),.1,365)
    card.d=clip(.01*4.93+.99*(d-.86*(grade-3)),1,10)
    if (variant>=0) {
      if(grade===3) card.retained++
      const age=Math.floor((now-card.first)/DAY)
      // Una prueba tardía nunca rellena varios cortes ni simula días perdidos.
      const i=age>=30?2:age>=7?1:0
      if(!card.checks[i]) {
        card.checks[i]=grade
        card.actual[i]=age
      }
    }
  } else {
    card.last=Math.max(card.last,now)
    if(grade<3){
      card.anchor=card.last
      card.due=card.last+DAY
    }
    card.grade=Math.min(grade,card.grade)
    return
  }
  card.anchor=now
  card.last=now
  card.grade=grade
  const interval=grade<3 || fresh ? 1 : clip(Math.round(card.s),1,45)
  card.due=now+interval*DAY
  for(const day of [1,7,30]){
    const target=card.first+day*DAY
    if(target>=now+DAY) card.due=Math.min(card.due,target)
  }
}

function emptyRun(){
  return {step:0,score:0,independent:0,done:[] as string[],miss:false,assisted:false,heard:false,attempted:false,decision:-1}
}
const blank = () => ({
  story:true,promise:0,storyRuns:missions.slice(0,seasonSize).map(()=>emptyRun()),decisions:missions.slice(0,seasonSize).map(()=>-1),
  ui:0,language:0,focus:0,length:0,quality:0,fx:true,menuMusic:true,voice:true,phon:false,
  fxLevel:72,ambientLevel:52,voiceLevel:100,
  likes:[1,1,0,0], affinity:[0,0,0,0],xp:0,starts:0,visits:0,lastDay:0,
  runs:missions.map(()=>emptyRun()), wins:missions.map(()=>0), best:missions.map(()=>0),
  stats:[[0,0],[0,0],[0,0],[0,0],[0,0]], cards:Object.fromEntries(keys.map(k=>[k,initCard()])) as Record<string,CardData>,
  recent:[] as string[], reviews:0, assistedReviews:0, yesterday:0, today:0, snooze:0, deferred:'', list:[] as number[]
})
type Profile = ReturnType<typeof blank>
const homeTopics = [0,0,1,2,2,...workMissions.map(()=>0)]
const topics:Bi[]=[['Tecnología','Tech'],['Carrera','Career'],['Viajes','Travel'],['Gaming','Gaming']]
const goalLang = (k:string)=> k.endsWith('NL')?'nl':'en'
const focusMap = [['logs','investigate','update','blocker','plan','past','clarify','priority','handoff','repeatEN','review','reproduce','reschedule','confirm'],['role','question','impact','past'],['booking','apology','receipt','bookNL','nameNL','repeatNL','greetNL']]
const missionGoals = missions.map(m=>Array.from(new Set(m.steps.flatMap(s=>s.goals||[]))))
type PickJob = {id:string,m:number,k:string,v:number,topic:number,score:number,why:Bi}
const jobMission = (m:number):PickJob => ({m,k:'',v:-1,id:'m'+m,topic:homeTopics[m],score:0,why:['Práctica libre','Free play']})
function jobProbe(k:string,v:number):PickJob {
  return {m:missionGoals.findIndex(gs=>gs.includes(k)),k,v,id:k,topic:probes[k][v].topic,score:0,why:['Reto rápido','Quick challenge']}
}
function recommend(p:Profile, now=Date.now(), quick=false):PickJob[] {
  const pool:PickJob[]=[]
  const allows=(lang:string)=> !p.language || (p.language===1?'en':'nl')===lang
  const interest=(i:number)=>p.likes[i]*12+clip(p.affinity[i],-4,4)*3
  const focus=p.focus?focusMap[p.focus-1]:[]
  const ratio = p.list.filter(m=>m===4).length/Math.max(p.list.length,1)
  const add=(j:PickJob)=>{
    const lang=j.k?goalLang(j.k):missions[j.m].lang
    if(!allows(lang)) return
    if (!p.language && lang==='nl') j.score+=ratio<.13 && p.list.length>=4?40:-15
    j.score+=interest(j.topic)
    j.score-=Math.max(0,3-(p.recent.indexOf(j.id)<0?3:p.recent.indexOf(j.id)))*9
    if(j.id===p.deferred && now<p.snooze) j.score-=1000
    pool.push(j)
  }
  if(!quick && p.length!==1) missions.forEach((m,i)=>{
    const j=jobMission(i),run=p.runs[i]
    const unfinished=run.step>0 || run.attempted
    j.score=unfinished?165:p.wins[i]?12:i>=seasonSize?74-(i-seasonSize):82-i*6
    if(!p.wins[i] && (!i || (i!==seasonSize && p.wins[i-1]) || (i===seasonSize && p.wins.slice(0,4).every(Boolean)))) j.score+=16
    if(p.focus && (i>=seasonSize?1:[1,1,2,3,3][i])===p.focus) {
      j.score+=57
      j.why=['Tu objetivo','Your goal']
    }
    if(unfinished) j.why=['Continuar','Resume']
    else if(!p.wins[i] && !p.focus) j.why=['Siguiente capítulo','Next chapter']
    add(j)
  })
  // Si se pidió historia, solo adelantar un reto si ya toca repasarlo.
  // Se conservan alternativas si la única misión elegible se aplazó.
  const preferMission=p.length===2 && pool.some(j=>j.id!==p.deferred || now>=p.snooze)
  for(const k of keys) {
    const c=p.cards[k]
    const due=c.tries>0 && c.due<=now
    if(preferMission && !due) continue
    const pick=probes[k].map((a,i)=>({i,n:interest(a.topic)-(i===c.variant?42:0)})).sort((a,b)=>b.n-a.n)[0]
    const j=jobProbe(k,pick.i)
    const difficulty=c.d/10
    const gap=1-recall(c,now)
    j.score=due?116+22*gap+10*difficulty:c.tries?14+16*gap:29
    if(c.tries && now-c.anchor<DAY) j.score-=33
    if(c.tries && c.grade<3) j.score+=12
    if(focus.includes(k)) j.score+=25
    if(p.length===2) j.score-=20
    j.why=due?(c.grade<3?['Refuerza una dificultad','Revisit a challenge']:['Repaso espaciado','Spaced review']):
      c.tries?['Otro contexto','New context']:['Explora','Discover']
    add(j)
  }
  pool.sort((a,b)=>b.score-a.score)
  // Al terminar de descubrir el catálogo, dar antes la segunda oportunidad pendiente.
  if(pool[0]?.k && p.cards[pool[0].k].tries>1 && !pool.some(j=>j.k && !p.cards[j.k].tries)){
    const waiting=pool.find(j=>j.k && p.cards[j.k].tries===1 && p.cards[j.k].due<=now &&
      (j.id!==p.deferred || now>=p.snooze))
    if(waiting)pool.unshift(...pool.splice(pool.indexOf(waiting),1))
  }
  // Después de dos repasos con apoyo, ofrecer contenido nuevo sin ocultar lo pendiente.
  if(p.assistedReviews>=2 && pool[0]?.k && p.cards[pool[0].k].tries){
    const available=pool.filter(j=>j.id!==p.deferred || now>=p.snooze)
    const next=available.find(j=>!j.k && (p.runs[j.m].attempted || p.runs[j.m].step>0))
      || available.find(j=>j.k?!p.cards[j.k].tries:!p.wins[j.m])
      || available.filter(j=>j.k && p.cards[j.k].due<=now)
        .sort((a,b)=>p.cards[a.k].last-p.cards[b.k].last)[0]
    if(next) pool.unshift(...pool.splice(pool.indexOf(next),1))
  }
  return pool
}
function level(p:Profile,goals:string[]){
  const known=goals.map(k=>p.cards[k])
  if(known.some(c=>c.tries && c.grade<3)) return 0
  if(known.length && known.every(c=>c.retained>=1 && c.free>=2 && c.grade===3)) return 2
  return 1
}
function finishJob(p:Profile,j:PickJob,now=Date.now()) {
  p.recent=[j.id,...p.recent.filter(id=>id!==j.id)].slice(0,4)
  p.list=[j.m,...p.list].slice(0,20)
  const d=new Date(now).setHours(0,0,0,0)
  if(p.yesterday!==d){p.yesterday=d;p.today=0}
  p.today++
  if(j.k) p.reviews++
  const c=p.cards[j.k]
  p.assistedReviews=c && c.tries>1 && c.grade<3 && p.assistedReviews<2 ? p.assistedReviews+1 : 0
}
