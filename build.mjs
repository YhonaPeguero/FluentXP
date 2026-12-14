import content from './content.cjs'
import { readFileSync as read, writeFileSync as write } from 'node:fs'
import { createHash } from 'node:crypto'
import { stripTypeScriptTypes } from 'node:module'
const file = p => read(p,'utf8')
const hash = v => "'sha256-"+createHash('sha256').update(v).digest('base64')+"'"
const imgs = ['scene','panel0','panel1','panel2','panel3'].map(p=>'data:image/webp;base64,'+read(p+'.webp').toString('base64'))
const modules = [...content,'adaptive','storage','sound','view','rig','gaze','portrait','articulation','expression','music', 'mixer','dashboard','story','play','app']
const source = modules.map(name=>stripTypeScriptTypes(file(name+'.ts'))).join('\n')
const clips = JSON.stringify(JSON.parse(file('voice-clips.json'))).replaceAll('<','\\u003c')
const js = "(()=>{\n'use strict'\n"+file('matcher.js')+'\nconst artFiles='+JSON.stringify(imgs)+'\nconst themeSource='+JSON.stringify('data:audio/mpeg;base64,'+read('marea.mp3').toString('base64'))+'\nconst clips='+clips+'\n'+source+'\n})()'
const css = ['style','play','responsive','story','menu'].map(n=>file(n+'.css')).join('\n').replace('FONT_DATA',read('title.woff').toString('base64'))
const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; connect-src 'none'; img-src data:; media-src data:; font-src data:; object-src 'none'; style-src "+hash(css)+"; script-src "+hash(js)
const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#06111b">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${read("favicon.svg").toString("base64")}">
<link rel="apple-touch-icon" href="data:image/png;base64,${read("apple-touch-icon.png").toString("base64")}">
<title>FluentXP · 01</title>
<!-- ${file('OFL.txt')}\n${file('FSRS-LICENSE.txt')} -->
<style>${css}</style></head>
<body><div id="world" aria-hidden="true"><div id="portrait"><img id="art" alt=""><div id="rig" hidden>
<canvas id="chest" width="1000" height="642"></canvas>
<div id="neck"><div id="skull">
<canvas id="headLayer" width="720" height="630"></canvas>
<canvas id="brow" width="202" height="112"></canvas>
<canvas id="chin" width="360" height="240"></canvas>
<canvas id="face" width="440" height="460"></canvas>
</div></div></div></div><div id="light"></div><canvas id="weather"></canvas></div>
<header></header><main tabindex="-1"></main><div role="status" id="notice"></div>
<dialog aria-labelledby="modalTitle"></dialog>
<script>${js}</script></body></html>\n`
write('FluentXP.html',html)
console.log('HTML',Buffer.byteLength(html),'JS sin ilustraciones',Buffer.byteLength(source+file('matcher.js')))
