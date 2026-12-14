// Coordenadas de la ilustración original desde (1020, 160).
type Eye = [number, number, number, number, number, number]
type Portrait = {
  eyes: Eye[]
  lips: [number, number, number, number, number, number]
  palette: string[]
}
const portraits: Portrait[] = [
  {
    eyes: [[99,181,112,159,131,171],[183,155,202,121,236,141]],
    lips: [126,274,151,257,198,260],
    palette: ['#512116','#ab5030','#702921']
  },
  {
    eyes: [[155,184,157,170,168,175],[214,157,227,137,248,146]],
    lips: [174,245,197,230,241,225],
    palette: ['#481e0c','#b86232','#883d29']
  },
  {
    eyes: [[149,195,153,174,171,181],[213,166,226,138,260,153]],
    lips: [171,269,189,252,230,257],
    palette: ['#562219','#bd6744','#8c3027']
  },
  {
    eyes: [[159,185,165,160,188,169],[229,153,240,126,276,136]],
    lips: [195,258,218,236,253,241],
    palette: ['#682a14','#db7642','#892e23']
  },
  {
    eyes: [[140,179,146,159,162,164],[206,151,219,123,250,134]],
    lips: [173,250,202,233,247,224],
    palette: ['#773316','#e59362','#914630']
  }
]

function drawExpression(c: CanvasRenderingContext2D, id: number, blink: number, jaw: number, round: number, emphasis = 0, seal = 0, bite = 0, look = 0, down = 0) {
  c.clearRect(75,85,220,230)
  drawGaze(c,id,look,down)
  const {eyes,lips,palette} = portraits[id]
  // Al enfatizar una palabra se tensa la parte interior de las cejas.
  if (emphasis>0) {
    const [x,y] = [[154,123],[189,138],[190,143],[199,133],[174,132]][id]
    c.save()
    c.globalAlpha = emphasis*.55
    c.strokeStyle = '#39150d'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(x-8,y-12)
    c.quadraticCurveTo(x-7,y-3,x+2,y+2)
    c.stroke()
    c.restore()
  }
  blink = Math.max(blink,emphasis*.19)
  if (blink > 0) for (const [x,y,u,v,r,s] of eyes) {
    c.save()
    c.globalAlpha = Math.min(1,blink*4)
    const lid = c.createLinearGradient(x,y,u,v)
    lid.addColorStop(0,palette[1])
    lid.addColorStop(.42,palette[1])
    lid.addColorStop(.85,palette[0])
    lid.addColorStop(1,'#281212')
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(u,v-3-16*blink,r,s)
    c.quadraticCurveTo(u,v+blink*(y+s-2*v-2),x,y)
    c.fillStyle = lid
    c.fill()
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(u,v+blink*(y+s-2*v-2),r,s)
    c.strokeStyle = '#1c0b09'
    c.lineWidth = id===0 || id===2 ? 3.4 : 2.2
    c.stroke()
    if (blink>.55) {
      c.globalAlpha = blink-.55
      c.lineWidth = 1.3
      c.beginPath()
      c.moveTo(x+3,y-5)
      c.quadraticCurveTo(u,(v+y)*.5-4,r-3,s-3)
      c.stroke()
    }
    c.restore()
  }
  const strength = Math.min(1,Math.max(jaw*4,round*2,seal*2,bite*2))
  if (!strength) return
  const [x,y,u,v,r,s] = lips
  c.save()
  c.translate(x,y)
  const angle = Math.atan2(s-y,r-x)
  c.rotate(angle)
  const w = Math.hypot(r-x,s-y)
  const arch = (v-y)*Math.cos(angle)-(u-x)*Math.sin(angle)
  const mid = w*(.44-.065*round)
  const gap = jaw*(id===0 || id===3 ? 18 : 15)+bite*2
  const top = arch-gap*.25
  const left = w*.21*round, right = w*(1-.39*round)
  // El dibujo base de Alex muestra los dientes. Cubrirlos antes de articular B, M o P.
  if (id===3 || seal>.01 || round>.01) {
    c.globalAlpha = id===3 ? strength : Math.max(seal,round)
    const lip = c.createLinearGradient(0,-13,0,7)
    lip.addColorStop(0,palette[2])
    lip.addColorStop(.42,'#461414')
    lip.addColorStop(.65,palette[2])
    lip.addColorStop(1,palette[2])
    c.fillStyle = lip
    c.beginPath()
    c.moveTo(0,0)
    c.bezierCurveTo(.21*w,-16,.62*w,-13,w,0)
    c.quadraticCurveTo(mid,8-seal*4,0,0)
    c.fill()
    c.beginPath()
    c.moveTo(0,0)
    c.quadraticCurveTo(mid,arch+seal*4,w,0)
    c.quadraticCurveTo(mid,arch+seal*4+3,0,0)
    c.fillStyle = '#290b0c'
    c.fill()
  }
  // Las comisuras permanecen fijas cuando se redondea el centro de los labios.
  c.globalAlpha = strength
  c.beginPath()
  c.moveTo(left,0)
  c.quadraticCurveTo(mid,top+gap*2+14,right,0)
  c.quadraticCurveTo(mid,top+gap,left,0)
  const lower = c.createLinearGradient(left,0,right,0)
  lower.addColorStop(0,'#42111100')
  lower.addColorStop(.4,palette[2])
  lower.addColorStop(1,'#42111100')
  c.fillStyle = lower
  c.fill()
  c.beginPath()
  c.moveTo(left,0)
  c.quadraticCurveTo(mid,top,right,0)
  c.quadraticCurveTo(mid,top+gap*2,left,0)
  const shadow = c.createLinearGradient(0,-6,0,12)
  shadow.addColorStop(0,'#160609')
  shadow.addColorStop(.65,'#350d11')
  shadow.addColorStop(1,palette[2])
  c.fillStyle = shadow
  c.fill()
  c.clip()
  const teeth = c.createLinearGradient(w*.18,0,w*.71,0)
  teeth.addColorStop(0,'#603323')
  teeth.addColorStop(.42,'#ffdbaf')
  teeth.addColorStop(1,'#542723')
  c.fillStyle = teeth
  c.globalAlpha = strength*(.83-.65*round)
  c.beginPath()
  c.moveTo(w*.19,-14)
  c.lineTo(w*.2,top*.34+gap*.17+bite*2)
  c.quadraticCurveTo(mid,top*.62+gap*.39+bite*4,w*.69,top*.36+gap*.14)
  c.lineTo(w*.7,-14)
  c.fill()
  c.restore()
}
