declare const themeSource:string

// El menú posee una sola pista. Las llamadas y las prácticas nunca la inician.
function createTheme(){
  let track:HTMLAudioElement|undefined
  let frame=0, sequence=0
  let pending=false, away=false, testing=false
  const menu=()=>screen==='home' || (screen==='story' && !answering)
  const allowed=()=>menu() && !away && !document.hidden && !testing &&
    popup!=='book' && player.menuMusic && player.ambientLevel>0
  const playing=()=>!!track && !track.paused && allowed()

  function paint(){
    const button=$('music')
    if(!button)return
    const on=playing()
    const label=on?tr('Pausar música','Pause music'):tr('Reproducir música','Play music')
    button.setAttribute('aria-label',label)
    button.setAttribute('title',label+' · Marea de las cinco')
    button.setAttribute('aria-pressed',String(on))
    button.innerHTML=icon(on?'sound':'muted')
  }

  function fade(to:number,ms:number){
    if(!track)return
    cancelAnimationFrame(frame)
    const clip=track
    const initial=clip.volume
    const since=performance.now()
    function step(now:number){
      const progress=ms?Math.min(1,Math.max(0,(now-since)/ms)):1
      try{clip.volume=initial+(to-initial)*progress}catch{}
      if(progress<1)frame=requestAnimationFrame(step)
      else if(to===0)clip.pause()
    }
    step(since)
  }

  function sync(){
    if(typeof Audio==='undefined')return
    if(!allowed()){
      sequence++
      if(track && !track.paused)fade(0,away || document.hidden || pending ? 0 : 140)
      pending=false
      paint()
      return
    }
    if(!track){
      track=new Audio(themeSource)
      track.loop=true
      track.volume=0
    }
    const level=player.ambientLevel*.006
    if(!track.paused && !pending){
      fade(level,120)
      paint()
      return
    }
    if(pending)return
    pending=true
    const id=++sequence
    // Si el navegador bloquea el inicio, se reintenta desde un gesto del usuario.
    track.play().then(()=>{
      if(id!==sequence)return
      pending=false
      fade(player.ambientLevel*.006,530)
      paint()
    }).catch(()=>{
      if(id!==sequence)return
      pending=false
      paint()
    })
  }
  function gesture(){
    if(allowed() && (!track || track.paused))sync()
  }
  function toggle(){
    player.menuMusic=!(playing() || pending)
    if(player.menuMusic && !player.ambientLevel)player.ambientLevel=52
    save()
    sync()
  }
  function sample(active:boolean){
    testing=active
    sync()
  }
  function button(){
    return menu()?'<button id="music" class="tool" data-do="music" aria-label="'+tr('Música','Music')+'">'+icon('muted')+'</button>':''
  }
  document.addEventListener('visibilitychange',sync)
  window.addEventListener('pagehide',()=>{away=true;sync()})
  window.addEventListener('pageshow',()=>{away=false;sync()})
  return {button,gesture,toggle,sync,sample}
}
const theme=createTheme()
