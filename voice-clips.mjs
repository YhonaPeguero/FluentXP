import content from './content.cjs'
// Regenerar solo al editar los diálogos. Requiere FFmpeg con Flite y libmp3lame.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { stripTypeScriptTypes } from 'node:module'
import { runInNewContext } from 'node:vm'
const src = [...content,'story'].map(f=>readFileSync(f+'.ts','utf8')).join('\n')
const {missions,chunks,probes,openingLine,callbacks,mapExample}=runInNewContext(stripTypeScriptTypes(src)+`
  const job={m:0},player={story:true,promise:0}
  const callbacks=[1,2].map(p=>{player.promise=p;return storyStep({art:3}).line})
  ;({missions,chunks,probes,openingLine,callbacks,mapExample})`)
const lines = new Map()
lines.set(mapExample.say,1)
lines.set(openingLine,3)
for(const text of callbacks) lines.set(text,3)
for(const m of missions.filter(m=>m.lang==='en')){
  for(const step of m.steps) lines.set(step.line,step.art??m.art)
}
for(const [k,phrase] of Object.entries(chunks)){
  if(k.endsWith('NL')) continue
  lines.set(phrase.say,0)
  for(const probe of probes[k])lines.set(probe.line,probe.art)
}
lines.set('Hi, can you hear me? Let’s get started.',0)
const dir=mkdtempSync(join(tmpdir(),'fluentxp-'))
const clips={}
try {
  for(const [text,id] of lines){
    const voice=['slt','awb','slt','rms','awb'][id]
    const line=text.replaceAll('’',"'").replace(/\bAPI\b/g,'A P I').replace(/\bID\b/g,'I D')
    writeFileSync(join(dir,'line.txt'),line)
    const bytes=execFileSync('ffmpeg',['-v','error','-y','-f','lavfi','-i','flite=textfile=line.txt:voice='+voice,
      '-af','highpass=f=75,loudnorm=I=-18:TP=-2:LRA=9,aresample=16000','-ac','1','-b:a','32k','-c:a','libmp3lame','-f','mp3','pipe:1'],{cwd:dir})
    clips[text]=bytes.toString('base64')
  }
  writeFileSync('voice-clips.json',JSON.stringify(clips,null,2)+'\n')
  console.log(lines.size,'frases en inglés')
} finally {rmSync(dir,{recursive:true,force:true})}
