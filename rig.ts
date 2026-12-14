// Cada máscara está en la mitad derecha de la escena, a media resolución.
// Anclajes en la base del cráneo y en la articulación junto al oído.
const skeletons = [
  {
    neck:[329,243], ear:[348,186], period:4520, range:.85,
    head:'M178 -20H520V209L425 240L368 252L349 300L282 282L208 250L170 190Z',
    chest:'M55 396L113 308L172 286L254 268L275 242L361 215L374 255L530 336V441L118 426Z',
    chin:'M224 223L273 214L284 240L332 223L320 256L235 264Z'
  },
  {
    neck:[341,222], ear:[356,169], period:3890, range:.72,
    head:'M240 67L358 74L406 140L378 197L362 242L279 251L252 234L239 197L223 177L231 155Z',
    chest:'M180 302L223 238L271 216L370 181L434 181L508 248L487 334L288 350Z',
    chin:'M257 211L311 197L343 176L341 216L280 248L249 234Z'
  },
  {
    neck:[337,239], ear:[360,181], period:4770, range:1,
    head:'M178 212L225 88L315 61L399 93L443 179L399 239L368 255L351 283L284 263L218 262Z',
    chest:'M136 350L174 281L245 292L287 267L309 228L367 222L396 289L508 324V403L175 423Z',
    chin:'M254 222L288 209L346 187L345 229L265 254Z'
  },
  {
    neck:[344,230], ear:[366,177], period:3340, range:.69,
    head:'M183 144L220 81L308 52L410 105L421 175L392 232L364 260L298 263L269 240L247 189L208 185Z',
    chest:'M216 308L302 274L317 234L383 211L418 242L515 275V411L266 407Z',
    chin:'M267 214L306 202L350 185L360 220L290 252L267 244Z'
  },
  {
    neck:[346,237], ear:[366,163], period:4260, range:.91,
    head:'M204 111L247 69L328 50L413 107L413 206L381 239L357 267L257 252Z',
    chest:'M167 344L196 298L284 265L311 230L382 208L436 247L515 271V408L261 409Z',
    chin:'M250 212L301 190L345 175L358 216L284 258L249 249Z'
  }
]

// El arco visible de la ceja se eleva sin arrastrar el ojo ni el marco de las gafas.
const browMasks = [
  'M245 138Q265 117 301 137L298 143Q274 130 250 148Z',
  'M262 144Q280 127 301 136L304 140L265 152Z',
  'M261 146Q284 127 313 144L309 149Q286 136 267 156Z',
  'M267 143Q293 122 321 137L315 143Q293 132 273 153Z',
  'M255 143Q278 123 307 138L305 142Q281 133 261 151Z'
]

// Preparar las capas una vez por escena. El navegador compone los huesos en 3D.
function characterRig(image: HTMLImageElement) {
  const root = $('rig'), head = $('skull'), neck = $('neck')
  const chest = $('chest') as HTMLCanvasElement
  const hair = $('headLayer') as HTMLCanvasElement
  const chin = $('chin') as HTMLCanvasElement
  const brow = $('brow') as HTMLCanvasElement
  let active = false, loaded = -1, nod = 0, last = 0
  let breathing: Animation[] = []

  function layer(canvas: HTMLCanvasElement, path:string, x:number, y:number, blur:number) {
    const c = canvas.getContext('2d')!
    c.clearRect(0,0,canvas.width,canvas.height)
    c.save()
    // La sombra difuminada crea el borde de unión con el cuello y la ropa.
    c.setTransform(2,0,0,2,-2*x-2048,-2*y)
    c.shadowColor = '#000'
    c.shadowOffsetX = 2048
    c.shadowBlur = blur
    c.fill(new Path2D(path))
    c.restore()
    c.globalCompositeOperation = 'source-in'
    c.drawImage(image,-672-2*x,-2*y)
    c.globalCompositeOperation = 'source-over'
    canvas.style.left = x*2+'px'
    canvas.style.top = y*2+'px'
  }

  function prepare() {
    if (!active || !image.complete || !image.naturalWidth || loaded===artIndex) return
    const model = skeletons[artIndex]
    layer(chest,model.chest,0,150,32)
    layer(hair,model.head,140,0,12)
    layer(chin,model.chin,195,155,7)
    layer(brow,browMasks[artIndex],233,110,4)
    head.style.transformOrigin = model.neck[0]*2+'px '+model.neck[1]*2+'px -110px'
    chin.style.transformOrigin = (model.ear[0]-195)*2+'px '+(model.ear[1]-155)*2+'px -35px'
    loaded = artIndex
    const cycle = {duration:model.period,iterations:Infinity,easing:'linear'}
    const breathe = (el:HTMLElement,lift:number,tilt:number,delay:number) => el.animate([
      {transform:'none',easing:'ease-in-out'},
      {transform:'translate3d(0,'+(-lift)+'px,1px) rotateZ('+tilt+'deg)',offset:.42,easing:'ease-in-out'},
      {transform:'none'}
    ],{...cycle,delay})
    breathing = [breathe(chest,4.6,.22,0),breathe(neck,1.9,-.16,140)]
    root.hidden = false
  }
  image.addEventListener('load',prepare)
  function layout(enabled:boolean, left=0, top=0, scale=1) {
    if (!enabled || loaded!==artIndex) {
      root.hidden = true
      for (const animation of breathing) animation.cancel()
      breathing = []
      loaded = -1
      head.style.transform = chin.style.transform = brow.style.transform = ''
      last = nod = 0
    }
    active = enabled
    if (!enabled) return
    root.style.transform = 'translate('+left+'px,'+top+'px) scale('+scale+')'
    prepare()
  }
  function move(now:number,jaw:number,accent:number,look:number,beat:number) {
    if (!active || loaded!==artIndex) return
    const range = skeletons[loaded].range
    const target = range*(beat*2.1-accent*2.3)
    nod += (target-nod)*(1-Math.exp(-(now-last)/98))
    last = now
    if (Math.abs(nod)<.012 && !target) nod = 0
    head.style.transform = 'perspective(1750px) rotateZ('+(-nod*.65)+'deg) rotateX('+(-nod)+'deg) rotateY('+(look*range*1.55)+'deg)'
    brow.style.transform = 'translateY('+(-accent*(loaded===1 ? 1.5 : 3.2))+'px)'
    chin.style.transform = 'perspective(1200px) rotateZ('+(-jaw*1.35)+'deg) rotateX('+(-jaw*.85)+'deg)'
    return !!nod
  }
  return {layout,move}
}
