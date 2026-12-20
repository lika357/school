'use strict';
const $=id=>document.getElementById(id),copy=x=>JSON.parse(JSON.stringify(x)),pretty=x=>JSON.stringify(x,null,2),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const el=(tag,txt,cls)=>{let x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
const btn=(txt,fn,primary=false)=>{let b=el('button',txt,primary?'primary':'');b.onclick=fn;return b};
const opt=(v,t)=>{let o=el('option',t);o.value=v;return o};
const ns='http://www.w3.org/2000/svg';const svg=(tag,attrs={})=>{let n=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n};
const labelType={scene:'Киносцена',choice:'Проверка / перенос',match:'Сопоставление',debate:'Свободный спор',race:'Физический опыт',fraction:'Опыт с дробями'};
const beatTitle=b=>b.type==='scene'?b.scene.title:b.title;
const lib=DATA.episodes.flatMap(e=>e.beats.map(b=>({label:e.title+' · '+beatTitle(b),block:b})));
const seenTransfers=new Set();let episode=copy(DATA.episodes[0]),index=0,running=false,serial=0,logs=[],api=false,ended=false,lastFrame=null,dialogTurns=[],eligible=false,transferSeen=false,cardResult=null,diagnosticResult=null,diagnosticActive=false;
function assert(x,m){if(!x)throw Error(m)}
function shape(o,ks){assert(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),'Поля: '+ks.join(', '))}
const str=(x,n=500)=>typeof x==='string'&&x.trim().length>0&&x.length<=n,arr=(x,a,b)=>Array.isArray(x)&&x.length>=a&&x.length<=b,id=x=>typeof x==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(x);
function validateBeat(b){assert(b&&id(b.id)&&own(labelType,b.type),'Недопустимый ID или тип блока');if(b.type==='scene'){shape(b,['type','id','scene','notes']);assert(b.id===b.scene.id&&typeof b.notes==='string'&&b.notes.length<=1500,'ID сцены / заметки');MirrorVisual.validateScene(b.scene,DATA.catalog);return true;}const keys=['type','id','title','prompt','hint'];assert(str(b.title,160)&&str(b.prompt,700)&&str(b.hint),'Заголовок / вопрос / подсказка');if(b.type==='choice'){shape(b,[...keys,'options','correct','success']);assert(arr(b.options,2,8)&&b.options.every(x=>str(x,240))&&Number.isInteger(b.correct)&&b.correct>=0&&b.correct<b.options.length&&str(b.success),'Варианты ответа или индекс');}else if(b.type==='match'){shape(b,[...keys,'cards','rows','options','success']);assert(arr(b.cards,1,8)&&b.cards.every(x=>str(x))&&arr(b.options,2,16)&&b.options.every(x=>str(x,240))&&arr(b.rows,2,8)&&str(b.success),'Карточки / строки');b.rows.forEach(r=>{shape(r,['label','correct']);assert(str(r.label,200)&&Number.isInteger(r.correct)&&r.correct>=0&&r.correct<b.options.length,'Строка сопоставления')});}else if(b.type==='debate'){shape(b,[...keys,'facts','example','claim','proofOptions','proofCorrect','proofSuccess','counterQuestion']);assert(str(b.claim,240)&&str(b.counterQuestion,240)&&arr(b.proofOptions,2,6)&&b.proofOptions.every(x=>str(x,240))&&Number.isInteger(b.proofCorrect)&&b.proofCorrect>=0&&b.proofCorrect<b.proofOptions.length&&str(b.proofSuccess),'Доказательства Пика');assert(arr(b.facts,1,12)&&b.facts.every(x=>str(x))&&str(b.example,700),'Факты / пример');}else shape(b,keys);return true}
function validateEpisode(e){shape(e,['version','id','title','subject','grade','goal','summary','sources','beats','errorCard']);const c=e.errorCard;shape(c,['id','skill','originalTask','studentAnswer','expectedAnswer','diagnosis','diagnosisStatus','transferBeatId']);assert(id(c.id)&&id(c.transferBeatId)&&str(c.skill)&&str(c.originalTask,700)&&str(c.studentAnswer,700)&&str(c.expectedAnswer,700)&&str(c.diagnosis)&&['teacher_reviewed_demo','teacher_reviewed','hypothesis'].includes(c.diagnosisStatus),'Карточка ошибки');assert(e.version==='2.0'&&id(e.id)&&str(e.title,200)&&str(e.subject,100)&&str(e.grade,20)&&str(e.goal)&&str(e.summary)&&arr(e.sources,1,12)&&e.sources.every(x=>str(x,700))&&arr(e.beats,2,30),'Некорректные поля эпизода');let ids=new Set();e.beats.forEach(b=>{validateBeat(b);assert(!ids.has(b.id),'Повтор ID '+b.id);ids.add(b.id)});assert(e.beats[0].type==='scene'&&e.beats.at(-1).type==='scene','Начало и финал должны быть сценами');assert(e.beats.slice(0,-2).some(b=>b.type==='debate'),'Нужен спор перед переносом');assert(e.beats.at(-2).type==='choice'&&e.beats.at(-2).id===c.transferBeatId,'Предпоследний блок — самостоятельная проверка из карточки');assert(normalTask(e.beats.at(-2).prompt)!==normalTask(c.originalTask),'Итоговое задание повторяет исходное');return true}
function reaction(r){const prior=episode.beats.slice(0,index).reverse().find(x=>x.type==='scene');if(!prior)return;let s=copy(prior.scene);s.id='debate_reaction';s.title='Реакция';s.durationMs=Math.min(16000,Math.max(3000,Math.ceil(r.line.length/12)*1000+700));s.actors=s.actors.map(a=>{let k=copy(a.track.at(-1));Object.assign(k,{at:0,transition:0,...(a.character==='pik'?{x:480,y:430}:{}),emotion:a.character===r.speaker?r.emotion:'focus',pose:a.character===r.speaker?(a.character==='pik'?(r.verdict==='accepted'?'celebrate':'idle'):(r.verdict==='accepted'?'explain':'think')):'idle',mouth:a.character===r.speaker?'auto':'emotion'});return {...a,track:[k]}});if(!s.actors.some(a=>a.character===r.speaker)){let k={at:0,transition:0,x:480,y:440,scale:.75,facing:1,emotion:r.emotion,pose:r.speaker==='pik'?'idle':'explain',mouth:'auto',look:[0,0]};if(s.actors.length>=3)s.actors.pop();s.actors.push({id:r.speaker,character:r.speaker,track:[k]})}s.objects=s.objects.map(o=>{let {attachments,...rest}=o;return {...rest,track:[{...o.track.at(-1),at:0,transition:0}]}});s.camera=[{at:0,transition:0,preset:'wide'},{at:400,transition:650,preset:Object.hasOwn(DATA.catalog.cameraPresets,r.camera)?r.camera:'pik'},{at:s.durationMs-650,transition:650,preset:'wide'}];s.captions=[{start:0,end:s.durationMs,speaker:r.speaker,text:r.line}];player.load(s);player.play()}
function speakLessonHint(line){
 if(line)reaction({speaker:'lea',line:line.slice(0,230),verdict:'partial',camera:'right',emotion:'focus',reason:'Подсказка'});
}
function validateDebate(r,b){shape(r,['verdict','speaker','line','emotion','evidence','camera','reason']);assert(str(r.reason,240)&&['wide','left','right','center','pik','evidence'].includes(r.camera),'Пояснение и камера');assert(['accepted','partial','incorrect','uncertain'].includes(r.verdict)&&r.speaker==='pik'&&str(r.line,240)&&['realize','joy','think','focus','skeptic','neutral'].includes(r.emotion)&&arr(r.evidence,0,12)&&r.evidence.every(x=>Number.isInteger(x)&&x>=0&&x<b.facts.length)&&new Set(r.evidence).size===r.evidence.length,'Недопустимый ответ ИИ');if(r.verdict==='accepted')assert(r.evidence.length>0,'Нужна опора на факты');return true}
function notice(s,error=false){$('notice').textContent=s;$('notice').className=error?'muted warn':'muted'}
function guard(f){try{f()}catch(e){notice(e.message,true)}}
let speechLine=null;
const castStyle={
 pik:{rate:1.16,pitch:1.23,voices:/ilya|илья|pavel|павел/i},
 lea:{rate:1.08,pitch:1.06,voices:/svetlana|светлана|dariya|дарья|milena|милена|irina|ирина|katya|катя/i},
 mir:{rate:1.10,pitch:.94,voices:/dmitri|дмитрий|yuri|юрий|alexander|александр|pavel|павел/i},
 narrator:{rate:1.08,pitch:1,voices:/yuri|юрий|dmitri|дмитрий|pavel|павел/i}
};
function speechStyle(cap){
 const role=castStyle[cap.speaker]||castStyle.narrator;
 const actor=player.scene.actors.find(item=>item.character===cap.speaker);
 const mood=actor?.track.findLast(cue=>cue.at<=cap.start)?.emotion;
 const upbeat=['joy','laugh','surprise','realize'].includes(mood)||cap.text.endsWith('!');
 const questioning=cap.text.endsWith('?')||['think','skeptic'].includes(mood);
 return {
  rate:role.rate+(upbeat?.04:questioning?-.03:0),
  pitch:role.pitch+(upbeat?.10:questioning?.05:0),
  voices:role.voices,
  gap:questioning?145:95
 };
}
function characterVoice(voices,cap,style){
 const russian=voices.filter(voice=>/^ru(?:[-_]|$)/i.test(voice.lang));
 const preferred=russian.find(voice=>style.voices.test(voice.name));
 if(preferred)return preferred;
 return cap.speaker==='lea'&&russian.length>1?russian[1]:russian[0];
}
function speechCancel(){
 clearTimeout(speechLine?.startup);
 speechLine=null;
 cancelRecorded();
 window.speechSynthesis?.cancel();
}
function speak(cap){
 if(!$('voice').checked||!cap||speechLine?.caption===cap)return;
 speechCancel();
 const style=speechStyle(cap);
 const offset=Math.min(.98,Math.max(0,(lastFrame.time-cap.start)/(cap.end-cap.start)));
 const line={caption:cap,phase:'starting',settleAt:0,utterance:null,startup:null,
  offset,requestedAt:performance.now(),startedAt:0,estimate:0,boundary:0};
 speechLine=line;
 const started=()=>{
  if(speechLine!==line||line.phase!=='starting')return;
  clearTimeout(line.startup);
  line.phase='speaking';
  line.startedAt=performance.now();
 };
 const finish=(heard)=>{
  if(speechLine!==line||!['starting','speaking'].includes(line.phase))return;
  clearTimeout(line.startup);
  line.phase=heard?'finished':'silent';
  line.settleAt=performance.now()+style.gap;
  line.utterance=null;
 };
 function waitForStart(){
  clearTimeout(line.startup);
  line.phase='starting';
  line.startup=setTimeout(()=>{
   // A missing voice can fail silently. The timeout applies only before playback starts.
   if(line.utterance&&window.speechSynthesis?.speaking&&!window.speechSynthesis.pending){
    started();
    return;
   }
   if(recordedAudio){
    cancelRecorded();
    synthesize();
    return;
   }
   finish(false);
   cancelRecorded();
   window.speechSynthesis?.cancel();
  },8000);
 }
 function synthesize(){
  const synth=window.speechSynthesis;
  if(!synth||typeof SpeechSynthesisUtterance!=='function'){finish(false);return}
  waitForStart();
  const spoken=cap.text.trim().replace(/мрр/giu,'мур').replace(/\s*[—–]\s*/g,', ');
  const from=offset>.07?spoken.lastIndexOf(' ',Math.round(spoken.length*offset))+1:0;
  const text=spoken.slice(from);
  line.estimate=Math.max(850,text.length*78/style.rate+(text.match(/[.!?]/g)?.length||0)*130);
  const utterance=new SpeechSynthesisUtterance(text);
  line.utterance=utterance;
  utterance.lang='ru-RU';
  const voice=characterVoice(synth.getVoices(),cap,style);
  if(voice)utterance.voice=voice;
  utterance.rate=style.rate;
  utterance.pitch=style.pitch;
  utterance.onstart=started;
  utterance.onboundary=event=>{
   if(speechLine===line&&Number.isFinite(event.charIndex)){
    started();
    line.boundary=Math.max(line.boundary,event.charIndex/text.length);
   }
  };
  utterance.onend=()=>finish(true);
  utterance.onerror=()=>finish(false);
  try{synth.speak(utterance)}catch{finish(false)}
 }
 waitForStart();
 if(!recordedLine(cap,{started,finished:()=>finish(true),fallback:synthesize,rate:style.rate,offset}))synthesize();
}
const player=new MirrorVisual.Player({stage:$('screen'),catalog:DATA.catalog,presets:DATA.presets,assets:DATA.assets,onFrame:f=>{lastFrame=f;$('seek').value=(f.time/f.duration*1000).toFixed(1);$('time').textContent=(f.time/1000).toFixed(1)+' / '+(f.duration/1000).toFixed(1)+' с';$('caption').textContent=f.caption?(f.caption.speaker==='mir'?'Мир: ':f.caption.speaker==='lea'?'Лея: ':f.caption.speaker==='pik'?'Пик: ':'')+f.caption.text:'';if(f.playing)speak(f.caption);if(running&&f.time>=f.duration&&!ended&&episode.beats[index]?.type==='scene'){ended=true;let s=serial;setTimeout(()=>{if(s===serial&&running)advance()},0)}}});
player.captionFinished=cap=>speechLine?.caption===cap&&speechLine.phase==='finished'&&performance.now()>=speechLine.settleAt;
player.audioActive=cap=>!$('voice').checked||(speechLine?.caption===cap&&speechLine.phase==='speaking');
player.holdSpeech=cap=>speechLine?.caption===cap&&(
 speechLine.phase==='starting'||speechLine.phase==='speaking'||
 (speechLine.phase==='finished'&&performance.now()<speechLine.settleAt)
);
player.captionClock=(cap,now)=>{
 const line=speechLine;
 if(line?.caption!==cap)return null;
 const span=cap.end-cap.start;
 if(line.phase==='starting'){
  const lead=Math.min(.045,(now-line.requestedAt)/12000);
  return Math.min(cap.end-1,cap.start+span*(line.offset+lead));
 }
 if(line.phase!=='speaking')return null;
 const audio=recordedAudio;
 if(audio&&Number.isFinite(audio.duration)&&audio.duration>0){
  return Math.min(cap.end-1,cap.start+span*audio.currentTime/audio.duration);
 }
 if(!line.estimate)return null;
 const estimated=(now-line.startedAt)/line.estimate;
 // Keep moving through the last words even when a browser voice has no accurate duration.
 const fraction=estimated<=.70?estimated:.70+.295*(1-Math.exp(-(estimated-.70)/.42));
 const relative=Math.max(fraction,Math.min(.997,line.boundary));
 return Math.min(cap.end-1,cap.start+span*(line.offset+(1-line.offset)*relative));
};
function refresh(){ $('title').textContent=episode.title;$('errorInfo').textContent=episode.errorCard.skill+' • '+episode.errorCard.id;$('cardState').textContent=diagnosticResult?.route==='next_task'?'Просмотр по желанию · карточки нет':cardResult?.status==='confirmed_demo'?'Понимание подтверждено (локально)':'Карточка открыта';$('goal').textContent=episode.subject+' · '+episode.grade+' класс · '+episode.goal;$('progress').style.width=(index/episode.beats.length*100)+'%';$('beats').replaceChildren();episode.beats.forEach((b,i)=>{let k=btn((i+1).toString().padStart(2,'0')+'  '+beatTitle(b),()=>{eligible=false;show(i,false)});k.className='beat'+(i===index?' active':'');k.append(el('small',labelType[b.type]+(b.type==='scene'?' · '+b.scene.durationMs/1000+' с':'')));$('beats').append(k)});$('edit').value=pretty(episode.beats[index]);$('full').value=pretty(episode);$('up').disabled=index===0;$('down').disabled=index===episode.beats.length-1;$('delete').disabled=episode.beats.length<=2;}
function show(i,auto){resetStep();diagnosticActive=false;stopMic();serial++;player.pause();speechCancel();running=auto;ended=false;index=i;refresh();let b=episode.beats[i];document.querySelector('.layout>section').classList.toggle('interaction',b.type!=='scene');document.querySelector('.layout>section').classList.toggle('dialogue',b.type==='debate');$('now').textContent=b.type==='debate'?'Поговорим с Пиком':beatTitle(b);$('notes').textContent=b.type==='scene'?b.notes:'Время ответа не ограничено.';$('task').replaceChildren();$('task').hidden=b.type==='scene';$('stage').hidden=false;$('controls').hidden=b.type!=='scene';if(b.type==='scene'){player.load(b.scene);if(auto){effectSound('scene');player.play()}}else{let prior=episode.beats.slice(0,i).reverse().find(x=>x.type==='scene');if(prior){player.load(prior.scene);player.seek(prior.scene.durationMs);$('caption').textContent=''}task(b)}}
function stopMic(){if(window.activeMirrorMic){let m=window.activeMirrorMic;window.activeMirrorMic=null;try{m.abort()}catch{}}}
function startRun(){resetLearningRun();logs=[];eligible=!document.body.classList.contains('developer')&&supportedTransfer(episode);cardResult=null;show(0,true)}
function showDiagnosisLegacy(){
 stopMic();serial++;player.pause();speechCancel();running=false;eligible=false;cardResult=null;diagnosticResult=null;diagnosticActive=true;
 $('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('progress').style.width='0%';$('now').textContent='Сначала проверим знания';$('notes').textContent='Если ты уже знаешь ответ, мультфильм не нужен.';$('cardState').textContent='Карточка ещё не создана';$('errorInfo').textContent=episode.errorCard.skill;
 const root=$('task');root.replaceChildren();let d=DATA.diagnostics.find(d=>d.episodeId===episode.id&&d.cardId===episode.errorCard.id&&d.question===episode.errorCard.originalTask&&d.expectedAnswer===episode.errorCard.expectedAnswer&&d.options[d.matchedWrong]===episode.errorCard.studentAnswer);
 if(!d){root.append(el('h3','Для этой серии нет проверенного входного задания'),el('p','Импортированный эпизод можно открыть по уже существующей карточке ошибки. Для новой диагностики учитель должен добавить проверенный вопрос и критерии оценки.'),btn('Открыть по существующей карточке',()=>{diagnosticResult={route:'existing_card',scope:'local_demo_not_server'};startRun()},true));return}
 root.append(el('h3',d.question),el('p','Выбери вариант с объяснением.','muted'));let choices=el('div',undefined,'opts'),feedback=el('div','','feedback'),actions=el('div',undefined,'inline');feedback.setAttribute('role','status');root.append(choices,feedback,actions);
 const decide=i=>{choices.querySelectorAll('button').forEach(x=>x.disabled=true);actions.replaceChildren();let correct=i===d.correct,matched=i===d.matchedWrong;
 diagnosticResult={episodeId:episode.id,answer:i===-1?'Не знаю':d.options[i],verdict:correct?'correct':i===-1?'uncertain':'incorrect',route:correct?'next_task':matched?'matched_error_card':'clarify',scope:'local_demo_not_server'};
 if(correct){feedback.className='feedback verdict correct';feedback.textContent='✓ Верно! '+d.success+' Мультфильм можно пропустить.';$('cardState').textContent='Верный ответ · карточка не создана';$('progress').style.width='100%';actions.append(btn('Следующее задание',()=>{let n=(Number($('episodeSelect').value)+1)%DATA.episodes.length;$('episodeSelect').value=String(n);install(copy(DATA.episodes[n]));showDiagnosis()},true),btn('Посмотреть мультфильм по желанию',()=>{show(0,true);eligible=false;$('cardState').textContent='Просмотр по желанию · не коррекция'}));return}
 if(matched){feedback.className='feedback verdict incorrect';feedback.textContent='↻ Пока неверно. '+d.matchedReason;$('cardState').textContent='Обнаружена ошибка · локальный пример';diagnosticResult.cardId=d.cardId;actions.append(btn('Разобраться с Пиком',startRun,true));return}
 feedback.className='feedback verdict '+(i===-1?'uncertain':'incorrect');feedback.textContent=i===-1?'Давай уточним, что именно непонятно.':'Ответ неверен, но это другая ошибка. Нельзя автоматически выдавать неподходящую серию.';$('cardState').textContent='Нужно уточнить причину';
 actions.append(btn('Попробовать ещё раз',showDiagnosis),btn('Подготовить карточку для GigaChat',()=>{let c=episode.errorCard;$('editorDetails').open=true;$('errorId').value='diagnostic_new_error';$('newTopic').value=episode.subject;$('newGrade').value=episode.grade;$('originalTask').value=d.question;$('studentAnswer').value=diagnosticResult.answer;$('expectedAnswer').value=d.expectedAnswer;$('materials').value=episode.sources.join('\n')+'\nЦель: '+episode.goal;$('prompt').value=DATA.prompts.diagnostic+'\nВХОД:\n'+pretty({originalTask:d.question,studentAnswer:diagnosticResult.answer,expectedAnswer:d.expectedAnswer,materials:episode.sources});notice('Проверь причину ошибки перед созданием новой серии.');}));
 };d.options.forEach((v,i)=>choices.append(btn(v,()=>decide(i))));choices.append(btn('Не знаю',()=>decide(-1)));
}
function finishLegacy(){serial++;stopMic();player.pause();speechCancel();running=false;if(diagnosticResult?.route==='next_task'){cardResult=null;$('progress').style.width='100%';$('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('now').textContent='Просмотр завершён';$('cardState').textContent='Карточка не создавалась';$('task').replaceChildren(el('h3','Ты уже справился с диагностикой'),btn('Следующее задание',()=>{let n=(Number($('episodeSelect').value)+1)%DATA.episodes.length;$('episodeSelect').value=String(n);install(copy(DATA.episodes[n]));showDiagnosis()},true));return;}$('progress').style.width='100%';$('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('now').textContent='Итоги работы над ошибкой';let all=episode.beats.filter(b=>b.type!=='scene'),t=logs.findLast(l=>l.id===episode.errorCard.transferBeatId&&l.mode!=='measurement'),proof=all.filter(b=>b.type==='debate').every(b=>logs.some(l=>l.id===b.id&&['accepted','correct'].includes(l.mode))),covered=all.every(b=>logs.some(l=>l.id===b.id&&l.mode!=='measurement'));let ok=eligible&&covered&&proof&&t?.mode==='correct'&&t.independent===true&&episode.errorCard.diagnosisStatus!=='hypothesis';cardResult={cardId:episode.errorCard.id,episodeId:episode.id,status:ok?'confirmed_demo':'open',reason:ok?'Самостоятельный перенос после доказательства':'Нужна новая самостоятельная проверка; просмотр не закрывает карточку.',checks:logs.filter(l=>l.mode!=='measurement').map(({id,mode,independent})=>({id,mode,independent:!!independent})),scope:'local_demo_not_server'};$('cardState').textContent=ok?'Понимание подтверждено (локально)':'Карточка открыта';let box=el('div',undefined,'end');box.append(el('h2',ok?'✓ Ошибка исправлена — локальная проверка':'Карточка пока открыта'),el('p',episode.summary),el('p',cardResult.reason,'muted'),btn('Снова пройти диагностику',showDiagnosis,true));$('task').replaceChildren(box)}
function advance(){if(index+1<episode.beats.length)show(index+1,running);else finish()}
function completed(b,mode,detail,independent=false){logs.push({id:b.id,mode,detail,independent});advance()}
function downloadJSON(obj,name){let url=URL.createObjectURL(new Blob([pretty(obj)],{type:'application/json'}));let a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function task(b){if(b.id===episode.errorCard.transferBeatId){if(supportedTransfer(episode)){runTransfer(b);return}const root=$('task');root.append(el('h3','Проверка пока не поддерживается'),el('p','Эту серию можно просмотреть, но автоматически подтвердить навык нельзя.'),btn('Завершить без подтверждения',()=>{eligible=false;finish()},true));return}const root=$('task');root.append(el('h3',b.type==='debate'?'Твой ход':b.title),el('p',b.prompt));const feedback=el('div','','feedback');feedback.setAttribute('role','status');let attempts=0,done=false,hintUsed=false,isTransfer=b.id===episode.errorCard.transferBeatId,wasSeen=isTransfer&&seenTransfers.has(episode.errorCard.id+'|'+b.prompt+'|'+b.options.join('|')); if(isTransfer)seenTransfers.add(episode.errorCard.id+'|'+b.prompt+'|'+b.options.join('|'));const verdict=(state,msg)=>{feedback.className='feedback verdict '+state;feedback.textContent=({correct:'✓ Верно!',partial:'◐ Почти правильно',incorrect:'↻ Пока неверно',uncertain:'? Давай разберёмся',assisted:'Разбор с помощью',manual:'Ручная проверка',pending:'Проверяем…'})[state]+'\n'+msg};const controls=el('div',undefined,'fields');root.append(controls,feedback);let foot=el('div',undefined,'inline');root.append(foot);const next=btn('Продолжить',()=>completed(b,done==='assisted'?'assisted':done==='manual'?'manual':done==='accepted'?'accepted':'correct',feedback.textContent,done==='correct'&&!hintUsed&&attempts===0&&!wasSeen),true);next.disabled=true;const complete=(msg,mode='correct')=>{if(done)return;stopMic();done=mode;root.replaceChildren(feedback,foot);foot.replaceChildren(next);resetStep();verdict(mode==='accepted'||mode==='correct'?'correct':mode==='manual'?'manual':'assisted',msg);next.disabled=false;controls.querySelectorAll('button,input,select,textarea').forEach(x=>x.disabled=true);foot.querySelectorAll('button').forEach(x=>{if(x!==next)x.disabled=true})};const wrong=()=>{attempts++;verdict('incorrect',isTransfer?'Этот ответ не подтверждает понимание. Разберись и попробуй снова; нужна будет новая задача.':b.hint);if(attempts>=2||isTransfer)assist.hidden=false;const old=[...root.childNodes];root.replaceChildren(feedback,btn('Попробовать ещё раз',()=>{feedback.textContent='';root.replaceChildren(...old);resetStep()},true));resetStep();if(b.type!=='race')speakLessonHint(b.hint)};let assist=btn('Разобрать с подсказкой',()=>{hintUsed=true;let solution=b.type==='choice'?b.options[b.correct]:b.type==='match'?b.rows.map(r=>r.label+' → '+b.options[r.correct]).join('\n'):b.type==='debate'?b.example:b.hint;complete('Разбор: '+solution,'assisted')});assist.hidden=b.type!=='debate';let basicHelp=btn('Подсказка',()=>{if(done)return;hintUsed=true;verdict('uncertain',b.hint);speakLessonHint(b.hint);assist.hidden=false});basicHelp.hidden=b.type==='debate';root.insertBefore(basicHelp,controls);foot.append(assist,next);
if(isTransfer){root.append(el('p','Новая задача без подсказки. Первый самостоятельный верный ответ после доказательства подтверждает понимание; после помощи нужна новая задача.','muted'))}if(b.type==='choice'){let opts=el('div',undefined,'opts');b.options.forEach((o,i)=>opts.append(btn(o,()=>i===b.correct?complete(b.success):wrong())));controls.append(opts)}
if(b.type==='match'){let cards=el('div',undefined,'cardgrid');b.cards.forEach(c=>cards.append(el('div',c,'evidence')));controls.append(cards);let inputs=b.rows.map(r=>{let lab=el('label',r.label);let sel=el('select');sel.append(opt('','Выбери вариант'));b.options.forEach((o,i)=>sel.append(opt(String(i),o)));lab.append(sel);controls.append(lab);return sel});controls.append(btn('Проверить карточки',()=>{if(inputs.some(s=>s.value==='')){feedback.textContent='Выбери вариант в каждой строке.';return}inputs.every((s,i)=>Number(s.value)===b.rows[i].correct)?complete(b.success):wrong()},true))}
if(b.type==='race'){let track=el('div',undefined,'track'),graph=svg('svg',{viewBox:'0 0 720 180',role:'img','aria-label':'Две тележки, общий масштаб пути'});track.append(graph);
 const leaSettings=el('div',undefined,'evidence');
 leaSettings.append(el('strong','Тележка Леи · фиксированные настройки'),el('div','Масса 3 кг · Сила 12 Н'));
 controls.append(leaSettings,track);
const makeRange=(name,min,max,step,v)=>{let lab=el('label',name+': ');let value=el('strong',String(v));let range=el('input');Object.assign(range,{type:'range',min,max,step,value:v});range.oninput=()=>value.textContent=range.value;lab.append(value,range);controls.append(lab);return range};let mass=makeRange('Масса Мира, кг',3,9,1,6),force=makeRange('Сила Мира, Н',6,36,6,36);let out=el('div','Обе тележки стартуют с места. Опыт длится 2 секунды.','muted');controls.append(out);const draw=(m,f,t)=>{graph.replaceChildren(svg('rect',{width:720,height:180,rx:10,fill:'#e5edf3'}));let max=24;for(let i=0;i<=24;i+=4){let x=40+i*26;graph.append(svg('line',{x1:x,y1:22,x2:x,y2:155,stroke:'#b1c2cf','stroke-dasharray':'4 4'}));let q=svg('text',{x,y:17,'font-size':12,'text-anchor':'middle',fill:'#445b70'});q.textContent=i+' м';graph.append(q)}for(let [y,dist,color,name] of [[65,2*t*t,'#9273dc','Лея'],[132,f*t*t/(2*m),'#46a9db','Мир']]){let x=40+Math.min(dist,max)*26;graph.append(svg('line',{x1:20,y1:y+16,x2:700,y2:y+16,stroke:'#8296a9'}));let g=svg('g',{transform:`translate(${x} ${y})`});g.append(svg('rect',{x:-17,y:-12,width:34,height:18,rx:3,fill:color}),svg('circle',{cx:-10,cy:9,r:6,fill:'#243b50'}),svg('circle',{cx:10,cy:9,r:6,fill:'#243b50'}));let tx=svg('text',{x:0,y:-16,'font-size':12,'text-anchor':'middle',fill:'#243b50'});tx.textContent=name;g.append(tx);graph.append(g)}};draw(6,36,0);let prediction=el('select');prediction.setAttribute('aria-label','Прогноз гонки');[['','Сначала сделай прогноз'],['lea','Лея дальше'],['mir','Мир дальше'],['equal','Одинаково']].forEach(([v,l])=>prediction.append(opt(v,l)));controls.append(el('strong','Кто проедет дальше за 2 секунды?'),prediction);let run=btn('Запустить опыт (2 с)',()=>{if(!prediction.value){verdict('uncertain','Сначала предположи результат.');return}let pred=prediction.value,m=+mass.value,f=+force.value,s=serial,start=performance.now();run.disabled=mass.disabled=force.disabled=prediction.disabled=true;effectSound('run');const tick=now=>{if(serial!==s||done)return;let t=Math.min(2,(now-start)/1000);draw(m,f,t);if(t<2)requestAnimationFrame(tick);else{run.disabled=mass.disabled=force.disabled=prediction.disabled=false;let dist=2*f/m;let actual=dist>8?'mir':dist<8?'lea':'equal';let predNote=pred===actual?'Прогноз совпал. ':'Прогноз отличался — опыт помог проверить идею. ';effectSound('pop');out.textContent=`Лея: 8 м, 4 м/с². Мир: ${dist.toFixed(2)} м, ${(f/m).toFixed(2)} м/с². Условия: ${m} кг, ${f} Н.`;logs.push({id:b.id,mode:'measurement',detail:out.textContent});if(f===12&&m!==3){reaction({speaker:'pik',line:'Вот это честная гонка! Теперь сравним ускорения.',verdict:'accepted',emotion:'realize',camera:'evidence',reason:'Условия опыта совпадают'});complete(predNote+'Корректный опыт: сила одинакова, масса различна.')}else{wrong();reaction({speaker:'lea',line:b.hint.replace(/12 Н/g,'двенадцать ньютонов').replace('6 кг','шесть килограммов'),verdict:'partial',emotion:'focus',camera:'right',reason:'Для сравнения нужна одинаковая сила'})}}};requestAnimationFrame(tick)},true);controls.append(run)}
if(b.type==='fraction'){let pane=el('div',undefined,'cardgrid');controls.append(pane);let values=fractionPair(episode).map(([n,d])=>({n,d})),renders=[];values.forEach((v,i)=>{let card=el('div',undefined,'evidence'),graph=svg('svg',{viewBox:'0 0 200 210',width:'100%','aria-label':'Равные целые, выделенные доли'}),lab=el('label','Число равных частей'),d=el('select'),lab2=el('label','Число выделенных частей'),n=el('select');[2,3,4,5,6,7,8,9,10,11,12].forEach(z=>d.append(opt(String(z),String(z))));d.value=String(v.d);lab.append(d);lab2.append(n);card.append(graph,lab,lab2);pane.append(card);function draw(){graph.replaceChildren();let v=values[i],cx=100,cy=93,r=75;for(let j=0;j<v.d;j++){let a=2*Math.PI*j/v.d-Math.PI/2,b=2*Math.PI*(j+1)/v.d-Math.PI/2;graph.append(svg('path',{d:`M${cx} ${cy} L${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)} A${r} ${r} 0 ${b-a>Math.PI?1:0} 1 ${cx+r*Math.cos(b)} ${cy+r*Math.sin(b)} Z`,fill:j<v.n?(i?'#9273dc':'#46a9db'):'#e5e9ec',stroke:'#32495d','stroke-width':1.5}));}let t=svg('text',{x:100,y:195,'text-anchor':'middle','font-size':22,fill:'#243b50'});t.textContent=v.n+'/'+v.d;graph.append(t)}function updateN(){n.replaceChildren();for(let j=0;j<=v.d;j++)n.append(opt(String(j),String(j)));n.value=String(v.n);draw()}d.onchange=()=>{v.d=+d.value;v.n=Math.min(v.n,v.d);updateN()};n.onchange=()=>{v.n=+n.value;draw()};updateN()});
 const guess=el('select');
 guess.setAttribute('aria-label','Где пиццы больше?');
 guess.append(opt('','Выбери вариант'),opt('left','Слева больше'),opt('right','Справа больше'),opt('same','Поровну'));
 const guessLabel=el('label','Твой ответ');
 guessLabel.append(guess);
 controls.append(guessLabel);
 controls.append(btn('Сравнить доли',()=>{
  if(!guess.value){verdict('uncertain','Сначала выбери вариант.');guess.focus();return;}
  const [left,right]=values;
  const l=left.n*right.d,r=right.n*left.d;
  const sign=l<r?'<':l>r?'>':'=';
  const actual=l<r?'right':l>r?'left':'same';
  if(guess.value!==actual){
   verdict('partial',b.hint);
   speakLessonHint(b.hint);
   return;
  }
  const expr=`${left.n}/${left.d} ${sign} ${right.n}/${right.d}`;
  const result=l<r?'Справа больше':l>r?'Слева больше':'Порции одинаковые';
  logs.push({id:b.id,mode:'measurement',detail:`${expr} (при общем знаменателе ${left.d*right.d} сравнили ${l} и ${r}).`});
  const target=fractionPair(episode);
  const isOriginal=values.every((value,i)=>value.n===target[i][0]&&value.d===target[i][1]);
  if(isOriginal){
   effectSound('pop');
   reaction({speaker:'pik',line:'А сможешь объяснить, почему так получилось?',verdict:'accepted',emotion:'realize',camera:'pik',reason:'Результат опыта'});
   complete(`${result}. ${expr}.`);
   feedback.textContent=`${result}. ${expr}.`;
  }else{
   verdict('uncertain',`${result}. ${expr}. Чтобы продолжить спор, верни исходные порции.`);
   assist.hidden=false;
  }
 },true));
 }
if(b.type==='debate'){
 dialogTurns=[];
 controls.classList.add('pik-chat');
 const thread=el('div',undefined,'pik-thread');
 const messages=el('div',undefined,'pik-replies');
 messages.setAttribute('role','log');
 messages.setAttribute('aria-label','Ответы ученика и Пика');
 function message(speaker,text,target=messages){
  const row=el('div',undefined,'pik-message '+(speaker==='pik'?'from-pik':'from-student'));
  const bubble=el('div',undefined,'pik-bubble');
  bubble.append(el('strong',speaker==='pik'?'Пик':'Ты'),el('p',text));
  if(speaker==='pik'){
   const avatar=el('img');
   avatar.src='pik.svg';
   avatar.alt='';
   row.append(avatar);
  }
  row.append(bubble);
  target.append(row);
  if(target===messages)messages.scrollTop=messages.scrollHeight;
 }
 const cat=(line,verdictValue,reason)=>reaction({
  speaker:'pik',line:line.slice(0,240),verdict:verdictValue,
  emotion:verdictValue==='accepted'?'realize':'think',camera:'pik',reason
 });
 const hint=el('div',undefined,'pik-hint');
 hint.hidden=true;
 hint.setAttribute('role','status');
 hint.append(el('strong','Подсказка'),el('p',b.hint));
 const help=btn('Показать подсказку',()=>{
  hintUsed=true;
  hint.hidden=!hint.hidden;
  help.setAttribute('aria-expanded',String(!hint.hidden));
  help.textContent=hint.hidden?'Показать подсказку':'Скрыть подсказку';
  if(!hint.hidden)speakLessonHint(b.hint);
 });
 help.setAttribute('aria-expanded','false');
 const helpRow=el('div',undefined,'pik-help');
 helpRow.append(help,hint);

 const input=el('textarea');
 input.placeholder='Напиши, как бы ты ответил Пику…';
 input.rows=2;
 input.maxLength=1200;
 input.setAttribute('aria-label','Твой аргумент');
 const composer=el('div',undefined,'pik-composer');
 const actions=el('div',undefined,'pik-actions');
 const status=el('p','','muted');
 status.setAttribute('role','status');
 const voiceHint='Можно сказать «вариант два» и нажать «Отправить Пику».';
 status.textContent=api?'Можно объяснить своими словами или назвать номер ответа.':voiceHint;
 let busy=false;
 const choices=el('div',undefined,'pik-choices');
 choices.append(el('strong','Что ответишь Пику?'));
 const choiceList=el('div',undefined,'opts');
 const replies=b.proofOptions.map((value,i)=>{
  const reply=btn(value,()=>sendReply(i));
  reply.prepend(el('span',String(i+1),'pik-reply-number'));
  return reply;
 });
 choiceList.append(...replies);
 choices.append(choiceList);
 function updateReplyControls(){
  const disabled=busy||attempts>=3||!!done;
  for(const reply of replies)reply.disabled=disabled;
  send.disabled=disabled;
  assist.hidden=attempts<3;
 }
 function finishChat(summary,mode){
  complete(summary,mode);
  helpRow.remove();
  root.prepend(thread);
  messages.scrollTop=messages.scrollHeight;
 }
 function sendReply(choice){
  if(done||busy||attempts>=3)return;
  stopMic();
  const correct=choice===b.proofCorrect;
  const line=correct?'Мрр, убедил! '+b.proofSuccess:
   attempts?'Мрр, проверим ещё одну вещь. '+b.hint:'Хм, давай ещё проверим. '+b.counterQuestion;
  const answer=b.proofOptions[choice];
  message('student',answer);
  message('pik',line);
  cat(line,correct?'accepted':'incorrect',correct?b.proofSuccess:b.hint);
  input.value='';
  if(correct){
   finishChat('Пик согласился с твоим объяснением.',hintUsed?'assisted':'correct');
  }else{
   attempts++;
   if(attempts>=2)hintUsed=true;
   updateReplyControls();
  }
 }
 async function sendArgument(){
  if(done||busy||attempts>=3)return;
  stopMic();
  const answer=input.value.trim();
  if(!answer){input.focus();return}
  const normalize=value=>value.toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[.,!?«»"():]/g,'').trim().replace(/\s+/gu,' ');
  const normalized=normalize(answer);
  const ordinal=normalized.match(/^(?:(?:выбираю|мой ответ) )?(?:(?:вариант|ответ) )?(?:номер )?(\d|один|два|три|четыре|пять|шесть|первый|первое|второй|второе|третий|третье|четвертый|четвертое|пятый|пятое|шестой|шестое)(?: вариант)?$/u)?.[1];
  const ordinals=[['один','первый','первое'],['два','второй','второе'],['три','третий','третье'],
   ['четыре','четвертый','четвертое'],['пять','пятый','пятое'],['шесть','шестой','шестое']];
  if(ordinal){
   const number=/^\d$/u.test(ordinal)?Number(ordinal)-1:ordinals.findIndex(words=>words.includes(ordinal));
   if(number>=0&&number<replies.length){sendReply(number);return;}
   status.textContent='Назови номер одного из вариантов выше.';
   return;
  }
  const selected=b.proofOptions.findIndex(option=>normalize(option)===normalized);
  if(selected>=0){sendReply(selected);return}
  if(!api){
   status.textContent='Свободный ответ сейчас недоступен. Назови номер реплики или нажми на неё выше.';
   return;
  }
  const s=serial;
  message('student',answer);
  input.value='';
  busy=true;
  updateReplyControls();
  status.textContent='Пик обдумывает ответ…';
  try{
   const context={skill:episode.errorCard.skill,diagnosis:episode.errorCard.diagnosis,claim:b.claim,question:b.prompt,
    facts:b.facts,observations:logs.filter(l=>l.mode==='measurement').map(l=>l.detail).slice(-8),history:dialogTurns,answer};
   const full=JSON.parse(await ask(pretty(context),'debate33'));
   if(s!==serial||done)return;
   const reply=projectDebate33(full,b);
   validateDebate(reply,b);
   if(reply.verdict==='accepted'&&answer.length<8){
    reply.verdict='partial';
    reply.line='А как это доказать? Покажи ход мысли.';
    reply.emotion='think';
   }
   attempts++;
   dialogTurns.push({answer,reaction:reply.line,verdict:reply.verdict,
    analysis:{argumentType:full.argumentType,missingConcept:full.missingConcept,hintLevel:full.hintLevel}});
   message('pik',reply.line);
   reaction(reply);
   status.textContent='';
   if(reply.verdict==='accepted')finishChat(reply.reason,hintUsed?'assisted':'accepted');
   else if(full.nextQuestion&&full.nextQuestion!==reply.line)message('pik',full.nextQuestion);
  }catch{
   if(s!==serial)return;
   status.textContent='Свободный ответ сейчас недоступен. Можно нажать на готовую реплику выше.';
   input.value=answer;
  }finally{
   busy=false;
   if(s===serial&&!done){
    updateReplyControls();
   }
  }
 }
 const send=btn('Отправить Пику',sendArgument,true);
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();sendArgument()}
 });
 composer.append(choices);
 const free=el('details',undefined,'pik-free');
 micField(input,actions,{beforeStart:()=>{player.pause();speechCancel()}});
 actions.append(send);
 free.append(el('summary','Ответить голосом или текстом'),input,actions,status);
 composer.append(free);
 message('pik',b.claim,thread);
 thread.append(helpRow,messages);
 controls.append(thread,composer);
 const dev=el('details',undefined,'dev-only');
 const manual=el('textarea');
 manual.className='json';
 manual.placeholder='JSON ответа модели';
 const capturePrompt=()=>{
  const answer=input.value.trim();
  assert(answer,'Напиши аргумент.');
  return DATA.prompts.debate+'\nСХЕМА:\n'+pretty(DATA.debateSchema)+'\nКОНТЕКСТ:\n'
   +pretty({claim:b.claim,question:b.prompt,facts:b.facts,history:dialogTurns,answer});
 };
 dev.append(el('summary','Ручной режим разработчика'),btn('Скопировать запрос GigaChat',()=>guard(()=>{
  const prompt=capturePrompt();
  $('prompt').value=prompt;
  $('editorDetails').open=true;
  copyText(prompt);
 })),manual,btn('Проверить JSON ответа',()=>guard(()=>{
  if(done||busy||attempts>=3)return;
  const answer=input.value.trim();
  assert(answer,'Напиши аргумент.');
  const reply=JSON.parse(manual.value);
  validateDebate(reply,b);
  attempts++;
  message('student',answer);
  message('pik',reply.line);
  dialogTurns.push({answer,reaction:reply.line,verdict:reply.verdict});
  reaction(reply);
  if(reply.verdict==='accepted')finishChat('Аргумент отмечен вручную.','manual');
  else input.value='';
 })));
 controls.append(dev);
 assist.hidden=true;
 cat(b.claim,'uncertain',b.prompt);
}
}
function copyText(t){if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(()=>notice('Скопировано.')).catch(()=>notice('Выдели текст и скопируй Ctrl+C.'));else{let q=$('prompt');q.focus();q.select();try{document.execCommand('copy')}catch{}notice('Текст выделен; Ctrl+C для копирования.')}}
async function ask(prompt,kind){let r=await fetch(apiRoot+'/api/ask',{credentials:'include',signal:AbortSignal.timeout(50000),method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt,kind})});let d=await r.json();if(!r.ok)throw Error(d.error||'HTTP '+r.status);return d.content}
function install(e,i=0){validateEpisode(e);episode=e;diagnosticResult=null;logs=[];eligible=false;cardResult=null;show(Math.min(i,e.beats.length-1),false);notice('JSON проверен. Содержание должен утвердить преподаватель.')}
function change(fn){guard(()=>{let e=copy(episode),i=fn(e);install(e,i)})}
function uniqueBlock(b,e){b=copy(b);let base=b.id.slice(0,25),i=1;while(e.beats.some(x=>x.id===b.id))b.id=base+'_'+i++;if(b.type==='scene')b.scene.id=b.id;return b}
DATA.episodes.forEach((e,i)=>$('episodeSelect').append(opt(String(i),e.title)));lib.forEach((l,i)=>$('library').append(opt(String(i),l.label)));$('episodeSelect').onchange=()=>{install(copy(DATA.episodes[+$('episodeSelect').value]));showDiagnosis()};$('start').onclick=showDiagnosis;$('existingCard').onclick=()=>{diagnosticResult={route:'existing_card',scope:'local_demo_not_server'};startRun()};$('play').onclick=()=>player.play();$('pause').onclick=()=>{player.pause();speechCancel()};$('seek').oninput=()=>{eligible=false;player.pause();speechCancel();player.seek(player.scene.durationMs*+$('seek').value/1000)};$('next').onclick=()=>{eligible=false;running=false;advance()};$('quietCamera').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;player.quietCamera=$('quietCamera').checked;$('quietCamera').onchange=()=>{player.quietCamera=$('quietCamera').checked;player.seek(player.time)};$('voice').onchange=()=>{if(!$('voice').checked)speechCancel()};$('up').onclick=()=>change(e=>{[e.beats[index-1],e.beats[index]]=[e.beats[index],e.beats[index-1]];return index-1});$('down').onclick=()=>change(e=>{[e.beats[index+1],e.beats[index]]=[e.beats[index],e.beats[index+1]];return index+1});$('delete').onclick=()=>change(e=>{e.beats.splice(index,1);return Math.max(0,index-1)});$('insert').onclick=()=>change(e=>{let i=Math.min(index+1,e.beats.length-1);e.beats.splice(i,0,uniqueBlock(lib[+$('library').value].block,e));return i});$('apply').onclick=()=>change(e=>{let b=JSON.parse($('edit').value);validateBeat(b);e.beats[index]=b;return index});$('add').onclick=()=>change(e=>{let b=JSON.parse($('edit').value);validateBeat(b);let i=Math.min(index+1,e.beats.length-1);e.beats.splice(i,0,uniqueBlock(b,e));return i});$('applyFull').onclick=()=>guard(()=>install(JSON.parse($('full').value)));$('file').onchange=async()=>{try{let f=$('file').files[0];if(!f)return;assert(f.size<=2e6,'Файл слишком большой');install(JSON.parse(await f.text()))}catch(e){notice(e.message,true)}$('file').value=''};$('export').onclick=()=>guard(()=>{validateEpisode(episode);let url=URL.createObjectURL(new Blob([pretty(episode)],{type:'application/json'}));let a=el('a');a.href=url;a.download=episode.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)});
const teacher=()=>{let t=$('newTopic').value.trim(),g=$('newGrade').value.trim(),m=$('materials').value.trim();assert(t&&g&&m,'Заполни тему, класс и проверенные материалы / цель.');let problem=$('originalTask').value.trim(),answer=$('studentAnswer').value.trim(),expected=$('expectedAnswer').value.trim(),cardId=$('errorId').value.trim();assert(id(cardId)&&problem&&answer&&expected,'Заполни ID карточки, исходное задание, ответ ученика и эталон.');return pretty({errorCardId:cardId,topic:t,grade:g,originalTask:problem,studentAnswer:answer,expectedAnswer:expected,materials:m,diagnosisStatus:'hypothesis'})};$('planPrompt').onclick=()=>guard(()=>{$('prompt').value=DATA.prompts.master+'\nВХОД:\n'+teacher()+'\nВерни сначала план 6–12 блоков, не JSON эпизода. Покажи где доказательства, спор и перенос. Не выдумывай факты.';notice('Промпт плана готов.')});$('episodePrompt').onclick=()=>guard(()=>{$('prompt').value=DATA.prompts.master+'\nВХОД:\n'+teacher()+'\nКАТАЛОГ:\n'+pretty(DATA.compact)+'\nСХЕМА ЭПИЗОДА:\n'+pretty(DATA.episodeSchema)+'\nВерни один JSON эпизода 2.0. Сохрани ID карточки и оригинальные данные. Последняя проверка предпоследняя и не повторяет исходное задание. Диагноз гипотеза до проверки учителем.';notice('Промпт персональной серии готов.')});$('blockPrompt').onclick=()=>guard(()=>{$('prompt').value=DATA.prompts.master+'\nВХОД:\n'+teacher()+'\nКОНТЕКСТ ЭПИЗОДА:\n'+pretty({title:episode.title,goal:episode.goal,previous:episode.beats[index-1]?beatTitle(episode.beats[index-1]):null,next:episode.beats[index+1]?beatTitle(episode.beats[index+1]):null,replace:episode.beats[index]})+'\nКАТАЛОГ:\n'+pretty(DATA.compact)+'\nСХЕМА ОДНОГО БЛОКА:\n'+pretty(DATA.episodeSchema.properties.beats.items)+'\nСоздай один блок того же типа, что replace, с тем же ID, только JSON. Если это scene, соблюдай схему и возможности рига.';notice('Промпт блока готов.')});$('copyPrompt').onclick=()=>copyText($('prompt').value);$('useResponse').onclick=()=>guard(()=>{let b=JSON.parse($('prompt').value);if(b.beats){validateEpisode(b);$('full').value=pretty(b);notice('JSON эпизода перенесён в редактор метаданных. Нажми «Проверить и загрузить эпизод».')}else{validateBeat(b);$('edit').value=pretty(b);notice('JSON блока перенесён. Проверь и замени или добавь.')}});$('sendPrompt').onclick=async()=>{try{assert(api,'Токен не настроен. Используй копирование промпта.');assert($('prompt').value.trim(),'Нет промпта.');if(!confirm('Отправить содержимое поля в GigaChat?'))return;$('sendPrompt').disabled=true;notice('Запрос к GigaChat…');$('prompt').value=await ask($('prompt').value,'generation');notice('Ответ получен. Проверь и импортируй JSON, если это блок.')}catch(e){notice(e.message,true)}finally{$('sendPrompt').disabled=!api}};
$('variantCard').onclick=async()=>{try{let c={id:$('errorId').value.trim(),originalTask:$('originalTask').value.trim(),studentAnswer:$('studentAnswer').value.trim(),diagnosis:'Рабочая гипотеза: требуется проверка сравнения долей.',selectedRelation:'?'};let e=fractionEpisodeFromCard(c);if(api&&confirm('Подобрать короткие реплики и камеру через GigaChat? Данные карточки будут переданы модели.')){try{let p=DATA.prompts.variant+'\n'+pretty({errorCard:e.errorCard,math:crossPair(fractionPair(e))});let r=JSON.parse(await ask(p,'variant'));e=fractionEpisodeFromCard(c,r)}catch(err){notice('ИИ недоступен. Использован проверяемый шаблон.',true)}}install(e);notice('Вариация собрана. Проверь сценарий и математический эталон.');}catch(e){notice(e.message,true)}};
$('sendPrompt').disabled=true;if(apiRoot)fetch(apiRoot+'/api/status',{credentials:'include'}).then(r=>r.json()).then(d=>{api=d.configured===true;$('apiState').textContent=api?'Токен задан · API не проверен':'Автономный режим';$('sendPrompt').disabled=!api||d.role!=='teacher';if(api&&document.querySelector('#task .consent'))document.querySelector('#task .consent').hidden=false}).catch(()=>{});
window.MirrorStudio={validateDiagnosis33,projectDebate33,mechanic33,routeEpisode33,parsePair33,history:()=>copy(hist33),fractionEpisodeFromCard,fractionVariant,normalTask,transferQuestion,getEpisode:()=>copy(episode),getDiagnostic:()=>copy(diagnosticResult),getResult:()=>copy(cardResult),validateEpisode,validateBeat,validateDebate,episodes:DATA.episodes,preview:i=>{eligible=false;show(i,false)}};$('voicePack').onchange=async()=>{try{let f=$('voicePack').files[0];if(!f)return;assert(f.size<=27000000,'Аудиопакет слишком большой');let n=loadVoicePack(JSON.parse(await f.text()));notice('Загружено записей: '+n);$('voice').checked=true}catch(e){notice(e.message,true)}$('voicePack').value=''};$('modeToggle').onclick=()=>{let d=document.body.classList.toggle('developer');$('modeToggle').textContent=d?'Режим ученика':'Редактор';if(d)eligible=false};$('history33').onclick=historyPanel33;show(0,false);
