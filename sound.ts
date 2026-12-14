// Proveedores de una sola reproducción activa. Cambiar de proveedor exige una nueva política de privacidad.
type SpeechState = 'loading' | 'playing' | 'ended' | 'unavailable'
type SpokenLanguage = 'en' | 'nl'
type SoundCue = 'tap' | 'call' | 'good' | 'bad' | 'win' | 'rank' | 'token'
type SpeechRequest = {
  text: string
  lang: SpokenLanguage
  art: number
  slow: boolean
  volume: number
  backup?: boolean
  boundary?: (index: number) => void
}
interface SpeechProvider {
  speak(request: SpeechRequest, report: (status: SpeechState, duration?:number) => void): void
  stop(): void
}
interface RecognitionProvider {
  transcribe(clip: Blob, language: SpokenLanguage, signal: AbortSignal): Promise<{
    text: string
    confidence: number | null
  }>
}
interface ConversationProvider {
  respond(turn: { missionId: string; stepId: string; text: string }, signal: AbortSignal): Promise<{
    reply: string
    suggestion?: string
  }>
}

function deviceSpeech(): SpeechProvider {
  let engine: SpeechSynthesis | undefined
  try { engine = window.speechSynthesis } catch {}
  let active: SpeechSynthesisUtterance | null = null
  let timer: ReturnType<typeof setTimeout>
  let revision = 0
  let onVoices: (() => void) | null = null

  function clearPending() {
    clearTimeout(timer)
    if (onVoices) engine?.removeEventListener?.('voiceschanged',onVoices)
    onVoices = null
  }

  function stop() {
    revision++
    clearPending()
    if (!active) return
    active.onboundary = active.onstart = active.onend = active.onerror = null
    active = null
    try { engine?.cancel() } catch {}
  }

  function selectVoice(lang: SpokenLanguage, art: number) {
    const preferred = [
      /samantha|zira|aria|jenny/i,
      /daniel|david|alex|guy/i,
      /susan|hazel|karen|serena|ava/i,
      /mark|tom|fred|ryan|oliver/i,
      /frank|bart|diederik|ruben/i
    ][art]
    const region = lang === 'nl' ? 'nl-NL' : art === 2 ? 'en-GB' : 'en-US'
    const score = (v: SpeechSynthesisVoice) =>
      (preferred && preferred.test(v.name) ? 8 : 0) +
      (/natural|enhanced|premium|neural/i.test(v.name) ? 5 : 0) +
      (v.lang.replace('_','-') === region ? 2 : 0) -
      (/compact|espeak|legacy/i.test(v.name) ? 3 : 0)
    const voices = engine!.getVoices().filter(v =>
      v.localService === true && v.lang.split(/[-_]/)[0].toLowerCase() === lang
    ).sort((a,b) => score(b)-score(a))
    if (!voices.length) return
    const top = voices.filter(v => score(v) === score(voices[0]))
    return top[art % top.length]
  }

  function speak(req: SpeechRequest, report: (status: SpeechState, duration?:number) => void) {
    stop()
    const id = revision
    let attempts = 0
    function end(result: 'ended' | 'unavailable') {
      if (id !== revision) return
      if (result === 'ended') active = null
      stop()
      report(result)
    }
    function start() {
      if (id !== revision || active) return
      clearPending()
      if (!engine || document.hidden || !req.text.trim()) return end('unavailable')
      try {
        const voice = selectVoice(req.lang, req.art)
        // Algunos navegadores entregan una lista vacía durante el arranque.
        if (!voice) {
          if (++attempts > (req.backup?1:8)) return end('unavailable')
          onVoices = start
          engine.addEventListener?.('voiceschanged',start)
          timer = setTimeout(start, 200)
          return
        }
        const line = new SpeechSynthesisUtterance(req.text)
        active = line
        line.voice = voice
        line.lang = voice.lang
        line.rate = req.slow ? 0.75 : 1
        line.volume = req.volume
        let started = false
        line.onstart = () => {
          if (id !== revision || started) return
          started = true
          clearTimeout(timer)
          timer = setTimeout(() => end('unavailable'), 6500 + req.text.length * 195)
          report('playing')
        }
        line.onboundary = event => {
          if (started && id===revision && event.name!=='sentence') req.boundary?.(event.charIndex)
        }
        line.onend = () => end(started ? 'ended' : 'unavailable')
        line.onerror = () => end('unavailable')
        timer = setTimeout(() => end('unavailable'), 3200)
        engine.speak(line)
      } catch { end('unavailable') }
    }
    report('loading')
    start()
  }
  try { engine?.getVoices() } catch {}
  return { speak, stop }
}

declare const clips:Record<string,string>

// Las pistas se decodifican únicamente si la voz instalada falla antes de empezar.
function withClips(device:SpeechProvider,bank:Record<string,string>):SpeechProvider {
  let track:HTMLAudioElement|undefined
  let timeout:ReturnType<typeof setTimeout>
  let revision=0
  function stop(){
    revision++
    clearTimeout(timeout)
    device.stop()
    if(!track)return
    track.onplaying=track.onended=track.onerror=null
    track.pause()
    track.removeAttribute('src')
    track=undefined
  }
  function speak(req:SpeechRequest,report:(status:SpeechState,duration?:number)=>void){
    stop()
    const id=revision
    const bytes=req.lang==='en' && Object.hasOwn(bank,req.text)?bank[req.text]:''
    let started=false
    function finish(state:'ended'|'unavailable'){
      if(id!==revision)return
      stop()
      report(state)
    }
    device.speak({...req,backup:!!bytes},status=>{
      if(id!==revision)return
      if(status==='playing')started=true
      if(status!=='unavailable' || started || !bytes || document.hidden)return report(status)
      try{
        const clip=new Audio()
        track=clip
        clip.volume=req.volume
        clip.playbackRate=req.slow?.75:1
        clip.preservesPitch=true
        clip.onplaying=()=>{
          if(id!==revision || started)return
          started=true
          clearTimeout(timeout)
          const duration=Number.isFinite(clip.duration)?clip.duration*1000:0
          timeout=setTimeout(()=>finish('unavailable'),Math.max(20000,duration/clip.playbackRate+4000))
          report('playing',duration)
        }
        clip.onended=()=>finish(started?'ended':'unavailable')
        clip.onerror=()=>finish('unavailable')
        timeout=setTimeout(()=>finish('unavailable'),3500)
        clip.src='data:audio/mpeg;base64,'+bytes
        clip.play().catch(()=>finish('unavailable'))
      }catch{finish('unavailable')}
    })
  }
  return {speak,stop}
}

interface FaceMotion {
  say(text: string, slow: boolean, duration?:number): void
  boundary(index: number): void
  stop(): void
}

function createGameAudio(voice: SpeechProvider, portrait: (id?:number) => FaceMotion | undefined) {
  let ctx: AudioContext | undefined
  let pageAway = false
  const inactive = () => pageAway || document.hidden
  let effects: GainNode
  let fxOn = true
  let levels = [0.72, 1]
  let interrupted: (() => void) | null = null
  const clamp = (v: number) => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0

  // Un fallo de Web Audio no debe bloquear la navegación ni la síntesis de voz.
  function discard() {
    const failed = ctx
    ctx = undefined
    lastCue = -1
    try { failed?.close().catch(() => {}) } catch {}
  }

  function mix() {
    if (!ctx) return
    try {
      const now = ctx.currentTime
      const fxLevel = fxOn && !inactive() ? levels[0] : 0
      // La señal de llamada y la voz pueden arrancar en el mismo fotograma.
      effects.gain.setTargetAtTime(fxLevel * (interrupted ? 0.32 : 1),now,0.012)
    } catch { discard() }
  }

  function unlock() {
    if (inactive() || !fxOn) return
    try {
      if (ctx?.state === 'closed') discard()
      if (!ctx) {
        const engine = new AudioContext()
        ctx = engine
        effects = engine.createGain()
        effects.connect(engine.destination)
        mix()
      }
      if (ctx && ['suspended','interrupted'].includes(ctx.state)) ctx.resume().catch(() => {})
    } catch { discard() }
  }
  const motifs: Record<SoundCue,number[]> = {
    tap:[740], token:[554,831], call:[440,659,554], good:[523,659,784],
    bad:[330,294], win:[392,523,659,784,1046], rank:[440,554,659,880,1109,1318]
  }
  let lastCue = -1
  function fx(event: SoundCue) {
    if (!fxOn || inactive()) return
    unlock()
    if (!ctx) return
    try { playCue(ctx,event) } catch { discard() }
  }
  function playCue(engine: AudioContext, event: SoundCue) {
    const now = engine.currentTime
    const short = event === 'tap' || event === 'token'
    if (short && now-lastCue < 0.045) return
    lastCue = now
    const length = short ? 0.095 : event === 'win' || event === 'rank' ? 0.62 : 0.3
    motifs[event].forEach((hz,i) => {
      const t = now + i * (short ? 0.034 : 0.092)
      const note = engine.createOscillator()
      const envelope = engine.createGain()
      note.type = event === 'bad' ? 'triangle' : 'sine'
      note.frequency.setValueAtTime(hz * 1.012,t)
      note.frequency.exponentialRampToValueAtTime(hz,t+0.03)
      envelope.gain.setValueAtTime(0.0001,t)
      envelope.gain.exponentialRampToValueAtTime(short ? 0.038 : 0.085,t+0.009)
      envelope.gain.exponentialRampToValueAtTime(0.0001,t+length)
      note.connect(envelope).connect(effects)
      note.start(t)
      note.stop(t+length+0.018)
    })
  }

  function stop() {
    interrupted = null
    voice.stop()
    portrait()?.stop()
    mix()
  }
  function speak(text: string, lang: SpokenLanguage, art: number, slow: boolean, onState: (s: SpeechState,duration?:number) => void) {
    stop()
    interrupted = () => { stop(); onState('unavailable') }
    mix()
    const actor = portrait(art)
    let playing = false
    voice.speak({ text, lang, art, slow, volume: levels[1], boundary: actor?.boundary }, (status,duration) => {
      if (status==='playing' || (status==='unavailable' && !playing)) actor?.say(text,slow,duration)
      else if (status!=='loading') actor?.stop()
      if (status==='playing') playing = true
      if (status === 'ended' || status === 'unavailable') {
        interrupted = null
        mix()
      }
      onState(status,duration)
    })
  }
  function set(fx:boolean) {
    fxOn=fx
    mix()
  }
  function volume(fx:number,speech:number){
    levels=[fx,speech].map(clamp)
    mix()
  }
  function visibility() {
    if (inactive()) interrupted?.()
    else if (ctx) unlock()
    mix()
  }
  document.addEventListener?.('visibilitychange',visibility)
  // Mantener el identificador de escena al restaurar desde la caché de navegación.
  window.addEventListener('pagehide', () => {
    pageAway = true
    visibility()
  })
  window.addEventListener('pageshow', () => {
    pageAway = false
    visibility()
  })
  return { set, volume, fx, speak, stop, unlock }
}
