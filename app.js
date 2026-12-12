import {opening} from './opening.js'
import {esc as e} from './art.js'
import {catalog} from './base.js'
import {lines} from './script.js'
import {scene,badge,cover} from './stage.js'
import {match,demos,get,make,research,rnd,shuffle,encode,decode,unpack} from './engine.js'
import voices from './voices.js'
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
root.innerHTML=`<header><div>${btn('home','<svg viewBox="0 0 46 46" width="42" height="42"><defs><linearGradient id="lg" x2="1" y2="1"><stop stop-color="#95eb3c"/><stop offset=".52" stop-color="#13c96b"/><stop offset="1" stop-color="#00b6c4"/></linearGradient></defs><rect x="1" y="1" width="44" height="44" rx="15" fill="url(#lg)"/><path d="M11 31V14L23 25L35 14V31" fill="none" stroke="white" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round"/></svg>MIRROR','brand')}<div class="top">${btn('saved',icon('book')+'<span>Сохранённое</span>','saved')}${btn('sound',icon(sound?'sound':'mute'),'sound')}</div></div></header><main>${html}</main>`
$('.sound').ariaLabel=sound?'Выключить звук':'Включить звук';$('.saved').ariaLabel='Сохранённое';scrollTo(0,0)
}
const back=(a='home',title='На главную')=>btn(a,'← '+title,'back')
function home(){
uid=null;link=null
render(`<section class="hero"><div><div class="tag"><i></i> Интерактивные мультуроки</div><h1>А что, если<br>я <em>ошибусь?</em></h1><p>Боб и Пип покажут, что случится по твоей версии. А потом ты сам всё проверишь в опыте.</p><div class="roles">${main('student','Я ученик')}${btn('teacher','Я учитель'+icon('mic'),'secondary')}</div></div>${cover()}</section>
<section class="library"><div class="row"><h2>Попробуй мультурок</h2><span class="muted">Без регистрации</span></div>${demoCards()}</section><footer>MIRROR · Независимый образовательный проект</footer>`)
}
function demoCards(){return '<div class="cards">'+demos.map((id,i)=>btn('demo:'+id,`<div><small>${get(id).s} · ${get(id).g} класс</small><h3>${['Доставка на Луну','Танцпол для Боба','Машина времени'][i]}</h3><span>${get(id).title}</span></div>${badge(i)}`,'card c'+i)).join('')+'</div>'}
function student(){
render(back()+'<section class="paper"><h2>Открыть урок</h2><p>Вставь ссылку учителя или выбери мультурок ниже.</p><form><input type="url" required placeholder="Ссылка на урок" aria-label="Ссылка на урок"><button class="primary">Открыть</button></form></section>'+demoCards(),'student')
$('form').onsubmit=ev=>{ev.preventDefault();try{let u=new URL($('input').value);if(!u.hash.startsWith('#lesson='))throw Error();location.hash=u.hash}catch{toast('Нужна ссылка MIRROR на урок')}}
}
function teacher(){
let list=read('lessons')
render(back()+`<section class="paper center"><small>Студия учителя</small><h2>О чём будет урок?</h2><p>Нажмите на микрофон и назовите тему. После паузы появится ссылка для учеников.</p>${btn('record',icon('mic'),'record')}<strong id="status" role="status">Записать тему</strong><form><input aria-label="Тема" list="topics" maxlength="100" required placeholder="Например, второй закон Ньютона"><datalist id="topics">${catalog.map(z=>'<option>'+z.title+'</option>').join('')}</datalist><button class="primary">Создать</button></form><div class="actions">${demos.map(id=>btn('quick:'+id,get(id).title,'chip')).join('')}</div><details><summary>Дополнительно · локальный ИИ</summary><label class="ai"><input type="checkbox" id="writer"> Придумать вступление с Qwen на устройстве</label><p class="note">Экспериментально. Для первой загрузки модели потребуется несколько сотен МБ и WebGPU. Текст темы обрабатывается в браузере. Вопросы и правильные ответы собираются отдельно.</p></details><p class="note">33 встроенные темы. Для других ищем материал в русской Википедии. Диктовка может использовать сервис браузера. Называйте только тему.</p></section>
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
async function ai(z){
 if(!navigator.gpu)return []
 return new Promise(resolve=>{
 let w=new Worker('./writer.js',{type:'module'})
 let finish=v=>{clearTimeout(limit);w.terminate();resolve(v)}
 let limit=setTimeout(()=>finish([]),90000)
 w.onerror=()=>finish([])
 w.onmessage=ev=>finish(ev.data)
 w.postMessage({title:z.title,rule:z.rule})
 })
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
let h={uid:crypto.randomUUID(),title:z?.title||d.title,d}
if($('#writer').checked){
 info.textContent='Готовлю диалог с локальной моделью…'
 h.story=await ai(unpack(d)).catch(()=>[])
 if(job!==n)return
 if(h.story.length!==2)toast('ИИ недоступен. Использую встроенный сценарий.')
}
let list=[h,...read('lessons')];save('lessons',list);report(0,h)
}catch{if(n===job)info.textContent='Не удалось найти достаточно материала. Уточните название или выберите тему из подсказок.'}
}
const source=z=>z.page?`<p class="note">Фрагменты статьи «<a href="https://ru.wikipedia.org/?curid=${z.page}" target="_blank" rel="noopener noreferrer">${e(z.title)}</a>», авторы Википедии, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Адаптировано для заданий.</p>`:''
function report(i,h=read('lessons')[i]){
let z=restore(h),scores=read(h.uid)
link=base+'#lesson='+encode({uid:h.uid,d:h.d,story:h.story})
render(back('teacher','В студию')+`<section class="paper"><small>Урок готов</small><h2>${e(z.title)}</h2><p>Ученик откроет ссылку и сразу выберет стиль мультфильма.</p><input readonly aria-label="Ссылка" value="${e(link)}"><div class="actions">${main('copy','Скопировать ссылку')}${btn('preview','Посмотреть урок','secondary')}</div><details><summary>Посмотреть вопросы и ответы</summary>${z.story?z.story.map(x=>'<p>'+e(x)+'</p>').join(''):''}${z.items.map(v=>'<p>'+e(v.q)+'</p><strong>'+e(v.why[0])+'</strong>').join('')}${source(z)}</details><h3>Получено результатов · ${scores.length}</h3><p>Верно сразу — ${scores.filter(x=>!x.b).length}. После разбора — ${scores.filter(x=>x.b&&!x.last).length}. Нужно повторить — ${scores.filter(x=>x.last).length}.</p><p class="note">Откройте ссылку с результатом от ученика в этом браузере. Самоотчёты подходят для практики, их можно менять.</p></section>`,'report')
}
function setup(){
run=crypto.randomUUID();fun=null;style=0;b=3;last=3;paused=false
render(back()+`<section class="paper center"><small>${e(t.s)} · Без регистрации</small><h2>${e(t.title)}</h2><h3>Как будем общаться?</h3><div class="actions">${btn('fun','😎 С мемами','choice')}${btn('calm','🙂 Без мемов','choice')}</div><h3>Как смотреть?</h3><div class="actions">${['Кино','По шагам','Без звука'].map((l,i)=>btn('style:'+i,l,'style '+(!i?'selected':''))).join('')}</div><p id="desc">Герои сами ведут историю. Остановить её можно в любой момент.</p>${main('play','Начать урок')}${source(t)}</section>`,'setup')
$('.primary').disabled=true
}
function bar(n){
return `<div class="row"><small>${e(t.title)}</small>${btn('exit','Выйти','back')}</div><div class="steps">${['Сюжет','Прогноз','Разбор','Опыт','Проверка'].map((s,i)=>`<span class="${i<=n?'lit':''}">${s}</span>`).join('')}</div>`
}
function intro(){
let id=t.id
let ids=id==='1-9'?[fun?'pizza0':'pizza2','start1']:id==='0-3'?[fun?'floor0':'intro1','floor1']:id==='2-1'?[fun?'space0':'space3','start1']:[fun?'intro0':'intro1','start1']
seq=t.story?t.story.map((x,i)=>['','intro',x]):ids.map(key=>[key,'intro']);idx=0;film(false)
}
function branch(){
let v=t.items[0],id=t.id
seq=[]
let push=(key,phase,line)=>seq.push([key,phase,line])
if(!b)push('wow0','guess')
else if(b===3)push('help0','guess')
else if(id==='1-9'){push(b===1?'rush0':'load0','guess');push(b===1?'rush1':'load1','guess')}
else if(id==='0-3'){push(b===1?'tape0':'row0','guess');push(b===1?'tape1':'row1','guess')}
else{push('compare0','guess');push(get(id)&&v.why[b]===get(id).make(0).why[b]?id+'-'+b:'','guess',v.why[b])}
if(fun&&b&&b!==3)push(id==='1-9'?'pizza1':rnd(2)?'joke0':'joke1','joke')
if(id==='1-9'){push('pizza3','guess');push('force0','heavy');push('force1','solve')}
else if(id==='0-3'){push('tile0','row');push('tile1','solve')}
else if(id==='2-1'){push('space1','satellite');push('space2','solve')}
else push('','solve',t.rule)
push('','solve',v.why[0])
idx=0;film(true)
}
function film(after){
let [key,phase,custom]=seq[idx],speaker=(key?/[13]$/.test(key):idx%2)?'Пип':'Боб',line=custom||lines[key],v=t.items[0]
let pic=phase==='intro'?opening(t,idx,speaker):scene(t,v,b,phase,speaker)
render(`<section class="player">${bar(after?2:0)}<div class="screen ${paused?'paused':''}">${pic}<span class="count">${idx+1} / ${seq.length}</span></div>
<div class="speech"><b>${speaker}</b> ${e(line)}</div>
<div class="row controls">${btn('repeat','↻ Повторить')}${btn('pause',paused?'▶ Дальше':'Ⅱ Пауза')}${btn('speed',delay===1?'1×':'0,85×')}${main('next',idx===seq.length-1?after?'В опыт':'К вопросу':'Далее')}</div>${btn(after?'lab':'question',after?'Перейти к опыту':'Перейти к вопросу','back')}</section>`,after?'movie':'intro')
if(!paused)say(key,line,style===1?null:advance)
}
function advance(){
let after=state==='movie';paused=false
if(++idx<seq.length)film(after);else after?experiment():question(0)
}
function question(j){
let v=t.items[j]
render(`<section class="player">${bar(j?4:1)}<section class="paper"><small>${j?'Новая задача':'Твой прогноз'}</small><h2>${e(v.q)}</h2><div class="answers">${shuffle([0,1,2]).map((i,k)=>btn('answer:'+i,'<b>'+'АБВ'[k]+'</b>'+e(v.a[i]))).join('')}</div>${btn('answer:3','Пока не знаю','back')}${btn('repeat',icon('sound')+' Повторить','back')}</section></section>`,j?'check':'question')
say('',v.q)
}
function experiment(){
let v=t.items[0],id=t.id,task='',ui=''
lab={m:4,f:v.x*3,rows:1,year:v.y,choice:b===1?1:2}
if(id==='1-9'){
task='Добейся ускорения '+v.x+' м/с². Измени силу или массу.'
ui='<label>Сила <output id="f"></output><input type="range" min="1" max="45" id="force" value="'+lab.f+'"></label><label>Масса <output id="m"></output><input type="range" min="1" max="9" id="mass" value="4"></label>'
}else if(id==='0-3'){
task='Закрой весь пол. В каждом ряду '+v.x+' плиток.'
ui=btn('minus','− Ряд','secondary')+btn('plus','+ Ряд','secondary')
}else if(v.kind==='time'){
task=v.q;ui=shuffle(v.a).map(a=>btn('year:'+a,e(a),'chip')).join('')
}else{
task=v.q;ui=shuffle([0,1,2]).map(i=>btn('select:'+i,e(v.a[i]),'chip')).join('')
}
render(`<section class="player">${bar(3)}<div class="screen"></div><h3>${e(task)}</h3><div class="actions lab">${ui}</div><p id="feedback" aria-live="polite"></p>${main('test','Проверить себя')}${btn('branch','Повторить разбор','back')}</section>`,'lab')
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
$('.screen').innerHTML=scene(t,v,b,ok?'solve':'guess','',lab)
$('#feedback').textContent=ok?'Получилось! '+(id==='1-9'?'Обе тележки разгоняются одинаково.':v.why[0]):msg
$('.primary').disabled=!ok
}
function result(){
let v=t.items[1]
link=uid?base+'#result='+encode({uid,run,b,last}):null
render(`<section class="paper"><small>${e(t.title)}</small><h2>${last?'Попробуем ещё раз?':b?'Теперь получилось!':'Обе задачи решены!'}</h2><p>${e(v.q)}</p><p>Твой ответ — ${e(v.a[last]||'Пока не знаю')}. ${e(last&&last!==3?v.why[last]:'')}</p><h3>${e(v.why[0])}</h3><p>${e(t.rule)}</p><div class="actions">${last?main('lab','Ещё опыт'):''}${uid?main('copy','Скопировать результат'):''}${btn('save','Сохранить у себя','secondary')}${btn('exit','На главную','chip')}</div><p class="note">${uid?'Отправь ссылку с результатом учителю. ':''}Прогресс сохранится в этом браузере только по твоему желанию.</p>${source(t)}</section>`,'result')
say(last?'retry1':'end0',last?lines.retry1:lines.end0)
}
function saved(){let a=read('saved');render(back()+'<section class="paper"><h2>Сохранённое</h2><p>Только в этом браузере</p>'+(a.map((x,i)=>btn('open:'+i,e(x.t.title)+' · '+(x.last?'Повторить':'Пройдено')+icon('arrow'),'list')).join('')||'Пока нет сохранённых уроков.')+'</section>')}
function route(){
let h=location.hash
if(!h)return home()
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
case 'home':case 'exit':if(location.hash)history.replaceState(null,'',base);home();break
case 'student':student();break
case 'teacher':teacher();break
case 'saved':saved();break
case 'record':record();break
case 'quick':create(get(k).title);break
case 'report':report(+k);break
case 'copy':navigator.clipboard.writeText(link).then(()=>toast('Ссылка скопирована')).catch(()=>prompt('Скопируйте ссылку',link));break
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
case 'test':question(1);break
case 'save':if(save('saved',[{t,uid,b,last,run},...read('saved').filter(x=>x.run!==run)])){el.disabled=true;el.textContent='Сохранено'}break
case 'open':{let x=read('saved')[k];uid=x.uid;t=x.t;setup();break}
}}

const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',chart:'M4 20V14M11 20V5M18 20V9',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',arrow:'M4 12H20M13 5L20 12L13 19',hat:'M2 9L12 4L22 9L12 14ZM6 12V17Q12 21 18 17V12M22 9V16',search:'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',user:'M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0'}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`

window.onhashchange=route
route()