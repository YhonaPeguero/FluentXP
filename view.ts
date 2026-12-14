declare const artFiles:string[]
declare function judge(line:string,goal:string,context?:string):boolean
const $=(id:string)=>document.getElementById(id)!
const root=document.querySelector('main')!
const header=document.querySelector('header')!
const modal=document.querySelector('dialog')!
const tr=(es:string,en:string)=>player.ui?en:es
const bi=(arr:Bi)=>arr[player.ui]
const num=(n:number)=>String(n).padStart(2,'0')
const icons:Record<string,string>={
  play:'M7 4L20 12 7 20Z',next:'M4 12H20M13 5l7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
  gear:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h10m4 0h4M7 4v4h4V4zM13 10v4h4v-4zM13 16v4h4v-4z',
  shield:'M12 2l9 4v7l-9 9-9-9V6zM7 9l5 5 5-5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
  check:'M4 12l5 5L20 6',wave:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',repeat:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  book:'M12 6Q6 3 2 5v14q4-2 10 0 6-2 10 0V5q-4-2-10 1v13',
  medal:'M7 3h10v7a5 5 0 1 1-10 0zM7 5H2q0 7 5 7m10-7h5q0 7-5 7m-5 3v5m-5 1h10',
  star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
  target:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4m0 4 9-9m-1-1v3h3',
  muted:'M4 9h4l5-4v14l-5-4H4zM16 9l6 6m0-6-6 6',sound:'M4 9h4l5-4v14l-5-4H4zM17 8q4 4 0 8m3-11q6 7 0 14',
  pause:'M8 5v14M16 5v14',pin:'M19 10q0 4-7 12-7-8-7-12a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
}
const icon=(id:string)=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="icon ${id}"><path d="${icons[id]}"/></svg>`
const btn=(action:string,caption:string,cls='',label='',pressed?:boolean)=>`<button data-do="${action}" class="${cls}"${pressed===undefined?'':' aria-pressed="'+pressed+'"'}${label?' aria-label="'+label+'" title="'+label+'"':''}>${caption}</button>`
const tool=(action:string,id:string,label:string)=>btn(action,icon(id),'tool',label)
const primary=(action:string,caption:string)=>btn(action,caption+icon('next'),'primary')
const bar=(now:number,total:number)=>`<progress value="${now}" max="${total}" aria-label="${tr('Avance','Progress')}">${now}/${total}</progress>`
const ranks:Bi[]=[['Aspirante','Rookie'],['Enlace','Relay'],['Especialista','Specialist'],['Operador','Operator'],['Mentor','Mentor']]
function mastery(){
  const cards=Object.values(player.cards)
  const free=cards.filter(c=>c.free>0).length
  const retained=cards.filter(c=>c.retained>0).length
  const rank=retained>=8?4:retained>=3 && free>=7?3:free>=7?2:free>=3?1:0
  return {free,retained,rank}
}
function badges():Bi[]{
  const b:Bi[]=[]
  if(player.wins.some(Boolean)) b.push(['Primera señal','First signal'])
  if(player.stats[0][0]>=3)b.push(['Oído fino','Sharp ear'])
  if(player.best.some((n,i)=>n===missions[i].steps.length))b.push(['Turno perfecto','Perfect shift'])
  if(player.wins[4] && player.wins.some((win,i)=>win && missions[i].lang==='en'))b.push(['Dos idiomas','Two languages'])
  if(mastery().retained)b.push(['De memoria','From memory'])
  if(player.wins.slice(0,seasonSize).every(Boolean))b.push(['Fin de temporada','Season complete'])
  return b
}
function hud(){
  const rank=mastery().rank
  document.documentElement.lang=player.ui?'en':'es'
  header.innerHTML=btn('home','<svg class="logo" viewBox="0 0 36 32" aria-hidden="true"><path d="M0 2h35l-6 8H6zm9 12h17l-6 8h-5zm8 11h8l-4 6z"/></svg>FLUENT<em>XP</em>','brand',tr('Inicio','Home'))+
  '<nav aria-label="'+tr('Controles del juego','Game controls')+'">'+btn('stats',icon('shield')+'<span>'+bi(ranks[rank])+'</span><b>'+player.xp+' XP</b>','rank',tr('Mi progreso','My progress'))+
  theme.button()+btn('lang',icon('globe')+(player.ui?'EN':'ES'),'locale',tr('Cambiar interfaz a inglés','Switch interface to Spanish'))+
  tool('settings','gear',tr('Ajustes','Settings'))+'</nav>'
}
let noticeTimer=0
function toast(message:string){
  clearTimeout(noticeTimer)
  $('notice').textContent=message
  noticeTimer=window.setTimeout(()=>$('notice').textContent='',3100)
}
let artIndex=-1,frameID=0
function effects(){
  cancelAnimationFrame(frameID)
  const c=$('weather') as HTMLCanvasElement,ctx=c.getContext('2d')
  const auto=player.quality===0
  const low=player.quality===1 || (auto && (navigator.hardwareConcurrency<=4 || !!(navigator as any).connection?.saveData))
  document.body.classList.toggle('low',low)
  face?.layout()
  if(!ctx)return
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  ctx.clearRect(0,0,c.width,c.height)
  if(low||document.hidden||motion.matches||(auto && innerWidth<550)) return
  c.width=Math.min(1100,innerWidth)
  c.height=Math.min(1100,Math.ceil(c.width*innerHeight/innerWidth))
  const rain=artIndex===2
  const motes=Array.from({length:rain?68:24},()=>[Math.random(),Math.random(),Math.random()])
  let last=0
  const draw=(t:number)=>{
    frameID=requestAnimationFrame(draw)
    if(t-last<48)return
    last=t
    ctx.clearRect(0,0,c.width,c.height)
    ctx.fillStyle=rain?'#c0ceff':'#ffdf9d'
    for (const [x,y,z] of motes) {
      ctx.globalAlpha=(.16+.24*z)*(.72+.28*Math.sin(t*.001+x*50))
      const u=(x+Math.sin(y*54+t*.0004)*.014)*c.width
      const v=((y+t*(rain?.00043:-.000026)*(z+.4))%1+1)%1*c.height
      ctx.fillRect(u,v,1+z,rain?9+z*13:1+z)
    }
  }
  frameID=requestAnimationFrame(draw)
}
function backdrop(n:number){
  if(n===artIndex)return face?.layout()
  artIndex=n
  document.body.dataset.art=String(n)
  const image=$('art') as HTMLImageElement
  image.src=artFiles[n]
  const portrait=$('portrait')
  portrait.classList.remove('reveal')
  void portrait.offsetWidth
  portrait.classList.add('reveal')
  effects()
}
function page(html:string,cls:string,n:number){
  audio.stop()
  document.body.classList.remove('talk')
  document.body.dataset.mode=cls
  backdrop(n)
  root.innerHTML=html
  hud()
  theme.sync()
  root.focus({preventScroll:true})
  window.scrollTo(0,0)
}
