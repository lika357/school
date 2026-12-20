/* MIRROR 3.3 — evidence-first routing, new transfer, honest local storage. */
const registry33 = Object.freeze({
  fraction:{match:e=>e.beats.some(b=>b.type==='fraction')&&e.errorCard.skill.includes('дроб'),probe:'fraction'},
  race:{match:e=>e.beats.some(b=>b.type==='race')&&e.errorCard.skill.includes('Ньютона')&&e.errorCard.originalTask===DATA.episodes.find(x=>x.id==='race').errorCard.originalTask,probe:'race'},
  history:{match:e=>e.beats.some(b=>b.type==='match')&&e.errorCard.skill.includes('исторические события')&&e.errorCard.originalTask===DATA.episodes.find(x=>x.id==='history').errorCard.originalTask,probe:'history'}
});
function mechanic33(e){return Object.keys(registry33).find(k=>registry33[k].match(e))||null}
function parsePair33(task){const a=[...String(task).matchAll(/(?<![\d.\-−])([0-9]+)\s*\/\s*([0-9]+)(?!\d|[.,]\d)/g)].map(m=>[+m[1],+m[2]]);assert(a.length===2&&a.every(([n,d])=>Number.isInteger(n)&&n>=0&&n<=d&&d>=2&&d<=12),'Поддерживаются ровно две дроби от 0 до 1, знаменатели 2–12. Автоматическая подстановка запрещена.');return a}
function supportedTransfer(e){let m=mechanic33(e);if(m==='fraction'){try{fractionPair(e)}catch{return false}}return !!m}
const cmp33=(p)=>crossPair(p).relation;
function text33(p){return p.map(x=>x.join('/')).join(' и ')}
function rel33(v){return String(v).trim().replace('＜','<').replace('＞','>')}
function number33(v){let s=String(v).trim().replace(',','.');return /^-?\d+(?:\.\d+)?$/.test(s)?Number(s):NaN}
function newPair33(original,seed=0){let a=original.flat().join('_'), rev=original.slice().reverse().flat().join('_');let all=[[[2,5],[3,8]],[[3,7],[4,9]],[[4,9],[3,7]],[[2,3],[4,6]],[[1,4],[2,9]],[[3,8],[4,10]],[[4,7],[5,9]],[[1,3],[2,5]],[[3,5],[5,8]],[[2,9],[1,4]]];for(let b=3;b<=12;b++)for(let d=2;d<=12;d++)for(let n=1;n<b;n++){let c=(n+seed*3)%(d-1)+1;all.push([[n,b],[c,d]])}all=all.filter(p=>![a,rev].includes(p.flat().join('_')));return all[seed%all.length]}
function finiteDecimal33(n,d){let gcd=(a,b)=>b?gcd(b,a%b):a;d/=gcd(n,d);while(d%2===0)d/=2;while(d%5===0)d/=5;return d===1}
function fracFields33(pair){let z=crossPair(pair);return {question:`Сравни ${text33(pair)}. Выбери верное сравнение с общим знаменателем.`,options:fractionAnswerOptions(pair,0),validate:vs=>{if(rel33(vs[0])!==z.relation)return false;let f=vs.slice(1).map(s=>String(s).trim().match(/^(\d{1,6})\s*\/\s*(\d{1,6})$/));if(f.every(Boolean)){let [a,b]=f.map(x=>[+x[1],+x[2]]);return a[1]>0&&a[1]===b[1]&&a[0]*z.b===z.a*a[1]&&b[0]*z.d===z.c*b[1]}let [a,b]=vs.slice(1).map(number33);return Number.isFinite(a)&&Number.isFinite(b)&&((a===z.l&&b===z.r)||(finiteDecimal33(z.a,z.b)&&finiteDecimal33(z.c,z.d)&&Math.abs(a*z.b-z.a)<1e-9&&Math.abs(b*z.d-z.c)<1e-9))},explain:`Например, ${z.a}/${z.b} = ${z.l}/${z.den}, ${z.c}/${z.d} = ${z.r}/${z.den}; ${z.l} ${z.relation} ${z.r}. Подходят и другие общие знаменатели, точные десятичные записи или перекрёстные произведения.`}}

function directPizzeria33(episode, strategy, pair, styled) {
  const openingBeat = episode.beats.find(beat => beat.id === 'f01');
  const opening = openingBeat.scene;
  const followup = episode.beats.find(beat => beat.id === 'f03').scene;
  const debate = episode.beats.find(beat => beat.type === 'debate');
  const numerator = strategy === 'numerator';
  const demonstration = text33(pair) === '3/8 и 2/4';
  const line = numerator
    ? 'Я посчитал свои кусочки. Их больше, значит моя порция больше!'
    : 'Внизу стоит число побольше. Значит, и кусочки крупнее!';
  const challenge = numerator ? 'Лея, зачем резать ещё раз? Кусков же станет больше!' : 'Постой! Моя долька правда влезает в твою?';
  const finalLine = numerator ? 'Разрежем те же куски пополам. Что стало с порцией?' : 'Наложим маленькую дольку на большую. Что заметишь?';

  opening.title = numerator ? 'Порция Пика' : 'Какая долька больше';
  if (!styled) {
    opening.captions[0].text = 'Пик! Вот наши порции.';
    opening.captions[1].text = 'Пиццы одинаковые. Сравним?';
  }
  opening.captions[2].text = line;
  opening.captions[3].text = finalLine;
  if (demonstration) openingBeat.id = opening.id = numerator ? 'f01_numerator' : 'f01_denominator';
  const pik = opening.actors.find(actor => actor.character === 'pik');
  pik.track.forEach(key => { key.mouth = 'auto'; });
  pik.track.find(key => key.at === 7400).emotion = numerator ? 'confident' : 'skeptic';
  const surprise = pik.track.find(key => key.at === 10400);
  surprise.emotion = 'surprise';
  surprise.pose = numerator ? 'shock' : 'crouch';
  const closeup = opening.camera.find(key => key.preset === 'evidence');
  closeup.transition = 420;
  followup.captions[0].text = numerator ? 'Кусков больше, а пиццы столько же.' : 'В четверть помещаются две восьмушки.';
  if (!demonstration) followup.captions[0].text = numerator ? 'Разрез меняет количество кусков, а не размер порции.' : 'У одинаковых целых чем больше частей, тем мельче каждая.';
  followup.captions[1].text = challenge;

  const shortShot = (scene, scale) => {
    const time = value => Math.round(value * scale);
    scene.durationMs = time(scene.durationMs);
    for (const track of [scene.camera, ...scene.actors.map(x=>x.track), ...scene.objects.map(x=>x.track)]) {
      let previous = -1;
      for (const key of track) {
        const start = key.at;
        key.at = Math.max(previous+1,time(start));
        key.transition = Math.max(0,time(start+key.transition)-key.at);
        previous = key.at;
      }
    }
    for (const actor of scene.objects) for (const link of actor.attachments || []) {
      link.from = time(link.from);
      link.to = time(link.to);
    }
    for (const caption of scene.captions) {
      caption.start = time(caption.start);
      caption.end = time(caption.end);
    }
  };
  shortShot(opening,.85);
  shortShot(followup,.76);

  const actual = cmp33(pair);
  const asserted = ['>','<','='].includes(episode.errorCard.studentAnswer) && episode.errorCard.studentAnswer !== actual
    ? episode.errorCard.studentAnswer : actual==='>'?'<':'>';
  debate.claim = demonstration
    ? (numerator ? 'У меня три кусочка, у тебя два. Я всё равно ставлю на три восьмых. Переубедишь меня?' : 'Восемь больше четырёх. Значит, восьмые крупнее четвертей. Чем докажешь обратное?')
    : 'Думаю, что '+pair[0].join('/')+' '+asserted+' '+pair[1].join('/')+'. '+line;
  debate.counterQuestion = challenge;
}


function fractionHelp33(strategy,pair){
 const sameExample=text33(pair)==='3/8 и 2/4';
 if(strategy==='denominator')return 'Представь одну и ту же пиццу на четырёх и на восьми гостей. Где каждому достанется больший кусок?';
 if(strategy==='foundation')return 'Сначала посчитай все равные кусочки. Затем посчитай, сколько кусочков взяли.';
 if(strategy==='equivalence')return 'Если разрезать выбранную порцию ещё раз, прибавится ли пицца?';
 return sameExample
  ?'Кусочки одного размера? Что будет, если каждую четверть разрезать пополам?'
  :'Сравни размер одного кусочка. Как сделать кусочки одинакового размера, чтобы сравнить их количество?';
}

function routeEpisode33(pair,answer,strategy,confidence,selected,style=null){let meta=DATA.strategies[strategy]||DATA.strategies.uncertain;let e=fractionVariant(pair,answer,meta.title,style,selected);e.errorCard.diagnosis=meta.title+'; '+meta.description;e.errorCard.diagnosisStatus='hypothesis';let [a,b]=pair,z=crossPair(pair),sc=e.beats[0].scene;
sc.title='Спор за последнюю пиццу';sc.captions[0].text='Пик, у нас осталось две порции!';sc.captions[1].text='Сначала решим, кому какая.';sc.captions[2].text='Мрр! Я выбираю по числу кусочков!';sc.captions[3].text='А размер кусочков? Проверим!';if(strategy==='denominator'){sc.captions[2].text='Чем больше число долей, тем лучше!';sc.captions[3].text='Разрежем одинаковые пиццы и сравним.'}if(strategy==='foundation'){sc.captions[2].text='А что вообще значит эта дробь?';sc.captions[3].text='Разделим целую пиццу на равные части.'}if(strategy==='equivalence'){sc.captions[2].text='Разрезали иначе — порция изменилась?';sc.captions[3].text='Проверим, изменилось ли количество еды.'}if(strategy==='uncertain'){sc.captions[2].text='Хочу выбрать порцию. Как их сравнить?';sc.captions[3].text='Пусть опыт решит наш спор.'}
let f=e.beats.find(x=>x.type==='fraction');f.hint=fractionHelp33(strategy,pair);f.prompt=`Пиццы одинакового размера. Слева выделено ${pair[0].join("/")} пиццы, справа — ${pair[1].join("/")}. Где пиццы больше?`;if(strategy==='foundation'||strategy==='equivalence'||(strategy==='denominator'&&text33(pair)!=='3/8 и 2/4')){let p= strategy==='foundation'?{prompt:'Пик режет целую пиццу на 6 равных частей и берёт две. Как записать его порцию?',options:['6/2','2/6','2/2'],correct:1,hint:'Внизу — число всех равных частей; вверху — число взятых.',success:'Две из шести равных частей — 2/6.'}:strategy==='denominator'?{prompt:'Две одинаковые пиццы. Одну делят на 3 равных части, другую на 7. Где одна доля больше?',options:['В пицце на 7 частей','В пицце на 3 части','Они равны'],correct:1,hint:'При делении одного и того же целого на большее число равных частей каждая часть меньше.',success:'Одна треть больше одной седьмой.'}:{prompt:'Пиццу разделили на 4 части, а затем каждую часть ещё пополам. Изменилось ли количество пиццы в выбранных двух четвертях?',options:['Да, стало меньше','Да, стало больше','Нет, две четверти стали четырьмя восьмыми'],correct:2,hint:'Разрез не добавляет и не убирает пиццу.',success:'Одинаковая порция может иметь разные записи.'};e.beats.splice(1,0,{type:'choice',id:'f_pre_'+strategy,title:'Маленький опыт',...p});}
let d=e.beats.find(x=>x.type==='debate');d.claim=`Мрр! ${d.claim.replace(/^Мрр!\s*/, '')}`;d.hint=fractionHelp33(strategy,pair);d.counterQuestion=strategy==='denominator'?'Если долей больше, каждая больше или меньше? Как это влияет на всю порцию?':strategy==='foundation'?'Сколько равных частей во всём целом и сколько мы взяли?':'Как точно сравнить порции, не глядя только на число кусочков?';if(style)applyDirection(e,style);if(strategy==='numerator'||strategy==='denominator')directPizzeria33(e,strategy,pair,style);validateEpisode(e);return e;}
let variantIndex33=0, diagnosisRun33=0, skillPass33=0, reviewMode33=null;const STORE33='mirror_learning_history_33';let hist33=[];try{let raw=localStorage.getItem(STORE33);let val=JSON.parse(raw||'[]');if(Array.isArray(val))hist33=val.slice(-100)}catch{};const serverHistory33=false;function persist33(){try{localStorage.setItem(STORE33,JSON.stringify(hist33))}catch{$('topic').textContent='Не удалось сохранить результат в браузере'}}function saveHist33(entry){if(previewOnly||document.body.classList.contains('developer'))return;hist33.push(entry);hist33=hist33.slice(-100);persist33()}
function showDiagnosis(){resetStep();activeCard=null;const probes=[];let m=mechanic33(episode);if(!m){stopMic();serial++;player.pause();speechCancel();running=false;eligible=false;diagnosticActive=true;$('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('task').replaceChildren(el('h3','Нет проверенного диагностического модуля'),el('p','Эту импортированную серию можно просмотреть в Studio. Автоматически подтверждать навык нельзя.'));return}stopMic();serial++;diagnosisRun33++;let stamp=diagnosisRun33;player.pause();speechCancel();running=false;eligible=false;cardResult=null;diagnosticResult=null;diagnosticActive=true;reviewMode33=null;$('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('progress').style.width='0%';$('now').textContent='Сначала реши задачу';$('cardState').textContent='Диагностика';let root=$('task');root.replaceChildren();let original=copy(episode),pair,z;if(m==='fraction'){try{pair=fractionPair(original);z=crossPair(pair)}catch(e){root.append(el('h3','Задание не поддерживается'),el('p',e.message));return}}
const question=m==='fraction'?`Какая дробь больше: ${text33(pair)}?` : m==='race'?'При одинаковой постоянной результирующей силе какая тележка разгоняется быстрее: 3 кг или 6 кг?':'Какой год Ледового побоища? Это то же событие, что Невская битва?';let labels=m==='fraction'?[`${pair[0].join('/')} больше`,`${pair[1].join('/')} больше`,'Равны','Не знаю']:m==='race'?['Тележка 6 кг','Тележка 3 кг','Одинаковое ускорение','Не знаю']:['1240 год, одно событие','1242 год, разные события','1242 год, одно событие','Не знаю'];let correct=m==='fraction'?(z.relation==='>'?0:z.relation==='<'?1:2):1;let chosen=null;let options=el('div',undefined,'opts opening-answers');root.append(el('h3',question),el('p','Выбери один ответ и нажми «Проверить ответ». Если сомневаешься, выбери «Не знаю».','muted'),options);labels.forEach((v,i)=>{const option=btn(v,()=>{chosen=i;[...options.children].forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)))});option.setAttribute('aria-pressed','false');options.append(option);});let reason=el('textarea');reason.placeholder='Например, я сравнил размеры кусочков.';reason.maxLength=1200;reason.setAttribute('aria-label','Объяснение ответа');const explanation=el('details');explanation.append(el('summary','Объяснить своими словами'),reason);if(!juryDemo){micField(reason,explanation);root.append(explanation);}
let feedback=el('div','','feedback');feedback.setAttribute('role','status');root.append(feedback);let follow=el('div',undefined,'fields');root.append(follow);let submit=btn('Проверить ответ',()=>{void decide()},true);root.append(submit);
function pageStep(title){
 stopMic();root.replaceChildren(feedback,follow);follow.replaceChildren();$('now').textContent=title;resetStep()
}
function fb(kind,s){feedback.className='feedback verdict '+kind;feedback.textContent=s}
function lock(){submit.disabled=true;reason.disabled=true;options.querySelectorAll('button').forEach(x=>x.disabled=true)}
function nextTopic(){let n=(Number($('episodeSelect').value)+1)%DATA.episodes.length;$('episodeSelect').value=String(n);install(copy(DATA.episodes[n]));showDiagnosis()}
function mastered(msg){pageStep('Задача решена');saveHist33(makeRecord(original,labels[chosen],probes,'mastered'));diagnosticResult={...diagnosticResult,route:'next_task',verdict:'correct',confidence:'confirmed_by_probe'};fb('correct','✓ Верно! '+msg+' Мультфильм не нужен.');follow.replaceChildren(btn('Следующее задание',nextTopic,true));$('cardState').textContent='Навык подтверждён в диагностике';$('progress').style.width='100%'}
function formProbe(q,cb){
 pageStep('Проверка идеи');
 follow.append(el('h3',q.question));
 const select=transferField33(follow,q);
 function submit(skip){
  if(!skip&&!select.value){
   fb('uncertain','Выбери вариант ответа.');
   select.focus();
   return;
  }
  go.disabled=skipButton.disabled=select.disabled=true;
  const values=skip?[]:q.options[Number(select.value)];
  const correct=!skip&&q.validate(values);
  probes.push({question:q.question,correct,...(skip?{skipped:true}:{})});
  cb(correct,values);
  if(!skip){
   const prefix=correct?'Верно!':'Пока неверно.';
   if(!/^✓?\s*Верно!|^Пока неверно\./.test(feedback.textContent))fb(correct?'correct':'incorrect',prefix+' '+feedback.textContent);
   speakAnswerVerdict(correct);
  }
 }
 const go=btn('Проверить ответ',()=>submit(false),true);
 const skipButton=btn('Не знаю',()=>submit(true));
 follow.append(go,skipButton);
}
async function launch(strategy,confidence){if(stamp!==diagnosisRun33)return;pageStep('Твой разбор');let meta=DATA.strategies[strategy]||DATA.strategies.uncertain;diagnosticResult={...diagnosticResult,route:'matched_error_card',strategy,confidence,method:meta.method,generation:'local_template',scope:'local_demo_not_server'};let e=original;if(m==='fraction'){let selected=chosen===0?'>':chosen===1?'<':chosen===2?'=':'?';e=routeEpisode33(pair,labels[chosen],strategy,confidence,selected);if(api){fb('pending','Подбираем постановку истории…');try{let style=JSON.parse(await ask(DATA.prompts.variant+'\n'+pretty({errorCard:e.errorCard,math:z,strategy,method:meta.method}),'variant'));if(stamp!==diagnosisRun33||!diagnosticActive)return;e=routeEpisode33(pair,labels[chosen],strategy,confidence,selected,style);diagnosticResult.generation='gigachat_direction'}catch{if(stamp!==diagnosisRun33||!diagnosticActive)return;diagnosticResult.generation='local_template_fallback'}}}else{e=copy(original);e.errorCard.studentAnswer=labels[chosen];e.errorCard.diagnosis=confidence==='confirmed_by_probe'?'Подтверждена проверяемая ошибка в уточнении.':'Причина пока не установлена; проверим базовую модель.';e.errorCard.diagnosisStatus='hypothesis'}if(stamp!==diagnosisRun33||!diagnosticActive)return;if(m!=='fraction'&&api){
 fb('pending','Пик готовит твою серию…')
 try{
 const style=JSON.parse(await ask(pretty({errorCard:e.errorCard,math:{topic:e.title,opening:e.beats[0].scene.captions,ending:e.beats.at(-1).scene.captions.at(-1)}}),'variant'))
 let candidate=copy(e);applyDirection(candidate,style);validateEpisode(candidate);e=candidate;diagnosticResult.generation='gigachat_direction'
 }catch{diagnosticResult.generation='local_template_fallback'}
 if(stamp!==diagnosisRun33||!diagnosticActive)return
}
episode=e;diagnosticResult.cardId=e.errorCard.id;activeCard=makeRecord(e,labels[chosen],probes,'open');saveHist33(activeCard);fb('partial',m==='fraction'?'Пик подготовил сцену по твоему ответу.':m==='race'?'Сравним две тележки. Чтобы увидеть влияние массы, надо оставить силу одинаковой.':'Один князь и две битвы. Сопоставим место и год каждой битвы, чтобы отличить их друг от друга.');follow.replaceChildren(el('h3',e.title),btn('Разобраться с Пиком',startRun,true))
if(diagnosticResult.generation==='local_template_fallback')follow.append(el('small','Ответ ИИ не прошёл проверку или недоступен. Используем готовую серию.'))
if(diagnosticResult.generation==='gigachat_direction')follow.append(el('small','Реплики подобрал GigaChat.'))
;$('cardState').textContent='Карточка открыта';}
function clarify(){
 if(m!=='fraction'){
  const q=m==='race'
   ? transferChoices33({
    question:'На тележки массой 4 кг и 8 кг действует одинаковая сила 16 Н. Какими будут их ускорения?',
    validate:v=>number33(v[0])===4&&number33(v[1])===2
   },1,[[4,2],[2,4],[4,4],[8,4]],([first,second])=>`4 кг: ${first} м/с² · 8 кг: ${second} м/с²`)
   : transferChoices33({
    question:'Когда были Невская битва и Ледовое побоище? Достаточно ли общего участника, чтобы считать их одним событием?',
    validate:v=>number33(v[0])===1240&&number33(v[1])===1242&&v[2]==='нет'
   },2,[[1240,1242,'нет'],[1242,1240,'нет'],[1240,1242,'да'],[1240,1240,'да']],
   ([first,second,same])=>`Невская: ${first} · Ледовое: ${second} · одно событие: ${same}`);
  formProbe(q,ok=>ok?mastered(chosen===correct?'Данные проверены.':'На новом вопросе ты показал знание.'):launch('uncertain','hypothesis'));
  return;
 }
pageStep('Ход мысли');follow.append(el('h3','Как ты сравнивал дроби?'),el('p','Твой ответ — «'+labels[chosen]+'». Выбери самый близкий способ.'));let opts=[['numerator','Смотрю только на верхние числа'],['denominator','Смотрю только на нижние числа'],['equivalence','Путаюсь, когда дробь записывают иначе'],['foundation','Пока не понимаю, что означают числа'],['slip','Случайно выбрал / хочу перепроверить'],['uncertain','Другая причина / не знаю']];if(diagnosticResult?.modelSuggestion){let k=diagnosticResult.modelSuggestion.strategy;opts.sort((a,b)=>Number(b[0]===k)-Number(a[0]===k));}opts.forEach(([key,label])=>follow.append(btn(label,()=>{if(key==='foundation'){formProbe(transferChoices33({question:'Пиццу разделили на 5 равных кусков и взяли 2. Какая это часть пиццы?',validate:v=>number33(v[0])===2&&number33(v[1])===5},1,[[2,5],[5,2],[2,2]],v=>v.join('/')),ok=>launch(ok?'uncertain':'foundation',ok?'hypothesis':'confirmed_by_probe'));return}if(key==='slip'){formProbe(fracFields33(newPair33(pair,1)),ok=>ok?mastered('На новой задаче ты подтвердил понимание.'):launch('uncertain','hypothesis'));return}if(key==='uncertain'){launch(key,'insufficient_information');return}let p=key==='equivalence'?[[2,3],[4,6]]:DATA.strategies[key].pair;let probe=transferChoices33({question:`Сравни ${text33(p)}. Выбери верный знак.`,validate:v=>rel33(v[0])===cmp33(p)},0,[['>'],['<'],['=']],([sign])=>p[0].join('/')+' '+sign+' '+p[1].join('/'));formProbe(probe,(ok,vals)=>{let expected=key==='equivalence'?['<','>'].includes(rel33(vals[0])):rel33(vals[0])===DATA.strategies[key].wrong;launch(!ok&&expected?key:'uncertain',!ok&&expected?'confirmed_by_probe':'hypothesis')})})));}
async function decide(){if(chosen===null){let match=reason.value.match(/(\d+)\s*\/\s*(\d+)\s*([<>=])\s*(\d+)\s*\/\s*(\d+)/);if(m==='fraction'&&match){let x=[[+match[1],+match[2]],[+match[4],+match[5]]],r=match[3];if(JSON.stringify(x)===JSON.stringify(pair.slice().reverse())){r=r==='<'?'>':r==='>'?'<':'=';x=x.reverse()}if(JSON.stringify(x)===JSON.stringify(pair))chosen=r==='>'?0:r==='<'?1:2}}
let aiSuggestion=null;if(api&&chosen!==correct&&reason.value.trim()){submit.disabled=true;reason.disabled=true;options.querySelectorAll('button').forEach(x=>x.disabled=true);try{let answer=JSON.parse(await ask(pretty({question,labels,studentExplanation:reason.value,correctSelection:correct,selected:chosen}),'diagnosis33'));if(stamp!==diagnosisRun33||!diagnosticActive)return;validateDiagnosis33(answer);if(chosen===null)chosen=answer.selection;aiSuggestion=answer;fb('uncertain','Проверим предполагаемую причину на коротком задании.')}catch{if(stamp!==diagnosisRun33||!diagnosticActive)return;if(chosen===null){submit.disabled=false;reason.disabled=false;options.querySelectorAll('button').forEach(x=>x.disabled=false);fb('uncertain','ИИ не смог однозначно определить ответ. Выбери вариант или запиши сравнение.');return}}}
if(chosen===null){fb('uncertain','Выбери вариант ответа. Смысл произвольного текста без ИИ не оценивается.');return}lock();diagnosticResult={episodeId:original.id,selection:chosen,verdict:chosen===correct?'unconfirmed':'incorrect',confidence:'insufficient_information',route:'clarify',scope:'local_demo_not_server',modelSuggestion:aiSuggestion?{strategy:aiSuggestion.strategy,confidence:aiSuggestion.confidence}:null};
if(juryDemo){
 const correctAnswer=chosen===correct;
 pageStep('Твой ответ');
 fb(chosen===3?'uncertain':correctAnswer?'correct':'incorrect',chosen===3?'Проверим вместе с Пиком.':correctAnswer?'Верно! Посмотрим, как это показать на пицце.':'Пока неверно. Сравним кусочки на сцене.');
 if(chosen!==3)speakAnswerVerdict(correctAnswer);
 follow.append(btn('Посмотреть опыт с Пиком',()=>{episode=original;startRun();},true));
 return;
}
if(chosen===correct){fb('correct','Верно! Попробуй ещё один пример без подсказки.');speakAnswerVerdict(true);if(m==='fraction')formProbe(fracFields33(newPair33(pair,0)),ok=>ok?mastered('Ты самостоятельно обосновал новое сравнение.'):clarify());else clarify()}else{fb(chosen===3?'uncertain':'incorrect',chosen===3?'Проверим вместе с Пиком.':'Пока неверно. Проверим, где возникло затруднение.');if(chosen!==3)speakAnswerVerdict(false);clarify()}}
if(m==='fraction'&&!juryDemo)root.append(btn('Другой пример с дробями',()=>{let p=newPair33(pair,variantIndex33++);episode=fractionVariant(p,'Не отвечал','Причина не установлена');showDiagnosis()}));}

function fractionAnswerOptions(pair,attempt){
 const {l,r,den,relation}=crossPair(pair);
 const compare=(left,right)=>left<right?'<':left>right?'>':'=';
 const row=(left,sign,right)=>[sign,left+'/'+den,right+'/'+den];
 const adjustedLeft=l===den?l-1:l+1;
 const adjustedRight=r===0?r+1:r-1;
 const options=[
  row(l,relation,r),
  row(l,relation==='<'?'>':'<',r),
  row(adjustedLeft,compare(adjustedLeft,r),r),
  row(l,compare(l,adjustedRight),adjustedRight)
 ];
 const offset=(pair.flat().reduce((sum,value)=>sum+value,0)+attempt)%options.length;
 return options.slice(offset).concat(options.slice(0,offset));
}
function transferChoices33(question,attempt,options,label){
 const offset=attempt%options.length;
 return {...question,options:options.slice(offset).concat(options.slice(0,offset)),optionLabel:label};
}
function transferField33(parent,question){
 const format=question.optionLabel??(([sign,left,right])=>left+' '+sign+' '+right);
 const title=question.optionLabel?'Твой ответ':'Выбери сравнение дробей';
 const field=answerCards(title,question.options.map((value,i)=>[String(i),format(value)]));
 parent.append(field);
 return field;
}
function transferQuestion(e,attempt){let m=mechanic33(e),step=Math.floor(attempt/2),kind=attempt%2;if(m==='fraction'){let p=newPair33(fractionPair(e),attempt+2),q=fracFields33(p);let context=kind?'Два одинаковых резервуара заполнены на ':'Две одинаковые шоколадки. Порции: ';q.question=context+text33(p)+'. Выбери верное сравнение с общим знаменателем.';return {key:'f33_'+p.flat().join('_'),...q,options:fractionAnswerOptions(p,attempt)}}
 if(m==='race'){
  const ma=4+step,mb=ma+3,f=ma*6;
  if(kind===0){
   const q={key:'r33_control_'+step,
    question:`Сравни тележки массой ${ma} и ${mb} кг. На первую действует сила ${f} Н. Что выставить для второй и какая тележка будет быстрее разгоняться?`,
    validate:v=>number33(v[0])===f&&number33(v[1])===ma,
    explain:`При одинаковой силе ${f} Н тележка массой ${ma} кг разгонится быстрее.`};
   return transferChoices33(q,attempt,[[f,ma],[f,mb],[mb*6,ma],[mb*6,mb]],([force,mass])=>`${force} Н · быстрее тележка ${mass} кг`);
  }
  const a=2+step%4,t=2,distance=a*t*t/2;
  const q={key:'r33_apply_'+step,
   question:`Тележка массой ${ma} кг стартует с места. На неё действует постоянная сила ${ma*a} Н. Каковы ускорение и путь за ${t} с?`,
   validate:v=>number33(v[0])===a&&number33(v[1])===distance,
   explain:`Ускорение равно ${a} м/с². За ${t} с тележка проедет ${distance} м.`};
  return transferChoices33(q,attempt,[[a,distance],[a,distance*2],[a+1,distance+2],[a,distance/2]],([accel,path])=>`${accel} м/с² · ${path} м`);
 }
 if(m==='history'){
  if(kind===0){
   const order=step%2?['Невская битва','Ледовое побоище']:['Ледовое побоище','Невская битва'];
   const correct=step%2?[1240,1242]:[1242,1240];
   const q={key:'h33_real_'+step,question:`Выбери даты двух событий: ${order.join(' и ')}.`,
    validate:v=>number33(v[0])===correct[0]&&number33(v[1])===correct[1],
    explain:'Невская битва — 1240 год, Ледовое побоище — 1242 год.'};
   return transferChoices33(q,attempt,[correct,[...correct].reverse(),[1240,1240],[1242,1242]],([first,second])=>`${first} и ${second} год`);
  }
  const year=1500+step*7;
  const q={key:'h33_archive_'+step,
   question:`В вымышленном архиве запись А сделана в ${year} г. в городе С, запись Б — в ${year+3} г. в городе Д. Имя участника совпадает. Какая запись раньше и можно ли считать их одним событием?`,
   validate:v=>v[0]==='А'&&number33(v[1])===3&&v[2]==='нет',
   explain:'Запись А старше на три года. Даты и места различаются. Одного имени недостаточно, чтобы считать их одним событием.'};
  return transferChoices33(q,attempt,[['А',3,'нет'],['Б',3,'нет'],['А',3,'да'],['А',1,'нет']],([record,diff,same])=>`${record} раньше на ${diff} ${diff===1?'год':'года'} · объединить: ${same}`);
 }
throw Error('Для этой серии нет проверенного модуля переноса.');}
function resetLearningRun(){transferAttempt=0;transferWasIndependent=false;learningSerial++;skillPass33=0;reviewMode33=null}
function runTransfer(b){resetStep();let root=$('task');root.replaceChildren();let q;try{for(let i=0;i<30;i++){q=transferQuestion(episode,transferAttempt++);if(!learnerTransferSeen.has(q.key))break}}catch(e){root.append(el('h3','Не удалось проверить навык'),el('p',e.message));return}let fresh=!learnerTransferSeen.has(q.key);learnerTransferSeen.add(q.key);root.append(el('h3',juryDemo?'Финальная задача':`Последняя миссия · ${skillPass33+1}/2`),el('p',q.question));if(!juryDemo)root.append(el('p','Нужны две новые самостоятельные проверки подряд. Подсказка не засчитывается.','muted'));let grid=el('div',undefined,'formgrid'),input=transferField33(grid,q);root.append(grid);let fb=el('div','','feedback');fb.setAttribute('role','status');let foot=el('div',undefined,'inline');root.append(fb,foot);let finished=false;function stop(){root.replaceChildren(fb,foot);resetStep();finished=true;input.disabled=true}function retry(kind){if(activeCard){activeCard.transferAttempts=(activeCard.transferAttempts||0)+1;if(kind==='assisted')activeCard.helpCount=(activeCard.helpCount||0)+1}stop();skillPass33=0;fb.className='feedback verdict '+kind;fb.textContent=(kind==='incorrect'?'Пока неверно. ':'')+q.explain+' Следующая задача будет другой.';foot.replaceChildren(btn('Новая задача',()=>runTransfer(b),true),btn('Закончить пока',()=>{logs.push({id:b.id,mode:'assisted',detail:'Навык не подтвержден',independent:false});if(juryDemo){$('now').textContent='Демо завершено';$('task').replaceChildren(el('p',q.explain),btn('Начать заново',()=>location.reload(),true));}else finish()}))}foot.append(btn('Проверить',()=>{if(finished)return;if(!input.value){fb.textContent='Выбери ответ из списка.';return}const answer=q.options[Number(input.value)];if(!q.validate(answer)||!fresh){retry('incorrect');speakAnswerVerdict(false);return}if(activeCard)activeCard.transferAttempts=(activeCard.transferAttempts||0)+1;stop();skillPass33++;fb.className='feedback verdict correct';fb.textContent='✓ Верно! '+q.explain;speakAnswerVerdict(true);if(juryDemo)foot.replaceChildren(btn('Посмотреть финал',()=>completed(b,'correct','Демонстрационная проверка'),true));else if(skillPass33<2)foot.replaceChildren(btn('Ещё одна самостоятельная задача',()=>runTransfer(b),true));else{transferWasIndependent=true;foot.replaceChildren(btn('Завершить приключение',()=>completed(b,'correct','Две независимые задачи, последняя '+q.key,true),true))}},true),btn('Нужна подсказка',()=>{if(!finished){retry('assisted');speakLessonHint(q.explain)}}));}
function finish(){
 if(juryDemo){
  serial++;stopMic();player.pause();speechCancel();running=false;
  $('stage').hidden=$('controls').hidden=true;$('task').hidden=false;
  $('now').textContent='Демоурок пройден';$('progress').style.width='100%';
  const home=el('a','На главную');home.href='index.html#home';
  $('task').replaceChildren(el('p',episode.summary),btn('Пройти ещё раз',()=>location.reload(),true),home);
  return;
 }
 finish32();if(!cardResult||diagnosticResult?.route==='next_task')return;let entry={...activeCard,checks:cardResult.checks,hints:(activeCard?.helpCount||0)+logs.filter(l=>l.mode==='assisted').length,skill:episode.errorCard.skill,episodeId:episode.id,cardId:episode.errorCard.id,status:cardResult.status,mechanic:mechanic33(episode),strategy:diagnosticResult?.strategy||'uncertain',confidence:diagnosticResult?.confidence||'hypothesis',checkedAt:new Date().toISOString(),nextReviewAt:cardResult.nextReviewAt,independentChecks:skillPass33,attemptKeys:[...learnerTransferSeen].slice(-60),originalPair:mechanic33(episode)==='fraction'?fractionPair(episode):null};saveHist33(entry)}
function historyPanel33(){stopMic();serial++;diagnosisRun33++;player.pause();speechCancel();running=false;eligible=false;diagnosticActive=false;$('stage').hidden=true;$('controls').hidden=true;$('task').hidden=false;$('now').textContent='Мои открытия';let root=$('task');root.replaceChildren(el('h3','История навыков на этом устройстве'),el('p','Без имени. '+(serverHistory33?'Локальный файл в папке настроек приложения.':'Локальное хранилище браузера.'),'muted'));if(!hist33.length)root.append(el('p','Пока нет завершённых приключений.'));[...new Map(hist33.map(h=>[h.cardId,h])).values()].reverse().forEach(h=>{let row=el('div',undefined,'evidence');row.append(el('strong',h.skill),el('p',h.status==='confirmed_demo'?'Предварительно освоено':'Нужна тренировка'),el('small',h.nextReviewAt?'Повторение: '+new Date(h.nextReviewAt).toLocaleDateString('ru-RU'):'Карточка открыта'));root.append(row);if(h.status==='confirmed_demo'&&h.nextReviewAt){let due=Date.parse(h.nextReviewAt)<=Date.now();let button=btn(due?'Проверить сохранение навыка':'Повторить сейчас',()=>review33(h));row.append(button)}});root.append(btn('Скачать историю',()=>downloadJSON(hist33,'mirror_history.json')),btn('Очистить историю',()=>{if(confirm('Удалить локальную историю?')){hist33=[];persist33();historyPanel33()}}),btn('Назад к диагностике',showDiagnosis,true));}
function review33(h){resetStep();let e=copy(DATA.episodes.find(x=>mechanic33(x)===h.mechanic));if(!e)return;try{if(h.mechanic==='fraction'&&h.originalPair)e=fractionVariant(h.originalPair,'Повторение','Повторение');let q,base=Math.floor(Date.now()/86400000)%9+4,used=new Set(h.attemptKeys||[]);for(let i=0;i<30;i++){q=transferQuestion(e,base+i);if(!used.has(q.key))break}if(used.has(q.key))throw Error('Нет новой проверенной задачи.');let root=$('task');root.replaceChildren(el('h3','Повторение без подсказок'),el('p',q.question));const field=transferField33(root,q);root.append(btn('Проверить',()=>{if(!field.value){field.focus();return}let ok=q.validate(q.options[Number(field.value)]),date=Date.now();saveHist33({...h,status:ok?'confirmed_demo':'open',checkedAt:new Date(date).toISOString(),nextReviewAt:ok?new Date(date+7*86400000).toISOString():null,attemptKeys:[...used,q.key].slice(-60),review:true});root.replaceChildren(el('h3',ok?'✓ Навык сохранён':'Нужно повторить'),el('p',q.explain),btn('Назад к открытиям',historyPanel33,true))},true));}catch(e){root.replaceChildren(el('p',e.message),btn('Назад',historyPanel33))}}

function validateDiagnosis33(r){shape(r,['selection','reasoning','diagnosis','strategy','confidence','clarification']);assert(Number.isInteger(r.selection)&&r.selection>=0&&r.selection<=3&&['correct','partial','incorrect','uncertain'].includes(r.reasoning)&&str(r.diagnosis,400)&&own(DATA.strategies,r.strategy)&&['hypothesis','insufficient_information'].includes(r.confidence)&&str(r.clarification,180),'Диагноз модели не соответствует контракту');return r}
function projectDebate33(r,b){let extra=['argumentType','correctClaims','incorrectClaims','missingConcept','nextQuestion','hintLevel','nextAction'];let keys=['verdict','speaker','line','emotion','evidence','camera','reason'];shape(r,[...keys,...extra]);assert(['calculation','observation','comparison','counterexample','explanation','unclear'].includes(r.argumentType)&&arr(r.correctClaims,0,4)&&arr(r.incorrectClaims,0,4)&&[...r.correctClaims,...r.incorrectClaims].every(x=>str(x,180))&&typeof r.missingConcept==='string'&&r.missingConcept.length<=180&&typeof r.nextQuestion==='string'&&r.nextQuestion.length<=180&&Number.isInteger(r.hintLevel)&&r.hintLevel>=0&&r.hintLevel<=2&&['ask','show_evidence','accept','offer_help'].includes(r.nextAction),'Некорректный контракт аргумента');assert(r.verdict!=='accepted'||(r.nextAction==='accept'&&r.correctClaims.length>0&&r.incorrectClaims.length===0&&!r.missingConcept.trim()),'Противоречивый вердикт модели');let core=Object.fromEntries(keys.map(k=>[k,r[k]]));validateDebate(core,b);return core}
