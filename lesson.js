const n=Number(params.get('lesson')??1)
const num=[0,1,2].includes(n)?n:1
$('episodeSelect').value=String(num)
for(const h of hist33)if(Array.isArray(h?.attemptKeys))for(const k of h.attemptKeys)learnerTransferSeen.add(k)
function boot(){
 if(params.has('task')){openGeneratedLesson();return}

 let e=copy(DATA.episodes[num])
 if(params.has('pair')){
 const pair=params.get('pair')
 if(num!==1||!/^\d{1,2}\/\d{1,2},\d{1,2}\/\d{1,2}$/.test(pair))throw Error('Проверь ссылку на дроби')
 e=fractionVariant(parsePair33(pair.replace(',',' и ')),'Пока нет ответа','Диагностика')
 }
 install(e)
 const route=params.get('route')
 if(num===1&&!params.has('studio')&&!params.has('review')&&['numerator','denominator'].includes(route)){
  const pair=fractionPair(e)
  const title=route==='numerator'?'Разрезаем четверти':'Накладываем дольки'
  $('stage').hidden=$('controls').hidden=true
  $('task').hidden=false
  $('now').textContent=title
  $('task').replaceChildren(el('h3',title),btn('Смотреть мультфильм',async event=>{
   const current=event.currentTarget
   current.disabled=true
   let style=null
   if(apiRoot)try{
    const result=await fetch(apiRoot+'/api/pik-film',{
     method:'POST',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({strategy:route}),signal:AbortSignal.timeout(4500)
    })
    if(result.ok){
     const plan=await result.json()
     if(plan.source==='gigachat')style=plan.frames
    }
   }catch{}
   const sceneEpisode=routeEpisode33(pair,'3/8 больше',route,'hypothesis','>')
   if(style?.[2]?.line)sceneEpisode.beats.find(beat=>beat.id==='f03').scene.captions[1].text=style[2].line
   install(sceneEpisode)
   startRun()
  },true))
  return
 }
 if(params.has('studio')){
 document.body.classList.add('studio');$('modeToggle').click();$('editorDetails').open=true
 $('exit').href='index.html#teacher'
 }else{
 showDiagnosis()
 if(params.has('review')){
 let h=hist33.slice().reverse()[Number(params.get('review'))]
 if(h?.mechanic===mechanic33(e)){$('now').textContent='Повторение';review33(h)}
 }
 }
}
function openGeneratedLesson(){
 const draft=JSON.parse(params.get('task'))
 const fields=['title','question','answer','explanation']
 const positions={mir:215,pik:480,lea:745}
 const cameras={mir:'left',pik:'pik',lea:'right'}
 if(!draft||!fields.every(key=>typeof draft[key]==='string'&&draft[key].trim()&&draft[key].length<=3500)
  ||!Array.isArray(draft.scenes)||draft.scenes.length!==6
  ||!draft.scenes.every(line=>Object.hasOwn(positions,line?.speaker)&&typeof line.line==='string'&&line.line.trim()&&line.line.length<=160))
  throw Error('Ссылка на урок неполная. Попросите учителя скопировать её заново.')
 function makeScene(number,title){
  const captions=[]
  let time=180
  for(const entry of draft.scenes.slice(number*2,number*2+2)){
   const end=time+Math.max(1650,entry.line.length*78)
   captions.push({start:time,end,speaker:entry.speaker,text:entry.line})
   time=end+100
  }
  const id='generated_scene_'+number
  const scene={version:DATA.episodes[1].beats[0].scene.version,id,title,durationMs:time,
   background:['classroom','lab','workshop'][number],captions,
   objects:['lamp','beaker','ruler','magnet','book','map','cube','pizza','cart','magnifier'].includes(draft.prop)?[{
    id:'clue',asset:draft.prop,layer:'front',track:[
     {at:0,transition:0,x:480,y:370,scale:.4,rotation:0,opacity:.2},
     {at:captions[1].start,transition:250,x:565,y:352,scale:.55,rotation:0,opacity:1}
    ]
   }]:[],
   camera:[{at:0,transition:0,preset:'wide'},...captions.map(c=>({at:c.start,transition:320,preset:cameras[c.speaker]}))],
   actors:Object.entries(positions).map(([character,x])=>{
    const makeKey=(at,offset,emotion,pose)=>({at,transition:at?320:0,x:x+offset,y:440,scale:character==='pik'?.79:.73,facing:x>=700?-1:1,emotion,pose,mouth:'auto',look:[0,0]})
    return {id:character,character,track:[makeKey(0,character==='lea'?38:-38,'neutral','idle'),...captions.map(c=>makeKey(c.start,0,c.speaker===character?(number===2?'joy':'confident'):'focus',c.speaker===character?(character==='pik'?(number===2?'celebrate':'jump'):(number===0?'shock':'explain')):(character==='pik'?'crouch':'think')))]}
   })}
  MirrorVisual.validateScene(scene,DATA.catalog)
  return {type:'scene',id,scene,notes:''}
 }
 const first=makeScene(0,'Завязка'),second=makeScene(1,'Почему так?'),third=makeScene(2,'Вывод')
 episode={...copy(DATA.episodes[1]),title:draft.title,summary:draft.explanation,beats:[
  first,{id:'generated_prediction',type:'choice',title:'Твоя версия',prompt:draft.question},
  second,{id:'generated_review',type:'choice',title:'Сверь объяснение',prompt:draft.answer},third
 ]}
 episode.errorCard={...episode.errorCard,id:'generated_error',skill:'Самопроверка',transferBeatId:'generated_review'}
 task=b=>{
  const root=$('task')
  root.append(el('h3',b.title),el('p',b.prompt))
  if(b.id==='generated_prediction'){
   const input=el('textarea')
   input.setAttribute('aria-label','Твой ответ')
   input.maxLength=1200
   root.append(el('p','Запиши свою версию. Она не сохраняется и не отправляется.'),input,btn('Продолжить к разбору',()=>{if(input.value.trim())advance();else input.focus()},true))
  }else root.append(el('p',draft.explanation),btn('Посмотреть финал',advance,true))
 }
 finish=()=>{
  speechCancel();player.pause();running=false
  $('stage').hidden=$('controls').hidden=true
  $('task').hidden=false
  $('task').replaceChildren(el('h3','Урок завершён'),el('p',draft.explanation),btn('Посмотреть снова',()=>show(0,true),true))
 }
 $('stage').hidden=$('controls').hidden=true
 $('task').hidden=false
 $('now').textContent=draft.title
 $('task').replaceChildren(el('h3',draft.title),el('p','Посмотри историю, предложи свою версию и сравни её с объяснением.'),btn('Начать урок',()=>show(0,true),true))
}
try{boot()}catch(err){$('stage').hidden=$('controls').hidden=true;$('task').hidden=false;$('task').textContent=err.message;$('now').textContent='Не удалось открыть задание'}
function refreshUI(){
 $('topic').textContent=(previewOnly?'Предпросмотр · ':'')+episode.title
 $('steps').style.width=$('progress').style.width
 document.body.classList.toggle('film',!$('stage').hidden&&$('task').hidden)
}
new MutationObserver(refreshUI).observe($('stage'),{attributes:true,attributeFilter:['hidden']})
new MutationObserver(refreshUI).observe($('progress'),{attributes:true})
new MutationObserver(refreshUI).observe($('now'),{childList:true})
refreshUI()
if(!document.fullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('expand').hidden=true}}
document.onfullscreenchange=()=>{$('expand').textContent=document.fullscreenElement?'Свернуть':'На весь экран'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)$('pause').click()})
window.addEventListener('pagehide',()=>{stopMic();speechCancel();player.pause()})
if(typeof castAudio!=='undefined')for(const [key,url] of Object.entries(castAudio))recordedVoice.set(key,url)
const voiceToggle=$('voice')
try{voiceToggle.checked=localStorage.getItem('mirror-voices')!=='off'}catch{}
voiceToggle.addEventListener('change',()=>{try{localStorage.setItem('mirror-voices',voiceToggle.checked?'on':'off')}catch{}})
function interruptFilm(){
 serial++;ended=false;player.pause();speechCancel()
}
$('rewind').onclick=()=>{interruptFilm();player.seek(0);player.play()}
$('pause').onclick=interruptFilm
$('play').onclick=()=>{if(!player.playing){ended=false;player.play()}}
let resumeSeek=false
$('seek').oninput=()=>{
 resumeSeek=resumeSeek||player.playing
 const fraction=Number($('seek').value)/1000
 interruptFilm();player.seek(Math.min(player.scene.durationMs-1,player.scene.durationMs*fraction))
}
$('seek').onchange=()=>{if(resumeSeek)player.play();resumeSeek=false}
$('switchTheme').onclick=()=>{
 const root=document.documentElement
 const mode=root.dataset.theme==='dark'?'light':'dark'
 root.dataset.theme=mode
 try{localStorage.setItem('mirror-theme',mode)}catch{}
}
