function animatePortrait() {
  const canvas = $('face') as HTMLCanvasElement
  const c = canvas.getContext('2d')
  if (!c) return
  const image = $('art') as HTMLImageElement
  const rig = characterRig(image)
  let look = 0, down = 0, beatAt = 0, glanceAt = Infinity
  let timer: ReturnType<typeof setTimeout>
  let frame = 0, last = 0, blinkAt = 0, start = 0
  let jaw = 0, round = 0, seal = 0, bite = 0, emphasis = 0
  let lastBlink = -Infinity, accentAt = -Infinity, pauseAt = Infinity, correction = 0
  let reaction = 0, reactionAt = -Infinity
  let line: ReturnType<typeof articulation> | undefined
  let enabled = false
  c.setTransform(2,0,0,2,-150,-170)

  function wake() {
    clearTimeout(timer)
    if (enabled && !frame) frame = requestAnimationFrame(tick)
  }
  function tick(now: number) {
    frame = 0
    const dt = now-last
    if (dt<(player.quality===0 && navigator.hardwareConcurrency<=4 ? 30 : 14)) return wake()
    last = now
    const elapsed = now-blinkAt
    let blink = 0
    if (elapsed>=0 && elapsed<228) {
      const phase = Math.min(1,elapsed/82,(228-elapsed)/122)
      blink = phase*phase*(3-2*phase)
    } else if (elapsed>=228) {
      lastBlink = now
      blinkAt = now+2600+Math.random()*4100
    }
    // Corregir la estimación gradualmente, sin saltar a otra boca a mitad de gesto.
    const shift = Math.sign(correction)*Math.min(Math.abs(correction),dt*.4)
    start += shift
    correction -= shift
    const t = line ? (now-start)*line.rate : Infinity
    const pose = line?.sample(t)
    if (line && t>line.duration) line = undefined
    const ease = 1-Math.exp(-dt/23)
    const approach = (value:number, target=0) => {
      const next = value+(target-value)*ease
      return next<.01 ? 0 : next
    }
    seal = approach(seal,pose?.seal)
    jaw = approach(jaw,pose?.jaw)*(1-seal)
    round = approach(round,pose?.round)
    bite = approach(bite,pose?.bite)
    // La mirada reacciona al sentido de la frase, independientemente de los labios.
    if (t>=pauseAt && pauseAt!==Infinity) {
      if (now-lastBlink>1800 && blinkAt-now>800) blinkAt = now+30
      pauseAt = Infinity
    }
    const elapsedReply = now-reactionAt
    const response = elapsedReply<720 ? Math.sin(Math.PI*elapsedReply/720)**2 : 0
    const distance = Math.abs(t-accentAt)
    emphasis = approach(emphasis,distance<400 ? .5+.5*Math.cos(Math.PI*distance/400) : reaction<0 ? response : 0)
    // Los ojos llegan antes que la cabeza. Una pausa devuelve la atención al interlocutor.
    const glance = t>=glanceAt && t<glanceAt+600
    const gazeEase = 1-Math.exp(-dt/46)
    look += ((glance ? .86 : emphasis*.53)-look)*gazeEase
    down += ((glance ? .65 : -emphasis*.28)-down)*gazeEase
    if (Math.abs(look)<.01) look = 0
    if (Math.abs(down)<.01) down = 0
    const beat = reaction>0 ? response : Math.max(0,1-Math.abs(t-beatAt)/310)
    const moving = rig.move(now,jaw,emphasis,look,beat*beat*(3-2*beat))
    drawExpression(c!,artIndex,blink,jaw,round,emphasis,seal,bite,look,down)
    if (elapsedReply<720 || blinkAt<=now || jaw || seal || bite || round || emphasis || look || down || moving || line) wake()
    else timer = setTimeout(wake,blinkAt-now)
  }

  function layout() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    frame = 0
    c!.clearRect(75,85,220,230)
    enabled = !document.hidden && player.quality!==1 &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!enabled) {
      rig.layout(false)
      stop()
      return
    }
    // Reproducir el encuadre object-fit: cover, también al girar el teléfono.
    const w = image.clientWidth, h = image.clientHeight
    const scale = Math.max(w/1672,h/941)
    const [x,y] = getComputedStyle(image).objectPosition.split(' ').map(parseFloat)
    const left = (w-1672*scale)*x/100 + 672*scale
    const top = (h-941*scale)*y/100
    rig.layout(true,left,top,scale)
    blinkAt = performance.now()+950+Math.random()*1900
    wake()
  }
  function say(text:string, slow=false, duration=0) {
    if (!enabled) return
    line = articulation(text,slow)
    if(duration>0)line.rate *= line.duration/duration
    start = performance.now()
    correction = 0
    const question = text.trim().endsWith('?')
    accentAt = question ? Math.max(160,line.duration-490) : -Infinity
    // Acompaña los datos clave con la mirada, sin añadir ciclos de animación.
    const cue = text.search(/\b(?:server|logs|report|receipt|reservation|reservering|ferry|checkout|twice|ten|two|links)\b/i)
    const cueTime = line.marks.get(cue)
    const pause = text.search(/[.?!,]\s/)
    pauseAt = line.marks.get(pause) ?? Infinity
    beatAt = Math.min(490,line.duration*.33)
    glanceAt = line.duration<1000 ? Infinity : Math.max(100,Math.min(pauseAt-385,line.duration*.32))
    if(cueTime!==undefined){
      glanceAt=Math.max(0,cueTime-260)
      beatAt=cueTime+85
      if(!question)accentAt=cueTime
    }
    wake()
  }
  function boundary(index:number) {
    const mark = line?.marks.get(index)
    if (!line || mark===undefined) return
    correction = performance.now()-mark/line.rate-start
    if (Math.abs(correction)>170) {
      start += correction
      correction = 0
    }
  }
  function react(accepted:boolean) {
    if (!enabled) return
    reaction = accepted ? 1 : -1
    reactionAt = performance.now()
    if (accepted && reactionAt-lastBlink>1800) blinkAt = reactionAt+165
    wake()
  }
  function stop() {
    reactionAt = -Infinity
    reaction = 0
    line = undefined
    jaw = round = seal = bite = emphasis = correction = 0
    pauseAt = Infinity
    look = down = 0
    if (rig.move(performance.now(),0,0,0,0)) wake()
    c!.clearRect(75,85,220,230)
  }
  return {layout,say,boundary,stop,react}
}
const face = animatePortrait()
const audio = createGameAudio(withClips(deviceSpeech(),clips), id =>
  id===undefined || (!modal.open && id===artIndex) ? face : undefined
)
