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
}
interface SpeechProvider {
  speak(request: SpeechRequest, report: (status: SpeechState) => void): void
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
  const engine = window.speechSynthesis
  let active: SpeechSynthesisUtterance | null = null
  let timer: ReturnType<typeof setTimeout>
  let revision = 0

  function stop() {
    revision++
    clearTimeout(timer)
    if (!active) return
    active.onstart = active.onend = active.onerror = null
    active = null
    try { engine.cancel() } catch {}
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
    const voices = engine.getVoices().filter(v =>
      v.localService === true && v.lang.split(/[-_]/)[0].toLowerCase() === lang
    ).sort((a,b) => score(b)-score(a))
    const top = voices.filter(v => score(v) === score(voices[0]))
    return top[art % top.length]
  }

  function speak(req: SpeechRequest, report: (status: SpeechState) => void) {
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
      if (id !== revision) return
      if (!engine || document.hidden || !req.text.trim()) return end('unavailable')
      try {
        const voice = selectVoice(req.lang, req.art)
        // Algunos navegadores entregan una lista vacía durante el arranque.
        if (!voice) {
          if (++attempts > 8) return end('unavailable')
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
          if (id !== revision) return
          started = true
          clearTimeout(timer)
          timer = setTimeout(() => end('unavailable'), 6500 + req.text.length * 195)
          report('playing')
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

function createGameAudio(voice: SpeechProvider) {
  let ctx: AudioContext | undefined
  let effects: GainNode
  let space: GainNode
  let sceneId = -1
  let playingScene = -1
  let fxOn = true
  let ambienceOn = false
  let levels = [0.72, 0.52, 1]
  let interrupted: (() => void) | null = null
  let fadeOut = () => {}
  const clamp = (v: number) => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0

  function mix() {
    if (!ctx) return
    const now = ctx.currentTime
    effects.gain.setTargetAtTime(fxOn && !document.hidden ? levels[0] : 0, now, 0.012)
    space.gain.setTargetAtTime(document.hidden ? 0 : levels[1] * (interrupted ? 0.18 : 1), now, 0.08)
  }

  function atmosphere() {
    if (!ctx) return
    const next = !document.hidden && ambienceOn ? sceneId : -1
    if (playingScene === next) return
    fadeOut()
    fadeOut = () => {}
    playingScene = next
    if (next === -1) return
    const engine = ctx
    const now = engine.currentTime
    // Acordes lentos con una ligera variación de amplitud, sin bucle de renderizado.
    const chord = [
      [146.83,220,369.99], [196,293.66,493.88], [123.47,185,293.66],
      [174.61,261.63,392], [164.81,246.94,415.3]
    ][next]
    const layer = engine.createGain()
    layer.gain.setValueAtTime(0, now)
    layer.gain.setTargetAtTime(1, now, 0.7)
    layer.connect(space)
    const nodes: OscillatorNode[] = []
    chord.forEach((hz,i) => {
      const tone = engine.createOscillator()
      const depth = engine.createGain()
      tone.frequency.value = hz
      depth.gain.value = [0.024,0.013,0.006][i]
      tone.connect(depth).connect(layer)
      if (i === 1) {
        const swell = engine.createOscillator()
        const range = engine.createGain()
        swell.frequency.value = 0.063 + next * 0.014
        range.gain.value = 0.008
        swell.connect(range).connect(depth.gain)
        swell.start()
        nodes.push(swell)
      }
      tone.start()
      nodes.push(tone)
    })
    fadeOut = () => {
      const t = engine.currentTime
      layer.gain.setTargetAtTime(0, t, 0.065)
      nodes.forEach(node => node.stop(t + 0.4))
    }
  }

  function unlock() {
    if (document.hidden || (!fxOn && !ambienceOn)) return
    try {
      if (!ctx) {
        const engine = new AudioContext()
        effects = engine.createGain()
        space = engine.createGain()
        effects.connect(engine.destination)
        space.connect(engine.destination)
        ctx = engine
        mix()
        atmosphere()
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch {}
  }
  const motifs: Record<SoundCue,number[]> = {
    tap:[740], token:[554,831], call:[440,659,554], good:[523,659,784],
    bad:[330,294], win:[392,523,659,784,1046], rank:[440,554,659,880,1109,1318]
  }
  let lastCue = -1
  function fx(event: SoundCue) {
    if (!fxOn || document.hidden) return
    unlock()
    if (!ctx) return
    const engine = ctx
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
    mix()
  }
  function speak(text: string, lang: SpokenLanguage, art: number, slow: boolean, onState: (s: SpeechState) => void) {
    stop()
    interrupted = () => { stop(); onState('unavailable') }
    mix()
    voice.speak({ text, lang, art, slow, volume: levels[2] }, status => {
      if (status === 'ended' || status === 'unavailable') {
        interrupted = null
        mix()
      }
      onState(status)
    })
  }
  function set(fx: boolean, ambience: boolean) {
    fxOn = fx
    ambienceOn = ambience
    mix()
    atmosphere()
  }
  function scene(art: number) {
    sceneId = Number.isInteger(art) && art >= 0 && art < 5 ? art : -1
    atmosphere()
  }
  function volume(fx: number, ambience: number, speech: number) {
    levels = [fx,ambience,speech].map(clamp)
    mix()
  }
  document.addEventListener?.('visibilitychange', () => {
    if (document.hidden) interrupted?.()
    mix()
    atmosphere()
  })
  window.addEventListener('pagehide', () => { stop(); scene(-1) })
  return { set, scene, volume, fx, speak, stop, unlock }
}

const audio = createGameAudio(deviceSpeech())
