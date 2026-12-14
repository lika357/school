const n=Number(params.get('lesson')??1)
const num=[0,1,2].includes(n)?n:1
$('episodeSelect').value=String(num)
for(const h of hist33)if(Array.isArray(h?.attemptKeys))for(const k of h.attemptKeys)learnerTransferSeen.add(k)
function boot(){
 let e=copy(DATA.episodes[num])
 if(params.has('pair')){
 const pair=params.get('pair')
 if(num!==1||!/^\d{1,2}\/\d{1,2},\d{1,2}\/\d{1,2}$/.test(pair))throw Error('Проверь ссылку на дроби')
 e=fractionVariant(parsePair33(pair.replace(',',' и ')),'Пока нет ответа','Диагностика')
 }
 install(e)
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
