// Duración relativa, apertura, redondeo, cierre y contacto labiodental.
const mouthPoses = {
  rest: [1,0,0,0,0],
  lips: [85,0,0,1,0],
  teeth: [85,.12,0,0,1],
  consonant: [58,.19,.04,0,0],
  wide: [130,.92,.04,0,0],
  smile: [115,.45,0,0,0],
  openO: [145,.78,.74,0,0],
  narrowO: [130,.42,1,0,0],
  glide: [75,.24,.87,0,0]
}
type MouthPose = keyof typeof mouthPoses

// Sonidos que se alejan de la grafía, incluidos los diptongos de la llamada.
const spokenForms: Record<string,string> = {
  i:'ai', why:'wai', one:'wan', twice:'twais', booked:'bukt', pay:'pei',
  my:'mai', you:'yoo', your:'yor', two:'too', time:'taim', fine:'fain',
  have:'hav', phone:'fon', key:'kee', would:'wud', could:'kud'
}

function articulation(text: string, slow: boolean) {
  const marks = new Map<number,number>()
  const keys: {time:number, pose:MouthPose}[] = [{time:0,pose:'rest'}]
  let time = 0
  function add(pose:MouthPose, duration:number) {
    keys.push({time:time+duration*.48,pose})
    time += duration
  }
  for (const part of text.toLowerCase().matchAll(/[a-zé’']+|[.,?!:;]/g)) {
    marks.set(part.index,time)
    const word = part[0]
    if (!/[a-zé]/.test(word)) {
      keys.push({time:time+35,pose:'rest'})
      time += /[,;:]/.test(word) ? 145 : 260
      keys.push({time,pose:'rest'})
      continue
    }
    const sounds = Object.hasOwn(spokenForms,word) ? spokenForms[word] : word
    const poses:MouthPose[] = []
    for (const [sound] of sounds.matchAll(/oo|oe|ee|ie|ij|ph|[a-zé]/g)) {
      let pose:MouthPose = 'consonant'
      if (/^[bmp]$/.test(sound)) pose = 'lips'
      else if (/^(f|v|ph)$/.test(sound)) pose = 'teeth'
      else if (sound==='w') pose = 'glide'
      else if (sound==='o') pose = 'openO'
      else if (/^(oo|oe|u)$/.test(sound)) pose = 'narrowO'
      else if (sound==='a') pose = 'wide'
      else if (/^[ieéy]/.test(sound)) pose = 'smile'
      if (pose!==poses.at(-1)) poses.push(pose)
    }
    const weight = poses.reduce((sum,p)=>sum+mouthPoses[p][0],0)
    const duration = Math.min(150+word.length*48,weight*1.55)
    for (const pose of poses) add(pose,duration*mouthPoses[pose][0]/weight)
  }
  keys.push({time:time+65,pose:'rest'})
  // Interpolar también entre palabras. Las marcas reales pueden adelantar o atrasar el reloj.
  let cursor = 0
  function sample(t:number) {
    while (cursor<keys.length-2 && keys[cursor+1].time<t) cursor++
    while (cursor>0 && keys[cursor].time>t) cursor--
    const a = keys[cursor], b = keys[cursor+1]
    const x = Math.min(1,Math.max(0,(t-a.time)/(b.time-a.time)))
    const blend = x*x*(3-2*x)
    const from = mouthPoses[a.pose], to = mouthPoses[b.pose]
    const mix = (i:number)=>from[i]+(to[i]-from[i])*blend
    return {jaw:mix(1),round:mix(2),seal:mix(3),bite:mix(4)}
  }
  return {marks,rate:slow ? .75 : 1,duration:time+65,sample}
}
