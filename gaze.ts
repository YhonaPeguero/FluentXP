// Abertura visible del ojo y centro de rotación del iris en cada retrato.
// El recorte conserva las pestañas, los reflejos de las gafas y la luz del borde.
type Iris = [string, number, number, number]
const gazeProfiles: {eyes:Iris[], iris:string, light:string}[] = [
  {
    eyes: [
      ['M102 179 Q107 159 129 172 Q117 176 104 181Z',108,173,7.4],
      ['M189 153 Q197 130 226 143 Q210 152 189 153Z',198,143,8.6]
    ],
    iris:'#6f3521',light:'#ebccbb'
  },
  {
    eyes: [
      ['M156 181 Q158 172 167 173 Q166 180 160 182Z',163,176,5.3],
      ['M219 154 Q224 140 244 146 Q232 151 219 154Z',227,147,6.1]
    ],
    iris:'#81461b',light:'#d5d9e1'
  },
  {
    eyes: [
      ['M152 192 Q156 176 169 181 Q167 187 152 192Z',158,185,6.1],
      ['M219 163 Q225 143 249 153 Q235 159 219 163Z',228,154,7.5]
    ],
    iris:'#b86928',light:'#f4d5d9'
  },
  {
    eyes: [
      ['M163 182 Q166 162 187 171 Q174 177 163 182Z',169,173,6.8],
      ['M235 149 Q240 129 264 138 Q251 144 235 149Z',243,140,7.2]
    ],
    iris:'#70441d',light:'#ffdfbf'
  },
  {
    eyes: [
      ['M143 177 Q145 164 160 166 Q153 174 143 177Z',149,170,5.6],
      ['M212 145 Q216 129 239 135 Q225 142 212 145Z',221,138,7]
    ],
    iris:'#488eb0',light:'#e8f4ff'
  }
]

function drawGaze(c:CanvasRenderingContext2D,id:number,x:number,y:number) {
  const amount = Math.min(1,Math.hypot(x,y)*2.5)
  if (amount<.02) return
  const profile = gazeProfiles[id]
  for (const [mask,cx,cy,r] of profile.eyes) {
    c.save()
    c.clip(new Path2D(mask))
    c.globalAlpha = amount
    const sclera = c.createRadialGradient(cx+r,cy,0,cx+r,cy,2.1*r)
    sclera.addColorStop(0,profile.light)
    sclera.addColorStop(1,'#442422')
    c.fillStyle = sclera
    c.fillRect(cx-2*r,cy-2*r,6*r,4*r)
    // Perspectiva de tres cuartos. Al mirar a la izquierda queda menos recorrido.
    const dx = r*x*(x<0 ? .34 : .54)
    const dy = r*y*.31-dx*.19
    c.translate(cx+dx,cy+dy)
    const color = c.createRadialGradient(0,r*.46,0,0,0,r)
    color.addColorStop(0,profile.iris)
    color.addColorStop(.68,profile.iris)
    color.addColorStop(.88,'#241612')
    color.addColorStop(1,'#0e090d')
    c.fillStyle = color
    c.beginPath()
    c.ellipse(0,0,.94*r,1.08*r,.3,0,2*Math.PI)
    c.fill()
    c.fillStyle = '#100e11'
    c.beginPath()
    c.arc(-.13*r,-.08*r,.56*r,0,2*Math.PI)
    c.fill()
    // La sombra del párpado y la luz incidente siguen el entorno.
    const shade = c.createLinearGradient(0,-r-dy,r*.52,r-dy)
    shade.addColorStop(0,'#0b060afa')
    shade.addColorStop(.56,'#0b060a85')
    shade.addColorStop(1,'#0b060a00')
    c.fillStyle = shade
    c.fillRect(-3*r,-3*r,8*r,6*r)
    c.fillStyle = '#fff8eccc'
    c.beginPath()
    c.ellipse(.49*r-.26*dx,-.24*r-.32*dy,.22*r,.137*r,.08,0,2*Math.PI)
    c.fill()
    c.restore()
  }
}
