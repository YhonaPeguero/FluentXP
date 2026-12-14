const autoVoice = () => player.voice && player.voiceLevel>0

function applyAudio(){
  audio.volume(player.fxLevel/100,player.voiceLevel/100)
  audio.set(player.fx && player.fxLevel>0)
  theme.sync()
}

function audioSettings(){
  const option = (key:'voice'|'fx'|'menuMusic',label:string) =>
    '<label class="setting">'+label+'<input type="checkbox" data-pref="'+key+'" '+(player[key]?'checked':'')+'></label>'
  const level = (key:'voiceLevel'|'fxLevel'|'ambientLevel',label:string) =>
    `<label class="volume">${label}<input type="range" min="0" max="100" step="1" value="${player[key]}" data-level="${key}" aria-label="${label}"><output id="${key}">${player[key]}%</output></label>`
  return '<details class="mixer"><summary>'+icon('sound')+tr('Sonido y voces','Sound & voices')+'</summary>'+
    option('voice',tr('Voz automática','Auto-play dialogue'))+
    level('voiceLevel',tr('Voz','Voice'))+
    '<div class="row">'+btn('sample:en',icon('play')+'English','soft',tr('Probar voz en inglés','Test English voice'))+
    btn('sample:nl',icon('play')+'Nederlands','soft',tr('Probar voz en neerlandés','Test Dutch voice'))+'</div>'+
    '<p id="voiceStatus" class="note" role="status">'+tr('Si falta una voz local, el inglés tiene audio de respaldo.','English includes backup audio if a local voice is missing.')+'</p>'+
    option('fx',tr('Efectos de sonido','Sound effects'))+level('fxLevel',tr('Efectos','Effects'))+
    option('menuMusic',tr('Música del menú','Menu music'))+level('ambientLevel',tr('Música','Music'))+'</details>'
}

function sampleVoice(lang:SpokenLanguage){
  const message=$('voiceStatus')
  if(!message)return
  if(!player.voiceLevel){
    message.textContent=tr('Sube el volumen de voz para escuchar la prueba.','Raise the voice volume to hear the sample.')
    return
  }
  const text=lang==='nl'?'Goedemorgen. Waarmee kan ik u helpen?':'Hi, can you hear me? Let’s get started.'
  theme.sample(true)
  audio.speak(text,lang,lang==='nl'?4:0,false,(state,duration)=>{
    if(state==='ended'||state==='unavailable')theme.sample(false)
    if(state==='loading')message.textContent=tr('Buscando una voz local…','Looking for a local voice…')
    else if(state==='unavailable')message.textContent=tr(
      'No se pudo reproducir la voz. Instala una voz en '+(lang==='nl'?'neerlandés':'inglés')+' en tu dispositivo o usa los subtítulos.',
      'Unable to play audio. Install a '+(lang==='nl'?'Dutch':'local English')+' voice on your device or use captions.')
    else if(state==='playing')message.textContent=(duration?tr('Audio incluido','Included audio'):tr('Voz del dispositivo','Device voice'))+' · '+text
  })
}

function adjustLevel(elem:HTMLInputElement,commit:boolean){
  const key=elem.dataset.level
  if(key!=='voiceLevel' && key!=='fxLevel' && key!=='ambientLevel')return
  player[key]=clip(Math.round(elem.valueAsNumber),0,100)
  $(key).textContent=player[key]+'%'
  applyAudio()
  audio.unlock()
  if(!commit)return
  if(key==='fxLevel')audio.fx('token')
  if(key==='voiceLevel'){
    audio.stop()
    theme.sample(false)
    $('voiceStatus').textContent=player.voiceLevel?tr('Pulsa un idioma para probarlo.','Choose a language to test it.'):tr('Voz silenciada.','Voice muted.')
    if(screen==='play' && !player.voiceLevel){
      mutedVoice=subtitles=true
      if(step.kind==='listen')run.assisted=true
      updateLine()
    }
  }
  save()
}
