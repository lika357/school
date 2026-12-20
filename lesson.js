const n=Number(params.get('lesson')??1)
const num=[0,1,2].includes(n)?n:1
let publishedVoiceActive=false
$('episodeSelect').value=String(num)
for(const h of hist33)if(Array.isArray(h?.attemptKeys))for(const k of h.attemptKeys)learnerTransferSeen.add(k)
function boot(){
 if(params.get('demo')==='pizza'){openGeneratedLesson(juryPizzaLesson());return}
 if(params.has('voiceLesson')){void openVoicedLesson(params.get('voiceLesson'));return}
 if(params.has('task')||location.hash.startsWith('#task=')){openGeneratedLesson();return}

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

async function openVoicedLesson(reference){
 const taskRoot=$('task');
 $('stage').hidden=$('controls').hidden=true;
 taskRoot.hidden=false;
 $('now').textContent='Загружаем урок';
 taskRoot.replaceChildren(el('p','Получаем сценарий и записи героев…','muted'));
 try{
  const [id,commit]=reference.split('.');
  const local=['127.0.0.1','localhost'].includes(location.hostname);
  if(!/^[a-f0-9]{32}$/.test(id)||reference.split('.').length>2||
     (commit?!/^[a-f0-9]{40}$/.test(commit):!local))throw Error('Неверная ссылка.');
  const url=commit?'https://raw.githubusercontent.com/lika357/school/'+commit+'/'+id+'.json':
   '/api/lesson-voice/'+id;
  const response=await fetch(url,{signal:AbortSignal.timeout(18000),credentials:'omit'});
  if(!response.ok||Number(response.headers.get('Content-Length'))>8*1024*1024)throw Error('Урок недоступен.');
  const body=await response.text();
  if(body.length>8*1024*1024)throw Error('Аудиопакет слишком большой.');
  const pack=JSON.parse(body);
  if(!MirrorDraft.valid(pack.lesson,true)||!pack.clips?.length)throw Error('Урок неполный.');
  loadVoicePack({version:pack.version,clips:pack.clips},true);
  publishedVoiceActive=true;
  openGeneratedLesson(pack.lesson);
 }catch{
  $('now').textContent='Урок не открылся';
  taskRoot.replaceChildren(el('p','Не удалось загрузить урок и озвучку. Проверьте подключение и повторите попытку.'),
   btn('Повторить',()=>void openVoicedLesson(reference),true));
 }
}

let answerGroupId=0;
function answerCards(title,options){
 const choices=el('fieldset',undefined,'lesson-choices');
 const name='lesson-answer-'+(++answerGroupId);
 choices.tabIndex=-1;
 choices.append(el('legend',title));
 for(const [value,label] of options){
  const card=el('label',undefined,'lesson-choice');
  const radio=el('input');
  Object.assign(radio,{type:'radio',name,value});
  card.append(radio,el('span',label));
  choices.append(card);
 }
 Object.defineProperty(choices,'value',{get:()=>choices.querySelector('input:checked')?.value??''});
 return choices;
}

function juryPizzaLesson(){
 const line=(speaker,text,emotion='curious',motion='speak')=>({speaker,line:text,emotion,motion,camera:'speaker'});
 return {
  title:'Пик и спорные порции',prop:'pizza',
  question:'Две пиццы одинакового размера. У Пика 3/8 пиццы, у Леи 2/4. У кого порция больше?',
  answer:'У Леи.',explanation:'Две четверти — это четыре восьмых. Четыре одинаковых куска больше трёх.',
  prediction:{options:['У Пика.','У Леи.','Порции одинаковые.'],correct:1},
  scenes:[
   line('pik','У меня три куска, у Леи два. Кажется, я выиграл!','confident'),
   line('lea','Подожди. Наши куски разного размера. Разрежем каждую мою четверть пополам?'),
   line('mir','Одна четверть превращается в две восьмых. Размер порции остаётся прежним.','calm','point'),
   line('lea','У меня теперь четыре восьмых. У Пика три восьмых. Посмотри, у кого на один кусок больше.','joyful'),
   line('pik','Хитро! Кусков у Леи стало больше, а пиццы столько же. Теперь вижу, кто выиграл.','surprised','react'),
   line('mir','А теперь проверь тот же приём на двух одинаковых пирогах.','joyful')
  ],
  debate:{
   claim:'Три куска больше двух. Значит, моя порция больше.',
   options:['У Леи четыре восьмых, значит, её порция больше трёх восьмых Пика.','У Пика больше кусков, поэтому размер кусков можно не учитывать.','Пиццы одинакового размера, значит, любые порции равны.'],
   correct:0,hint:'Разрежь каждую четверть пополам. Что теперь можно сравнить?',
   counterQuestion:'Сколько восьмых получится из двух четвертей?'
  },
  routes:[
   {choice:0,observation:'Посмотри на размер куска. Четверть больше одной восьмой.',
    explanation:'Две четверти — это четыре восьмых. Четыре одинаковых куска больше трёх.'},
   {choice:2,observation:'Пиццы одинаковые, но мы взяли разные доли. Сравним куски одного размера.',
    explanation:'У Леи четыре восьмых, у Пика три. Порция Леи на одну восьмую больше.'}
  ],
  check:{
   question:'Два одинаковых пирога. Слева 1/2 пирога, справа 3/8. Где порция больше?',
   options:['Слева.','Справа.','Порции одинаковые.'],correct:0,
   hint:'Половина пирога — это четыре восьмых.',
   explanation:'Слева четыре восьмых, справа три. Значит, слева порция больше.'
  }
 };
}

function speakAnswerVerdict(correct){
 if(!$('voice').checked)return;
 stopMic();
 speechCancel();
 const clip=correct?'correct':'incorrect';
 const audio=new Audio('voice-clips/pik-verdict-'+clip+'.mp3');
 recordedAudio=audio;
 const release=()=>{if(recordedAudio===audio)recordedAudio=null};
 audio.addEventListener('ended',release,{once:true});
 audio.play().catch(release);
}

function openGeneratedLesson(data){
 let draft=data??JSON.parse(params.get('task')??decodeURIComponent(location.hash.slice(6)));
 if(draft?.title==='Закон отражения сил'&&draft.question?.startsWith('Как ты думаешь, куда полетит мяч, если ударить по нему сильно снизу вверх')){
  const corrected=JSON.parse($('verified-ball-lesson').textContent);
  if(corrected)draft=corrected;
 }
 if(!MirrorDraft.valid(draft))throw Error('Ссылка на урок неполная. Попросите учителя скопировать её заново.');

 const positions={mir:215,pik:480,lea:745};
 const cameras={mir:'left',pik:'pik',lea:'right'};
 const emotions={confident:'confident',curious:'think',surprised:'surprise',joyful:'joy',skeptical:'skeptic',calm:'neutral'};
 const motion={speak:'explain',point:'point_right',step:'walk_a',react:'shock',cheer:'celebrate'};
 const pikMotion={speak:'idle',point:'crouch',step:'walk_a',react:'jump',cheer:'celebrate'};
 const allowedProps=['lamp','beaker','ruler','magnet','book','map','cube','pizza','cart','magnifier'];
 const short=(value,limit)=>value.length>limit?value.slice(0,limit-1)+'…':value;

 function actorState(character,entry,at,number){
  const talking=entry?.speaker===character;
  const hasMotion=Object.hasOwn(motion,entry?.motion);
  const move=talking?(hasMotion?entry.motion:number===0?'react':number===2?'cheer':'speak'):null;
  const x=positions[character]+(move==='step'?(character==='lea'?-48:48):0);
  const emotion=talking?(Object.hasOwn(emotions,entry?.emotion)?emotions[entry.emotion]:number===2?'joy':'confident'):'focus';
  const fallback=character==='pik'?'crouch':'think';
  const pose=at===0?'idle':talking?(character==='pik'?pikMotion:motion)[move]:fallback;
  return {at,transition:at?320:0,x,y:move==='react'?425:440,scale:character==='pik'?.69:.73,
   facing:character==='lea'?-1:1,emotion,pose,mouth:'auto',look:[0,0]};
 }

 function makeScene(number,title,lines=draft.scenes.slice(number*2,number*2+2)){
  const captions=[];
  let time=140;
  for(const entry of lines){
   const end=time+Math.max(1650,entry.line.trim().length*73);
   captions.push({start:time,end,speaker:entry.speaker,text:entry.line.trim()});
   time=end+100;
  }
  const id='generated_scene_'+number;
  const hasProp=allowedProps.includes(draft.prop);
  const objects=hasProp?[{
   id:'clue',asset:draft.prop,layer:'behind',track:[
    {at:0,transition:0,x:370,y:405,scale:.39,rotation:0,opacity:number===0?.65:1},
    {at:captions[1].start,transition:370,x:595,y:405,scale:.54,rotation:number===1?-6:0,opacity:1}
   ]
  }]:[];
  const cameraFor=entry=>entry.camera==='wide'?'wide':entry.camera==='detail'&&hasProp?'evidence':cameras[entry.speaker];
  const scene={version:'1.0',id,title,durationMs:time,background:['classroom','lab','workshop'][number],captions,objects,
   camera:[{at:0,transition:0,preset:'wide'},...captions.map((c,i)=>({at:c.start,transition:320,preset:cameraFor(lines[i])}))],
   actors:Object.keys(positions).map(character=>({id:character,character,
    track:[actorState(character,null,0,number),...captions.map((caption,i)=>actorState(character,lines[i],caption.start,number))]
   }))};
  MirrorVisual.validateScene(scene,DATA.catalog);
  return {type:'scene',id,scene,notes:''};
 }

 const first=makeScene(0,'Завязка'),second=makeScene(1,'Почему так?'),third=makeScene(2,'Вывод');
 const legacyArgument=short(draft.explanation,170);
 const savedProof=draft.debate;
 const proof=MirrorDraft.hasEvidence(savedProof?.options[savedProof.correct])?savedProof:{
  claim:draft.scenes.find(line=>line.speaker==='pik')?.line||'Кажется, моя первая догадка была верной. Что показала сцена?',
  hint:'Вспомни, что изменилось в сцене и какое наблюдение проверяет мою догадку.',
  counterQuestion:'Какое наблюдение из сцены доказывает твой ответ?',
  options:['Соглашаюсь, потому что Пик был уверен.',legacyArgument,'Одной догадки достаточно и проверять её не нужно.'],correct:1
 };
 const debate={type:'debate',id:'generated_debate',title:'Поговорим с Пиком',
  prompt:'Какой факт поможет убедить Пика?',claim:proof.claim,hint:proof.hint,
  counterQuestion:proof.counterQuestion,proofOptions:proof.options,proofCorrect:proof.correct,
  proofSuccess:short(draft.explanation,200),facts:[short(draft.answer,240),short(draft.explanation,450)],
  example:short(draft.explanation,700)
 };
 validateBeat(debate);
 const firstQuestion={id:'generated_prediction',type:'choice',title:'Твоя версия',prompt:draft.question};
 const finalQuestion={id:'generated_review',type:'choice',title:'Последняя миссия',prompt:draft.check?.question??draft.answer};
 episode={...copy(DATA.episodes[1]),id:'generated_lesson',title:draft.title,summary:draft.explanation,
  subject:'Авторский урок',grade:'школьный',goal:short(draft.question,160),
  beats:[firstQuestion,first,second,debate,finalQuestion,third]};
 episode.errorCard={...episode.errorCard,id:'generated_error',skill:'Объяснение и самопроверка',
  originalTask:short(draft.question,700),expectedAnswer:short(draft.answer,700),transferBeatId:'generated_review'};
 const renderSharedTask=task;
 let fastTrack=false;


 function showGenerated(id,autoplay=false){
  show(episode.beats.findIndex(beat=>beat.id===id),autoplay);
  if(id==='generated_prediction'||fastTrack){
   $('stage').hidden=true;
   $('controls').hidden=true;
  }
 }

 function isBranchLine(entry){
  return entry&&Object.hasOwn(positions,entry.speaker)&&typeof entry.line==='string'&&entry.line.trim()&&entry.line.length<=160;
 }

 async function playPersonalStory(choice,explanation,button){
  const current=serial;
  fastTrack=false;
  const branch=Array.isArray(draft.routes)&&draft.routes.find(item=>
   item?.choice===choice&&Array.isArray(item.scenes)&&item.scenes.length===4&&item.scenes.every(isBranchLine));
  let lines=branch?.scenes;
  const shortBranch=Array.isArray(draft.routes)&&draft.routes.find(item=>
   item?.choice===choice&&typeof item.observation==='string'&&typeof item.explanation==='string');
  if(!lines&&Number.isInteger(choice)){
   const wrong=short(draft.prediction.options[choice],76);
   const detail=shortBranch?[
    {speaker:'lea',line:shortBranch.observation,emotion:'curious',motion:'point',camera:'detail'},
    {speaker:'mir',line:shortBranch.explanation,emotion:'calm',motion:'speak',camera:'speaker'}
   ]:draft.scenes.slice(2,4);
   lines=[{speaker:'pik',line:'Ты выбрал: «'+wrong+'». Проверим эту догадку.',emotion:'curious',motion:'react',camera:'wide'},
    draft.scenes[1],...detail];
  }
  if(lines&&Number.isInteger(choice)&&apiRoot&&api&&!publishedVoiceActive){
   button.disabled=true;
   button.textContent='Готовим объяснение…';
   try{
    const response=await fetch(apiRoot+'/api/ask',{
     method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(6500),
     body:JSON.stringify({kind:'lesson_adapt',prompt:JSON.stringify({
      question:draft.question,selected:draft.prediction.options[choice],answer:draft.answer,facts:draft.explanation,
      explanation:explanation.slice(0,600)
     })})
    });
    if(response.ok){
     const result=JSON.parse((await response.json()).content);
     if(typeof result.observation==='string'&&result.observation.trim()&&result.observation.length<=160&&
        typeof result.explanation==='string'&&result.explanation.trim()&&result.explanation.length<=160){
      lines=[...lines.slice(0,2),
       {speaker:'lea',line:result.observation,emotion:'curious',motion:'point',camera:'detail'},
       {speaker:'mir',line:result.explanation,emotion:'calm',motion:'speak',camera:'speaker'}];
     }
    }
   }catch{}
  }
  if(current!==serial)return;
  episode.beats[1]=lines?makeScene(0,'Твоя догадка',lines.slice(0,2)):first;
  episode.beats[2]=lines?makeScene(1,'Что показала проверка',lines.slice(2,4)):second;
  showGenerated('generated_scene_0',true);
 }
 function generatedChoice(root,question,initial){
  const choices=answerCards('Твой ответ',[
   ...question.options.map((label,i)=>[String(i),label]),['unsure','Не знаю']
  ]);
  root.append(choices);
  const output=el('p','','feedback');
  output.setAttribute('role','status');
  const buttons=el('div',undefined,'inline');
  const helpText=el('p',question.hint||'Вспомни, что герои заметили в предыдущей сцене.','evidence');
  helpText.hidden=true;
  let argument=null;
  if(initial){
   const details=el('details');
   argument=el('textarea');
   argument.placeholder='Почему ты так думаешь?';
   argument.maxLength=600;
   details.append(el('summary','Объяснить своими словами'),argument);
   micField(argument,details);
   root.append(details);
  }
  const check=btn('Проверить',()=>{
   const selected=choices.querySelector('input:checked');
   if(!selected){output.textContent='Выбери вариант ответа.';choices.querySelector('input').focus();return;}
   if(initial){
    const choice=selected.value==='unsure'?null:Number(selected.value);
    const correct=choice===question.correct;
    const explanation=argument.value.trim();
    logs.push({id:'generated_prediction',mode:'prediction',detail:choice===null?'Не знаю':question.options[choice]});
    output.className='feedback verdict '+(correct?'correct':choice===null?'uncertain':'incorrect');
    output.textContent=correct?'Верно! '+draft.explanation:
     choice===null?'Разберём вопрос вместе с Пиком.':'Пока неверно. Пик покажет, где твоя догадка расходится с результатом.';
    choices.disabled=true;
    const next=btn(correct?'К следующему вопросу':'Посмотреть разбор',()=>{
     if(correct){fastTrack=true;showGenerated('generated_review');}
     else void playPersonalStory(choice,explanation,next);
    },true);
    buttons.replaceChildren(next);
    if(correct&&params.get('demo')==='pizza'){
     const watch=btn('Посмотреть опыт с Пиком',()=>void playPersonalStory(null,'',watch));
     buttons.append(watch);
    }
    if(choice!==null)speakAnswerVerdict(correct);
    next.focus();
    return;
   }
   if(selected.value==='unsure'){
    if(fastTrack)void playPersonalStory(null,'',check);
    else{
     helpText.hidden=false;
     output.className='feedback';
     output.textContent='Посмотри подсказку и попробуй ещё раз.';
     reaction({speaker:'lea',line:short(helpText.textContent,230),verdict:'partial',camera:'right',emotion:'focus',reason:'Подсказка к проверке'});
    }
    return;
   }
   const correct=Number(selected.value)===question.correct;
   output.className='feedback verdict '+(correct?'correct':'incorrect');
   output.textContent=correct?'Верно! '+question.explanation:'Пока неверно. Попробуй другой вариант. '+question.hint;
   if(correct){
    choices.disabled=true;
    buttons.replaceChildren(fastTrack?btn('Завершить урок',finish,true):btn('Посмотреть финал',advance,true));
   }else{
    if(fastTrack&&!buttons.lastElementChild.classList.contains('watch-lesson')){
     const watch=btn('Разобраться с Пиком',()=>void playPersonalStory(null,'',watch));
     watch.classList.add('watch-lesson');buttons.append(watch);
    }
   }
   speakAnswerVerdict(correct);
  },true);
  if(!initial)root.append(btn('Показать подсказку',()=>{
   helpText.hidden=!helpText.hidden;
   if(!helpText.hidden)reaction({speaker:'lea',line:short(helpText.textContent,230),verdict:'partial',camera:'right',emotion:'focus',reason:'Подсказка'});
  }),helpText);
  buttons.append(check);
  root.append(output,buttons);
 }

 task=b=>{
  if(b.type==='debate'){
   renderSharedTask(b);
   if(params.get('demo')==='pizza'){
    const diagram=el('figure',undefined,'pizza-demo');
    diagram.setAttribute('aria-label','Порции после разрезания на восьмые');
    for(const [label,slices] of [['Пик · 3/8',3],['Лея · 4/8',4]]){
     const portion=el('div',undefined,'pizza-demo-portion');
     const pizza=el('span',undefined,'pizza-demo-disc');
     pizza.style.setProperty('--portion',slices*45+'deg');
     pizza.setAttribute('aria-hidden','true');
     portion.append(pizza,el('strong',label));
     diagram.append(portion);
    }
    $('task').prepend(diagram);
   }
   return;
  }
  const root=$('task');
  root.append(el('h3',b.title),el('p',b.prompt));
  if(b.id==='generated_review'&&fastTrack)root.append(el('p','Верно! Реши ещё один пример. Если справишься, урок завершится.','muted'));
  if(b.id==='generated_prediction'){
   if(draft.prediction){generatedChoice(root,draft.prediction,true);return;}
   root.append(btn('Посмотреть объяснение',()=>void playPersonalStory(null,'',root.querySelector('button')),true));
  }else if(draft.check)generatedChoice(root,draft.check,false);
  else root.append(el('p',draft.explanation),btn('Посмотреть финал',advance,true));
 };
 finish=()=>{
  speechCancel();player.pause();running=false;
  $('stage').hidden=$('controls').hidden=true;
  $('task').hidden=false;
  $('task').replaceChildren(el('h3','Урок завершён'),el('p',draft.explanation),
   btn('Посмотреть мультфильм',()=>void playPersonalStory(null,'',$('task').querySelector('button')),true));
 };
 $('stage').hidden=$('controls').hidden=true;
 $('task').hidden=false;
 logs=[];
 showGenerated('generated_prediction');
 $('now').textContent=draft.title;
}
try{boot()}catch(err){$('stage').hidden=$('controls').hidden=true;$('task').hidden=false;$('task').textContent=err.message;$('now').textContent='Не удалось открыть задание'}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#task='))location.reload()});
const juryStep=juryDemo?el('p',undefined,'jury-step'):null;
if(juryStep)$('now').before(juryStep);
function refreshUI(){
 $('topic').textContent=(previewOnly?'Предпросмотр · ':'')+episode.title
 $('steps').style.width=$('progress').style.width
 document.body.classList.toggle('film',!$('stage').hidden&&$('task').hidden)
 if(juryStep){
  const beat=episode.beats[index];
  juryStep.textContent=$('now').textContent==='Демоурок пройден'?'Демо для жюри · Готово':
   diagnosticActive?'1 из 4 · Первый вопрос':
   beat?.id===episode.errorCard.transferBeatId||index===episode.beats.length-1?'4 из 4 · Финальная задача':
   beat?.type==='debate'?'3 из 4 · Спор с Пиком':'2 из 4 · Опыт с пиццей';
 }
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
if(typeof presetVoices!=='undefined')for(const [key,url] of Object.entries(presetVoices))recordedVoice.set(key,url)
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
