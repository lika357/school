const newID=()=>globalThis.crypto?.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>Math.floor(Math.random()*16).toString(16))
import {side} from './practice.js'
import {logo,cat,exhibit} from './mascot.js'
import {dialog,routeNames,films} from './episodes.js'
import {plan,claim,assess,outline,modelRequest} from './coach.js'
import {opening} from './opening.js?v=4'
import {esc as e} from './art.js'
import {catalog} from './base.js'
import {lines} from './script.js'
import {scene,badge,cover} from './stage.js?v=4'
import {match,demos,get,make,research,rnd,shuffle,encode,decode,unpack} from './engine.js'
import voices from './voices.js?v=4'
Object.assign(lines,dialog)
const $=q=>document.querySelector(q),root=$('#app'),base=location.href.split('#')[0]
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem('film:'+k))??f}catch{return f}}
function save(k,v){try{localStorage.setItem('film:'+k,JSON.stringify(v));return true}catch{toast('Браузер не разрешил сохранение');return false}}
let t,b,last,fun,style,link,uid,run,rec,sound=true,paused=false,seq=[],idx=0,state,lab,job=0,token=0,timer,audio,again,toastTimer,delay=1
const btn=(a,l,c='')=>`<button data-a="${e(a)}" class="${c}" type="button">${l}</button>`
const main=(a,l)=>btn(a,l+icon('arrow'),'primary')
function toast(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3500)}
function stop(){
token++;clearTimeout(timer);audio?.pause();audio=null;window.speechSynthesis?.cancel()
}
function say(id,line,done){
stop();let current=token
again=()=>say(id,line,done)
let next=()=>{if(current===token&&done){clearTimeout(timer);timer=setTimeout(done,420)}}
let duration=Math.max(3000,line.length*72)/delay
if(!sound){if(done)timer=setTimeout(done,duration);return}
let speak=()=>{
if(current!==token)return
if(done)timer=setTimeout(next,duration+1000)
if(!window.speechSynthesis)return
let u=new SpeechSynthesisUtterance(line.replaceAll('м/с²','метров в секунду за секунду').replaceAll('×',' умножить на ').replaceAll('÷',' разделить на '))
u.lang='ru-RU';u.rate=delay;u.pitch=fun?1.06:1;u.onend=next;window.speechSynthesis.speak(u)
}
if(voices[id]){audio=new Audio(voices[id]);audio.playbackRate=delay;audio.onended=next;audio.play().catch(speak);if(done)timer=setTimeout(next,Math.max(duration+4500,9500))}else speak()
}
function render(html,s='home'){
job++;stop();again=null;state=s
if(rec){let r=rec;rec=null;r.abort()}
root.innerHTML=`<header><div>${btn('home',logo+'MIRROR','brand')}<div class="top">${btn('theme','◐','theme')}${btn('saved',icon('book')+'<span>Сохранённое</span>','saved')}${btn('sound',icon(sound?'sound':'mute'),'sound')}</div></div></header><main>${html}</main>`
$('.theme').ariaLabel='Сменить тему оформления';$('.theme').title='Сменить тему оформления';$('.sound').ariaLabel=sound?'Выключить звук':'Включить звук';$('.saved').ariaLabel='Сохранённое';scrollTo(0,0)
}
const back=(a='home',title='На главную')=>btn(a,'← '+title,'back')
function home(){
uid=null;link=null
render(`<section class="hero"><div><div class="tag"><i></i> Лаборатория ошибок</div><h1>Поймай кота<br><em>на ошибке</em></h1><p>Мир уверен, что всегда прав. Проверь его версию в мультфильме, проведи опыт и докажи, где он ошибся.</p><div class="roles">${main('student','Я ученик')}${btn('teacher','Я учитель'+icon('mic'),'secondary')}</div><div style="margin-top:14px">${btn('quickDuel','Поспорить с Миром →','primary')}</div></div>${cat()}</section>
<section class="library"><div class="row"><h2>Выбери расследование</h2><span class="muted">Без регистрации</span></div>${demoCards()}</section><footer>MIRROR · Независимый образовательный проект</footer>`)
}
function demoCards(){return '<div class="cards">'+demos.map((id,i)=>btn('demo:'+id,`<div><small>${get(id).s} · ${get(id).g} класс</small><h3>${films[i]}</h3><span>${get(id).title}</span></div>${exhibit(i)}`,'card c'+i)).join('')+'</div>'}
function student(){
render(back()+'<section class="paper"><h2>Открыть урок</h2><p>Вставь ссылку учителя или выбери мультурок ниже.</p><form><input type="url" required placeholder="Ссылка на урок" aria-label="Ссылка на урок"><button class="primary">Открыть</button></form></section>'+demoCards(),'student')
$('form').onsubmit=ev=>{ev.preventDefault();try{let u=new URL($('input').value);if(!u.hash.startsWith('#lesson='))throw Error();location.hash=u.hash}catch{toast('Нужна ссылка MIRROR на урок')}}
}
function teacher(){
let list=read('lessons')
render(back()+`<section class="paper center"><small>Студия учителя</small><h2>О чём будет урок?</h2><p>Нажмите на микрофон и назовите тему. После паузы появится ссылка для учеников.</p>${btn('record',icon('mic'),'record')}<strong id="status" role="status">Записать тему</strong><form><input aria-label="Тема" list="topics" maxlength="100" required placeholder="Например, второй закон Ньютона"><datalist id="topics">${catalog.map(z=>'<option>'+z.title+'</option>').join('')}</datalist><button class="primary">Создать</button></form><div class="actions">${demos.map(id=>btn('quick:'+id,get(id).title,'chip')).join('')}</div><p class="note">На компьютере с WebGPU автоматически подключается локальная Qwen для дополнительных реплик. Первая загрузка модели — несколько сотен МБ. <label class="ai"><input id="lite" type="checkbox" ${read('lite',false)?'checked':''}> Экономить трафик</label></p><p class="note">33 встроенные темы. Для других ищем материал в русской Википедии. Диктовка может использовать сервис браузера. Называйте только тему.</p></section>
<section class="narrow">${list.length?'<h3>Мои уроки</h3>':''}${list.map((h,i)=>btn('report:'+i,e(h.title)+icon('arrow'),'list')).join('')}</section>`,'teacher')
$('form').onsubmit=ev=>{ev.preventDefault();create($('input').value)}
}
function record(){
if(rec){rec.stop();return}
let C=window.SpeechRecognition||window.webkitSpeechRecognition
let info=$('#status'),input=$('input')
if(!C){info.textContent='Диктовка недоступна. Введите тему или откройте Chrome.';input.focus();return}
let r=rec=new C(),line='',wait,err=false;r.lang='ru-RU';r.continuous=false;r.interimResults=true
r.onresult=ev=>{if(rec!==r)return;line=Array.from(ev.results,x=>x[0].transcript).join(' ').trim().slice(0,100);input.value=line;clearTimeout(wait);wait=setTimeout(()=>{if(rec===r)r.stop()},1500)}
r.onerror=()=>{err=true;info.textContent='Не удалось распознать речь. Проверьте микрофон или введите тему.'}
r.onend=()=>{clearTimeout(wait);if(rec!==r)return;rec=null;$('.record').classList.remove('listening');if(!err&&line)create(line);else if(!err)info.textContent='Не слышно речи. Попробуйте ещё раз.'}
try{r.start();info.textContent='Слушаю…';$('.record').classList.add('listening')}catch{rec=null;info.textContent='Введите тему с клавиатуры'}
}
function restore(h){
 let z=unpack(h.d)
 if(h.story?.length===2&&Array.isArray(h.story)&&h.story.every(x=>typeof x==='string'&&x.length<180))z.story=h.story
 return z
}
async function create(q){
q=q.trim();if(!q)return
if(rec){let r=rec;rec=null;r.abort()}
let n=++job,info=$('#status'),z=match(q)
info.textContent='Собираю урок…'
try{
let d=z?{id:z.id,k:rnd(3)*2}:await research(q,x=>info.textContent=x)
if(n!==job)return
let h={uid:newID(),title:z?.title||d.title,d}
save('lite',$('#lite').checked)
if(!$('#lite').checked){
 info.textContent='Урок собран. Готовлю реплики…'
 let lesson=unpack(d)
 h.story=await modelRequest({title:lesson.title,context:lesson.rule},10000).catch(()=>[])
 if(job!==n)return
}
let list=[h,...read('lessons')];save('lessons',list);report(0,h)
}catch{if(n===job)info.textContent='Не удалось найти достаточно материала. Уточните название или выберите тему из подсказок.'}
}
const source=z=>z.page?`<p class="note">Фрагменты статьи «<a href="https://ru.wikipedia.org/?curid=${z.page}" target="_blank" rel="noopener noreferrer">${e(z.title)}</a>», авторы Википедии, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Адаптировано для заданий.</p>`:''
function report(i,h=read('lessons')[i]){
let z=restore(h),scores=read(h.uid)
link=base+'#lesson='+encode({uid:h.uid,d:h.d,story:h.story})
render(back('teacher','В студию')+`<section class="paper"><small>Урок готов</small><h2>${e(z.title)}</h2>${summary(z,scores)}<input readonly aria-label="Ссылка" value="${e(link)}"><div class="actions">${main('copy','Скопировать ссылку')}${btn('preview','Посмотреть урок','secondary')}</div><details><summary>Посмотреть вопросы и ответы</summary>${z.story?z.story.map(x=>'<p>'+e(x)+'</p>').join(''):''}${z.items.map(v=>'<p>'+e(v.q)+'</p><strong>'+e(v.why[0])+'</strong>').join('')}${source(z)}</details><details><summary>Посмотреть все пути ученика</summary>${routeNames.map((name,i)=>`<div class="brief"><b>${e(name)} · ${e(z.items[0].a[i]||"Пока не знаю")}</b><p>${e(side(z,i).q)}</p><p>${e(side(z,i).why)}</p></div>`).join("")}</details><h3>Получено результатов · ${scores.length}</h3><p>Верно сразу — ${scores.filter(x=>!x.b).length}. После разбора — ${scores.filter(x=>x.b&&!x.last).length}. Нужно повторить — ${scores.filter(x=>x.last).length}. Привели аргумент — ${scores.filter(x=>x.proved===true).length}.</p><p class="note">Откройте ссылку с результатом от ученика в этом браузере. Самоотчёты подходят для практики, их можно менять.</p></section>`,'report')
}
function setup(){
trained=false;observations=[];attempts=0;passed=false;proof='';thread=[];run=newID();fun=null;style=0;b=3;last=3;paused=false
render(back()+`<section class="paper center"><small>${e(t.s)} · Без регистрации</small><h2>${e(t.title)}</h2><h3>Как будем общаться?</h3><div class="actions">${btn('fun','😎 С мемами','choice')}${btn('calm','🙂 Без мемов','choice')}</div><h3>Как смотреть?</h3><div class="actions">${['Кино','По шагам','Без звука'].map((l,i)=>btn('style:'+i,l,'style '+(!i?'selected':''))).join('')}</div><p id="desc">Герои сами ведут историю. Остановить её можно в любой момент.</p>${main('play','Начать урок')}${btn('duel','Сразу к спору с Миром','secondary')}${source(t)}</section>`,'setup')
$('.primary').disabled=true
}
function bar(n){
return `<div class="row"><small>${e(t.title)}</small>${btn('exit','Выйти','back')}</div><div class="steps">${['Сюжет','Прогноз','Улики','Опыт','Спор','Итог'].map((s,i)=>`<span class="${i<=n?'lit':''}">${s}</span>`).join('')}</div>`
}
let observations=[],attempts=0,passed=false,proof='',thread=[]
function evidence(){
 if(t.id==='1-9')return lab.f+' Н ÷ '+lab.m+' кг → '+Number((lab.f/lab.m).toFixed(2)).toLocaleString('ru')+' м/с²'
 if(t.id==='0-3')return lab.rows+' ряд. × '+t.items[0].x+' плиток → '+lab.rows*t.items[0].x
 if(t.items[0].kind==='time')return 'Выбран год '+lab.year
 return 'Версия · '+t.items[0].a[lab.choice]
}
let trained=false
function practice(){
 const r=side(t,b)
 render(`<section class="player">${bar(3)}<section class="paper"><div class="bubble">${logo}<div><small>Личная миссия · ${e(routeNames[b])}</small><p>${e(observations.at(-1))}</p></div></div><h2>${e(r.q)}</h2><div class="answers">${shuffle(r.choices.map((_,i)=>i)).map((i,n)=>btn('try:'+i,'<b>'+'АБВ'[n]+'</b>'+e(r.choices[i]))).join('')}</div><div id="follow" aria-live="polite"></div>${btn('repeat','Повторить вопрос','back')}</section></section>`,'practice')
 say(r.voice,r.q)
}
function checkPractice(i,el){
 if(trained)return
 const r=side(t,b)
 trained=i===0
 el.disabled=true
 if(trained)document.querySelectorAll('.answers button').forEach(x=>x.disabled=true)
 let msg=trained?'Есть улика! '+r.why:'Проверь ещё раз. '+r.why
 $('#follow').innerHTML='<div class="brief">'+e(msg)+'</div>'+(trained?main('dispute','Поспорить с Миром'):btn('lab','Вернуться к опыту','back'))
 say('',msg)
}
function debate(){
 let ch=claim(t,b)
 render(`<section class="player">${bar(4)}<div class="paper argument"><small>Спор с Миром · ${e(routeNames[b])}</small><h2>Переубеди кота</h2><p>${e(t.items[0].q)}</p><div class="bubble">${logo}<div><b>Мир · оппонент</b><p>${e(ch.line)}</p></div></div><details><summary>${observations.length?'Улики из твоего опыта':'Посмотреть разбор'}</summary>${observations.map(s=>'<p>'+e(s)+'</p>').join('')}<p>${e(t.items[0].why[0])}</p></details>
<div id="thread" aria-live="polite"></div><div id="reply"><label for="proof">Что показал опыт? Почему кот ошибся?</label><textarea rows="3" maxlength="600" id="proof" placeholder="Я заметил, что… Значит…"></textarea>
<div class="actions">${btn('dictate',icon('mic')+' Сказать','secondary')}${main('argue','Ответить')}${btn('hint','Подсказка','chip')}</div><p id="micNote" role="status" class="note">Распознавание голоса может использовать сервис браузера. Текст ответа не отправляется учителю.</p></div>
<div class="actions">${btn('lab',observations.length?'Ещё опыт':'Провести опыт','chip')}${btn('skip','К проверке без спора','back')}</div></div></section>`,'debate')
 $('#proof').value=proof;$('#proof').oninput=()=>proof=$('#proof').value
 conversation()
 if(!thread.length)say(ch.key,ch.line)
}
function conversation(){
 $('#thread').innerHTML=thread.map((m,i)=>`<div class="${i%2?'reply':'mine'}"><b>${i%2?'Мир':'Ты'}</b><p>${e(m)}</p></div>`).join('')
 if(passed){$('#reply').innerHTML=main('verify','К новой задаче');$('[data-a=skip]').hidden=true}
}
function speakProof(){
 let C=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!C){$('#micNote').textContent='В этом браузере нет распознавания. Напиши свой ответ.';return}
 if(rec){rec.stop();return}
 stop()
 let r=rec=new C(),input=$('#proof'),prior=proof,button=$('[data-a=dictate]'),note=$('#micNote')
 r.lang='ru-RU';r.interimResults=true;r.continuous=false
 r.onresult=ev=>{if(rec===r)input.value=proof=(prior+' '+Array.from(ev.results,x=>x[0].transcript).join(' ')).trim().slice(0,600)}
 r.onerror=()=>note.textContent='Не удалось разобрать речь. Проверь доступ к микрофону или введи текст.'
 r.onend=()=>{if(rec!==r)return;rec=null;button.textContent='Сказать';if(proof!==prior)note.textContent='Проверь распознанный текст и нажми «Ответить».'}
 try{r.start();button.textContent='Стоп';note.textContent='Слушаю…'}catch{rec=null;note.textContent='Микрофон недоступен.'}
}
async function argue(){
 if(rec){rec.stop();return}
 let a=$('#proof').value.trim()
 if(!a)return toast('Сначала приведи свой аргумент')
 let verdict=assess(t,b,a),n=job,step=++attempts
 if(!verdict.pass&&thread.length&&!/противоречие/.test(verdict.text)){
 let prior=thread.at(-2)
 if(!/противоречие/.test(thread.at(-1))&&assess(t,b,prior+' '+a).pass)verdict=assess(t,b,prior+' '+a)
 }
 if(!verdict.pass&&t.id==='1-9'&&!/противоречие/.test(verdict.text)){
 if(/умнож|быстрее|вырастет/i.test(a))verdict.text='Тогда с двойным грузом я должен разогнаться быстрее. Проверь две массы при силе '+(t.items[0].x*3)+' Н. Что получилось?'
 else if(/делить|делим|делю|делится/i.test(a))verdict.text='Хорошо, делим. Что получится, если при той же силе взять массу вдвое больше?'
 else if(step>1)verdict.text='Давай проверим на числах. Сила '+(t.items[0].x*3)+' Н, масса 3 кг. Запиши деление и результат, а затем сравни с моей версией.'
 }
 proof='';$('#proof').value=''
 passed=verdict.pass
 thread.push(a,verdict.text);conversation()
 $('#thread').lastElementChild.scrollIntoView({block:'center'})
 say(verdict.key,dialog[verdict.key])
 if(!passed&&!read('lite',false)){
 let result=await modelRequest({argument:a,topic:t.title,hint:verdict.text},12000).catch(()=>[])
 if(job===n&&step===attempts&&result.length){thread[thread.length-1]+=' '+result[0];conversation()}
 }
}
function hints(){
 $('#micNote').textContent=attempts>=2?'Попробуй закончить фразу. '+t.items[0].why[0]+' Это следует из правила: '+t.rule:claim(t,b).hint
}
function startStory(){
 let id=t.id,prefix=({'1-9':'moon','0-3':'edge','2-1':'epoch'})[id]
 seq=prefix?[0,1,2,3].map(n=>[prefix+n,'intro']):[['det0','intro'],['','intro','Дело «'+t.title+'». '+(id==='ref'?t.rule:'Найди ошибку и докажи, почему она меняет результат.')],['det1','intro']]
 if(t.story)seq.splice(1,0,...t.story.map(x=>['','intro',x]))
 if(fun)seq.splice(-1,0,['whisk1','intro'])
 idx=0;film(false)
}
function readQuestion(j,v){
 let qid=t.id==='1-9'?'fq'+(t.k+j)+'1':t.id==='0-3'?'aq'+(t.k+j)+'1':t.id==='2-1'?'date'+j:null
 if(qid&&dialog[qid])say(qid,dialog[qid])
 else say('',v.q)
}
function summary(z,scores){
 return `<div class="brief"><b>Сюжет и цель</b><p>${e(outline(z))}</p><b>Задача для всех</b><p>${e(z.items[0].q)}</p><b>Что предстоит оспорить</b><p>${e(claim(z,1).line)}</p><b>Общая проверка</b><p>${e(z.items[1].q)}</p></div><p class="note">Вопросы и числа одинаковы для класса. После прогноза меняются сцены, улики и личная миссия. ${z.story?'Вступление дополнено локальной моделью Qwen.':'Используется встроенный сценарий.'}</p>`
}

function intro(){startStory()}
function branch(){seq=plan(t,b,fun);idx=0;film(true)}
function film(after){
let [key,phase,custom]=seq[idx],speaker=(key?/[13]$/.test(key):idx%2)?'Пип':'Боб',line=custom||lines[key],v=t.items[0]
let pic=phase==='intro'?opening(t,idx,speaker):scene(t,v,b,phase,speaker)
render(`<section class="player">${bar(after?2:0)}<div class="screen ${paused?'paused':''}">${pic}<span class="count">${idx+1} / ${seq.length}</span></div>
<div class="speech">${after?'<small>'+e(routeNames[b])+' · '+e(v.a[b]||'Пока не знаю')+'</small>':''}<b>${speaker}</b> ${e(line)}</div>
<div class="row controls">${btn('repeat','↻ Повторить')}${btn('pause',paused?'▶ Дальше':'Ⅱ Пауза')}${btn('speed',delay===1?'1×':'0,85×')}${main('next',idx===seq.length-1?after?'В опыт':'К вопросу':'Далее')}</div>${btn(after?'lab':'question',after?'Перейти к опыту':'Перейти к вопросу','back')}${btn('duel','Поспорить с Миром','secondary')}</section>`,after?'movie':'intro')
if(!paused)say(key,line,style===1?null:advance)
}
function advance(){
let after=state==='movie';paused=false
if(++idx<seq.length)film(after);else after?experiment():question(0)
}
function question(j){
let v=t.items[j]
render(`<section class="player">${bar(j?5:1)}<section class="paper"><small>${j?'Новая задача':'Твой прогноз'}</small><h2>${e(v.q)}</h2><div class="answers">${[0,1,2].map(i=>(i+(t.k/2||1)+j+1)%3).map((i,k)=>btn('answer:'+i,'<b>'+'АБВ'[k]+'</b>'+e(v.a[i]))).join('')}</div>${btn('answer:3','Пока не знаю','back')}${btn('repeat',icon('sound')+' Повторить','back')}</section></section>`,j?'check':'question')
readQuestion(j,v)
}
function experiment(){
let v=t.items[0],id=t.id,task='',ui=''
lab={m:[6,6,1,4][b],f:v.x*3,rows:b===2?2:1,year:b===2?Number(v.a[2]):v.y,choice:b===1?1:2}
if(id==='1-9'){
task='Добейся ускорения '+v.x+' м/с². Измени силу или массу.'
ui='<label>Сила <output id="f"></output><input type="range" min="1" max="45" id="force" value="'+lab.f+'"></label><label>Масса <output id="m"></output><input type="range" min="1" max="9" id="mass" value="'+lab.m+'"></label>'
}else if(id==='0-3'){
task='Закрой весь пол. В каждом ряду '+v.x+' плиток.'
ui=btn('minus','− Ряд','secondary')+btn('plus','+ Ряд','secondary')
}else if(v.kind==='time'){
task=v.q;ui=shuffle(v.a).map(a=>btn('year:'+a,e(a),'chip')).join('')
}else{
task=v.q;ui=shuffle([0,1,2]).map(i=>btn('select:'+i,e(v.a[i]),'chip')).join('')
}
render(`<section class="player">${bar(3)}<div class="screen"></div><h3>${e(task)}</h3><div class="actions lab">${ui}</div><p id="feedback" aria-live="polite"></p>${main('test',trained?'Поспорить с Миром':'Открыть личную миссию')}${btn('branch','Повторить разбор','back')}${btn('duel','Сразу к спору','secondary')}</section>`,'lab')
if($('#mass'))$('#mass').oninput=$('#force').oninput=()=>{lab.f=+$('#force').value;lab.m=+$('#mass').value;paint()}
paint();say('play0',lines.play0)
}
function paint(){
let v=t.items[0],id=t.id,msg='',ok=false
if(id==='1-9'){
$('#f').textContent=lab.f+' Н';$('#m').textContent=lab.m+' кг';ok=lab.f===lab.m*v.x
msg=lab.f>lab.m*v.x?'Слишком быстро. Увеличь массу или уменьши силу.':'Медленнее цели. Уменьши массу или увеличь силу.'
}else if(id==='0-3'){ok=lab.rows===3;msg='Не хватает ещё '+(3-lab.rows)*v.x+' плиток.'}
else {let i=v.kind==='time'?v.a.indexOf(String(lab.year)):lab.choice;ok=i===0;msg=v.why[i]}
let clue=evidence()
if(observations.at(-1)!==clue){observations.push(clue);if(observations.length>3)observations.splice(1,1)}
$('.screen').innerHTML=scene(t,v,b,ok?'solve':'guess','',lab)
$('#feedback').textContent=ok?'Получилось! '+(id==='1-9'?'Обе тележки разгоняются одинаково.':v.why[0]):msg
$('.primary').disabled=!ok
}
function result(){
let v=t.items[1]
link=uid?base+'#result='+encode({uid,run,b,last,proved:passed}):null
render(`<section class="paper"><small>${e(t.title)}</small><h2>${last?'Попробуем ещё раз?':b?'Теперь получилось!':'Обе задачи решены!'}</h2><p>${e(v.q)}</p><p>Твой ответ — ${e(v.a[last]||'Пока не знаю')}. ${e(last&&last!==3?v.why[last]:'')}</p><h3>${e(v.why[0])}</h3><p>${e(t.rule)}</p><div class="actions">${last?main('lab','Ещё опыт'):''}${uid?main('copy','Скопировать результат'):''}${btn('save','Сохранить у себя','secondary')}${btn('exit','На главную','chip')}</div><p class="note">${uid?'Отправь ссылку с результатом учителю. ':''}Прогресс сохранится в этом браузере только по твоему желанию.</p>${source(t)}</section>`,'result')
let finale=last?'retry0':demos.includes(t.id)?'finish'+demos.indexOf(t.id):'end0'
say(finale,lines[finale])
}
function saved(){let a=read('saved');render(back()+'<section class="paper"><h2>Сохранённое</h2><p>Только в этом браузере</p>'+(a.map((x,i)=>btn('open:'+i,e(x.t.title)+' · '+(x.last?'Повторить':'Пройдено')+icon('arrow'),'list')).join('')||'Пока нет сохранённых уроков.')+'</section>')}
function route(){
let h=location.hash
if(h==='#debate'){uid=null;t=make('1-9',0);setup();fun=false;debate();return}if(!h)return home()
try{
if(h.startsWith('#lesson=')){
let legacy=decode(h.slice(8))
if(legacy.items&&legacy.id&&typeof legacy.id==='string'&&!legacy.d){
let f=legacy.items.map(v=>({q:v.q,a:v.a,why:v.why}))
t=unpack({id:'ref',title:legacy.title,s:legacy.s,rule:legacy.rule,page:1,items:f});delete t.page;uid=null;setup();toast('Архивный урок · доступен без отчёта');return
}
let obj=decode(h.slice(8));if(!/^[a-f0-9-]{36}$/.test(obj.uid))throw Error();uid=obj.uid;t=restore(obj);setup()
}else if(h.startsWith('#result=')){
let d=decode(h.slice(8)),i=read('lessons').findIndex(x=>x.uid===d.uid)
if(i<0){home();toast('Открой ссылку в браузере автора задания');return}
if(![d.b,d.last].every(n=>[0,1,2,3].includes(n))||!/^[a-f0-9-]{36}$/.test(d.run))throw Error()
render(back()+'<section class="paper"><h2>'+e(read('lessons')[i].title)+'</h2><p>Прогноз — '+(d.b?'понадобился разбор':'верно')+'. Проверка — '+(d.last?'повторить':'верно')+'.</p>'+main('accept','Добавить в отчёт')+'</section>')
$('.primary').onclick=()=>{let a=read(d.uid);if(!a.some(x=>x.run===d.run))save(d.uid,[...a,d]);report(i)}
}else home()
}catch{home();toast('Ссылка повреждена или создана в старой версии')}
}
root.onclick=ev=>{
let el=ev.target.closest('[data-a]');if(!el)return
let [a,k]=el.dataset.a.split(':')
switch(a){
case 'theme':{let dark=document.documentElement.dataset.mode==='dark';document.documentElement.dataset.mode=dark?'light':'dark';save('mode',dark?'light':'dark');break}
case 'home':case 'exit':if(location.hash)history.replaceState(null,'',base);home();break
case 'quickDuel':uid=null;t=make('1-9',0);setup();fun=false;debate();break
case 'duel':debate();break
case 'student':student();break
case 'teacher':teacher();break
case 'saved':saved();break
case 'record':record();break
case 'quick':create(get(k).title);break
case 'report':report(+k);break
case 'copy':(navigator.clipboard?.writeText(link)??Promise.reject()).then(()=>toast('Ссылка скопирована')).catch(()=>prompt('Скопируйте ссылку',link));break
case 'preview':location.hash=link.split('#')[1];break
case 'demo':uid=null;t=make(k,rnd(3)*2);setup();break
case 'fun':case 'calm':fun=a==='fun';document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('selected',x===el));$('.primary').disabled=false;break
case 'style':style=+k;document.querySelectorAll('.style').forEach(x=>x.classList.toggle('selected',x===el));$('#desc').textContent=['Герои сами ведут историю. Остановить её можно в любой момент.','Переключай реплики сам в своём темпе.','Мультфильм с субтитрами без озвучки.'][style];sound=style!==2;$('.sound').innerHTML=icon(sound?'sound':'mute');break
case 'play':intro();break
case 'question':question(0);break
case 'answer':if(state==='question'){b=+k;paused=false;branch()}else{last=+k;result()}break
case 'next':advance();break
case 'pause':paused=!paused;film(state==='movie');break
case 'speed':delay=delay===1?.85:1;film(state==='movie');break
case 'repeat':if(paused){paused=false;film(state==='movie')}else again?.();break
case 'sound':sound=!sound;el.innerHTML=icon(sound?'sound':'mute');el.ariaLabel=sound?'Выключить звук':'Включить звук';if(!paused)again?.();break
case 'lab':paused=false;experiment();break
case 'minus':case 'plus':lab.rows=Math.max(0,Math.min(3,lab.rows+(a==='plus'?1:-1)));paint();break
case 'year':lab.year=+k;paint();break
case 'select':lab.choice=+k;paint();break
case 'branch':branch();break
case 'test':trained?debate():practice();break
case 'try':checkPractice(+k,el);break
case 'dispute':debate();break
case 'dictate':speakProof();break
case 'hint':hints();break
case 'argue':argue();break
case 'skip':case 'verify':question(1);break
case 'save':if(save('saved',[{t,uid,b,last,run},...read('saved').filter(x=>x.run!==run)])){el.disabled=true;el.textContent='Сохранено'}break
case 'open':{let x=read('saved')[k];uid=x.uid;t=x.t;setup();break}
}}

const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',chart:'M4 20V14M11 20V5M18 20V9',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',arrow:'M4 12H20M13 5L20 12L13 19',hat:'M2 9L12 4L22 9L12 14ZM6 12V17Q12 21 18 17V12M22 9V16',search:'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',user:'M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0'}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`

let pref=matchMedia('(prefers-color-scheme: dark)')
document.documentElement.dataset.mode=read('mode',pref.matches?'dark':'light')
pref.onchange=()=>{if(!read('mode',null))document.documentElement.dataset.mode=pref.matches?'dark':'light'}
window.onhashchange=route
route()