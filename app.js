import voices from './voices.js'
import {catalog,subjects} from './base.js'
import {poster,frame} from './scene.js'
import {esc} from './art.js'
const $=s=>document.querySelector(s),root=$('#app'),read=(k,d)=>JSON.parse(localStorage.getItem('ms2'+k)||'null')??d,save=(k,v)=>localStorage.setItem('ms2'+k,JSON.stringify(v))
let profile=read('active','Гость'),p=read('user'+profile,{}),mode=null,subject='',grade='',query='',sound=p.sound!==false,t,items,first,last,attempt,assigned,rec,timer,screen,voice,again,slow=false,history=read('lessons',[]),draft=null
const keep=()=>save('user'+profile,p)
const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',chart:'M4 20V14M11 20V5M18 20V9',mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v4',sound:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',arrow:'M4 12H20M13 5L20 12L13 19',hat:'M2 9L12 4L22 9L12 14ZM6 12V17Q12 21 18 17V12M22 9V16',search:'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',user:'M4 21a8 7 0 0 1 16 0M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0'}
const icon=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const btn=(a,l,c='')=>`<button type="button" class="${c}" data-a="${esc(a)}">${l}</button>`
const primary=(a,l)=>btn(a,l+icon('arrow'),'primary')
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3700)}
function stop(){voice?.pause();voice=null;window.speechSynthesis?.cancel()}
function say(id,line){
stop();again=()=>say(id,line);if(!sound)return
let speak=()=>{if(line&&window.speechSynthesis){let u=new SpeechSynthesisUtterance(line);u.lang='ru-RU';u.rate=slow?.78:mode?1.04:.95;u.pitch=mode?1.12:1;speechSynthesis.speak(u)}}
if(!id)return speak()
let clip=Array.isArray(id)?id[0]:id
let a=voice=new Audio(voices[clip]);a.playbackRate=slow?.86:1.04;a.onended=()=>{if(voice===a){if(Array.isArray(id)&&id.length>1){let replay=again;say(id.slice(1),line);again=replay}else if(!Array.isArray(id))speak()}};a.play().catch(()=>{if(voice===a)speak()})
}
function wrap(html,tab='home'){
stop();again=null;screen=tab;if(rec){rec.abort();rec=null}
root.innerHTML=`<header><div>${btn('home','<svg width="39" height="39" viewBox="0 0 40 40"><rect width="40" height="40" rx="13" fill="#7051ef"/><path d="M8 28V12L20 24L32 12V28" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>MIRROR','logo')}<nav>${btn('home',icon('book')+'Уроки',tab==='home'?'active':'')}${btn('progress',icon('chart')+'Мой прогресс',tab==='progress'?'active':'')}${btn('teacher',icon('hat')+'Учителю',tab==='teacher'?'active':'')}</nav>${btn('sound',icon(sound?'sound':'mute'),'audio')}${btn('profile',icon('user')+'<span>'+esc(profile)+'</span>','profile')}</div></header><main>${html}</main>`
$('.audio').ariaLabel=sound?'Выключить звук':'Включить звук';$('.profile').ariaLabel='Профиль '+profile;scrollTo(0,0)
}
const modes=()=>`<div class="modes">${btn('fun','<b>😎</b>С мемами',mode===true?'chosen':'')}${btn('calm','<b>😌</b>Без мемов',mode===false?'chosen':'')}</div>`
const grades=val=>Array.from({length:11},(_,i)=>`<option value="${i+1}" ${val==i+1?'selected':''}>${i+1} класс</option>`).join('')
const due=()=>Object.entries(p.stats||{}).filter(([id,o])=>o.due<=Date.now()&&catalog.some(z=>z.id===id))
function home(){
wrap(`<section class="hero">${poster()}<div class="copy"><small>✦ &nbsp; MIRROR &nbsp; / &nbsp; МУЛЬТУРОКИ</small><h1>Как будем<br>учиться сегодня?</h1><p>Боб и Пип помогут разобраться в ошибках.<br> Выбери, как им с тобой общаться.</p>${modes()}</div></section>
${assigned?`<section class="panel"><small>Задание учителя · ${esc(assigned.s)} · ${assigned.g} класс</small><h2>${esc(assigned.title)}</h2>${primary('start:'+assigned.id,'Открыть задание')}</section>`:''}
${due().length?btn('start:'+due()[0][0],'Пора повторить · '+esc(p.stats[due()[0][0]].title)+icon('arrow'),'notice'):''}
<div class="between"><h2>Библиотека уроков</h2><label class="search">${icon('search')}<input placeholder="Найти тему" value="${esc(query)}" aria-label="Найти тему"></label></div>
<div class="filters">${['Все предметы',...subjects].map((s,i)=>btn('sub:'+i,s,subject===(subjects[i-1]||'')?'selected':'')).join('')}<select id="grade" aria-label="Класс"><option value="">Все классы</option>${grades(grade)}</select></div><div id="grid"></div><footer>Вводные занятия для младших классов знакомят с явлениями и событиями до начала предметного курса.</footer>`)
$('#grade').onchange=e=>{grade=e.target.value;cards()};$('.search input').oninput=e=>{query=e.target.value;cards()};cards()
}
function cards(){
let order=['0-3','1-9','2-1'],all=[...catalog].sort((a,b)=>(order.indexOf(a.id)+4)%4-(order.indexOf(b.id)+4)%4||a.g-b.g)
$('#grid').innerHTML=all.filter(z=>(!subject||z.s===subject)&&(!grade||grade==z.g)&&(z.title+' '+z.s).toLowerCase().includes(query.toLowerCase().trim())).map(z=>{
let i=subjects.indexOf(z.s)
return btn('start:'+z.id,`<div><small>${z.s} · ${z.g} класс</small><h3>${z.title}</h3><span>${p.stats?.[z.id]?.last===0?'✓ Повторить':'Начать'} ${icon('arrow')}</span></div><b class="object">${['🧮','🚀','🏛️'][i] ==='🏛️'&&z.g===1?'🛰️':['🧮','🚀','🏛️'][i]}</b>`,'lesson c'+i)}).join('')||'<p>Совпадений нет. Измени фильтры.</p>'
}
function start(id){
t=assigned?.id===id?assigned:catalog.find(z=>z.id===id)
if(mode===null){wrap('<article><h2>Выбери стиль урока</h2>'+modes()+'</article>','choose');return}
let k=((p.stats?.[id]?.count||0)%3)*2
items=t.items||[t.make(k),t.make(k+1)];attempt=crypto.randomUUID();question(0)
}
function shell(body,n){
wrap(`<article><div class="between"><small>${esc(t.s)} · ${t.g} класс</small>${btn('switch',mode?'😎 С мемами':'😌 Без мемов','soft')}</div><h2>${esc(t.title)}</h2><div class="steps">${['Прогноз','Мультфильм','Проверка','Итог'].map((l,i)=>`<span class="${i<=n?'lit':''}">${l}</span>`).join('')}</div>${body}<div class="tools">${btn('replay',icon('sound')+' Повторить')}${btn('slow',slow?'0,8×':'1×')}${btn('home','К урокам')}</div></article>`,'play')
}
let rerun
function question(j){
let v=items[j],order=[0,1,2]
for(let i=2;i;i--){let a=Math.floor(Math.random()*(i+1));[order[i],order[a]]=[order[a],order[i]]}
rerun=()=>question(j)
shell(`<p>${j?'Примени правило ещё раз без подсказки.':p.stats?.[t.id]?'Вспомни прошлый разбор. Что получится сейчас?':'Выбери ответ. Можно ошибаться!'}</p><h2>${esc(v.q)}</h2><div class="answers">${order.map((a,i)=>btn('answer:'+j+a,'<b>'+'АБВ'[i]+'</b>'+esc(v.a[a]))).join('')}</div>${btn('answer:'+j+'3','Пока не знаю','soft')}`,j*2)
say(j?'check':null,v.q)
}
function movie(n){
let v=items[0],b=first,ok=b===0,unknown=b===3,repeat=b!==0&&p.stats?.[t.id]?.first===b
let text=n===2?t.rule+' '+v.why[0]:unknown?'Начнём с примера. '+t.rule:ok?'Верно! '+v.why[0]:v.why[b]
let newton=t.id==='1-9'||(v.kind==='race'&&v.q.includes('тележку'))
let joke=mode?(ok?'Пингвин ставит лайк!':unknown?'Боб тоже начал с нуля.':b===1?'У Боба завис калькулятор…':'Пип нашёл потерянный шаг!'):''
let prompt=v.kind==='area'?'Что закроет весь пол?':v.kind==='edge'?'Что нужно измерить?':v.kind==='time'?'Какая дата подходит?':'Какой ответ выдержит проверку?'
let a=v.kind==='area'?['Все ряды','Только край']:v.kind==='edge'?['Весь край','Только пол']: [v.a[0],v.a[b===1?2:1]]
let options=[0,1];if(Math.random()<.5)options.reverse()
rerun=()=>movie(n)
shell(`<div class="film">${frame(v,b,n,mode)}</div>${newton?`<div class="experiment"><label>Сила · <b id="fn"></b> Н<input id="force" type="range" min="1" max="36" value="${v.x*3}"></label><label>Масса · <b id="mn"></b> кг<input id="mass" type="range" min="1" max="9" value="3"></label><output id="out"></output></div>`:''}<h3>${n===2?'Развязка':unknown?'Разберём по шагам':(ok?'Верно':'Твой ответ')+' · '+esc(v.a[b])}</h3><p>${repeat&&n!==2?'Такая ошибка уже встречалась. Сравни два варианта. ':''}${esc(text)}</p>${n===2?primary('test','Проверить себя'):`<strong>${esc(prompt)}</strong><div class="actions">${options.map(i=>btn('try:'+i,esc(a[i]),'soft')).join('')}</div><p id="help" role="status">${joke}</p>`}`,1)
if(newton){
const update=()=>{let f=+$('#force').value,m=+$('#mass').value,a=f/m
$('#fn').textContent=f;$('#mn').textContent=m;$('#out').textContent='Ускорение ≈ '+Number(a.toFixed(2)).toLocaleString('ru-RU')+' м/с²'
let car=$('.race');car.querySelector('text').textContent=m+' кг';car.style.animationDuration=(4.8/Math.sqrt(a))+'s';car.style.setProperty('--dx','280px')
$('.movie>text').textContent='Измени силу или массу'
}
$('#force').oninput=$('#mass').oninput=update;update()
}
let original=catalog.find(z=>z.id===t.id)
if(n===1&&original&&!repeat&&[1,2].includes(b)&&v.why[b]===original.make(0).why[b]){
let id=t.id+'-'+b
say(mode?[{area:'joke_area',edge:'joke_perimeter'}[v.kind]||(b===1?'reaction_surprise':'reaction_gaming'),id]:[id],text)
}else say(n===2?null:ok?mode?'correct_fun':'correct':unknown?'reaction_unknown':mode?({area:'joke_area',edge:'joke_perimeter'}[v.kind]||(b===1?'reaction_surprise':'reaction_gaming')):'reaction_curious',text)
}
function finish(){
p.stats??={};let o=p.stats[t.id],days=last?0:first?1:Math.min(14,3+(o?.streak||0)*2)
p.stats[t.id]={first,last,title:t.title,count:(o?.count||0)+1,streak:last||first?0:(o?.streak||0)+1,due:Date.now()+days*86400000,rule:t.rule};keep()
result()
if(t.items)api(t.id,{first,last,attempt}).catch(()=>toast('Результат сохранён только на устройстве'))
}
function result(){
rerun=result;let v=items[1],o=p.stats[t.id],line=(last===3?t.rule:last?v.why[last]:'')+' '+v.why[0]
shell(`${t.items?'<div class="summary">Скопируй ссылку и отправь учителю. В ней только код задания и номера ответов.<br>'+btn('send','Скопировать результат','soft')+'</div>':''}<h2>${last?'Ещё немного практики':first?'Получилось со второй попытки!':'Обе задачи решены!'}</h2><p>${esc(v.q)}</p><p>Твой ответ — ${esc(v.a[last]||'Пока не знаю')}. Верный ответ — <strong>${esc(v.a[0])}</strong>.</p><div class="summary">${esc(line)}</div><p>${last?'Попробуй ещё раз сейчас.':'Повторение — '+new Date(o.due).toLocaleDateString('ru-RU')}</p>${primary(last?'start:'+t.id:'progress',last?'Ещё раз':'Мой прогресс')}`,3)
say(last?'reaction_friend':'done',line)
}
function progress(){
wrap('<article><h2>Мой прогресс</h2><p>'+esc(profile)+' · На этом устройстве</p>'+Object.entries(p.stats||{}).reverse().map(([id,o])=>`<section class="summary"><h3>${esc(o.title)}</h3>${o.last?'Нужно повторить':o.first?'Решено после разбора':'Решено самостоятельно'} · ${o.count} прохожд.<p>${esc(o.rule)}</p>${catalog.some(z=>z.id===id)||assigned?.id===id?btn('start:'+id,'Повторить · '+new Date(o.due).toLocaleDateString('ru-RU'),'soft'):'Открой ссылку учителя'}</section>`).join('')+primary('home','Выбрать урок')+'</article>','progress')
}
function profiles(){
wrap(`<article><h2>Кто учится?</h2><p>Используй псевдоним. Профили хранятся в этом браузере и доступны всем, кто им пользуется.</p><div class="actions">${read('names',['Гость']).map(a=>btn('pick:'+a,esc(a),'soft')).join('')}</div><form><input required maxlength="20" placeholder="Новый псевдоним"><button class="primary">Войти</button></form></article>`,'profile')
$('form').onsubmit=e=>{e.preventDefault();pick($('input').value.trim())}
}
function pick(a){if(!a)return;save('names',[...new Set([...read('names',['Гость']),a])]);save('active',a);profile=a;p=read('user'+a,{});sound=p.sound!==false;mode=null;home()}

const baseURL=location.href.split(/[?#]/)[0]
const encode=obj=>btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
const decode=x=>JSON.parse(decodeURIComponent(escape(atob(x))))
const validId=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/.test(x)
function addResult(id,r){
if(!validId(id)||!validId(r.attempt)||![0,1,2,3].includes(r.first)||![0,1,2,3].includes(r.last))throw Error()
let rows=read('scores'+id,[])
if(!rows.some(x=>x.attempt===r.attempt))save('scores'+id,[...rows,{first:r.first,last:r.last,attempt:r.attempt,n:1}])
}
async function api(id,data,secret){
if(id==='new'){
let key=crypto.randomUUID()
save('activity'+key,data)
return {id:key,secret:true}
}
if(secret)return read('scores'+id,[])
addResult(id,data)
}
async function copyLink(link){
try{await navigator.clipboard.writeText(link);toast('Ссылка скопирована')}catch{prompt('Скопируй ссылку',link)}
}
const field=(name,label,value='',max=400)=>`<label>${label}<input required maxlength="${max}" name="${name}" value="${esc(value)}"></label>`
function teacher(z){
let d=z?{s:z.s,title:z.title,g:z.g,rule:z.rule,items:[z.make(0),z.make(1)]}:draft||read('draft',{})
wrap(`<article><h2>Студия учителя</h2><p>Назови тему или продиктуй вопрос. После паузы текст сохранится в черновике. Распознавание речи может использовать сервис браузера. Не называй личные данные.</p>
<div class="actions">${btn('record',icon('mic')+' Записать','primary')}<span id="status" role="status">Диктовка в выбранное поле</span></div>
<label>Готовый сценарий<select id="template"><option value="">Своя тема</option>${catalog.map(x=>`<option value="${x.id}" ${x.id===z?.id?'selected':''}>${x.g} · ${x.title}</option>`).join('')}</select></label>
<form><div class="pair">${field('s','Предмет',d.s,60)}<label>Класс<select name="g">${grades(d.g)}</select></label></div>${field('title','Тема',d.title,100)}${field('rule','Правило простыми словами',d.rule)}
${[0,1].map(i=>{let v=d.items?.[i];return `<fieldset><legend>${i?'Самостоятельная проверка':'Первый вопрос'}</legend>${field('q'+i,'Условие',v?.q)}${[0,1,2].map(j=>`<div class="pair">${field('a'+i+j,j?'Ошибка '+j:'Верный ответ',v?.a[j])}${field('w'+i+j,j?'Почему это ошибка?':'Ход решения',v?.why[j])}</div>`).join('')}</fieldset>`}).join('')}
<p>Любой, у кого есть ссылка, увидит задание. Ученик сможет прислать ссылку с результатом. Открой её в этом браузере и подтверди добавление в отчёт. Имена не передаются.</p><button class="primary">Создать ссылку ${icon('arrow')}</button></form>
<h3>Мои задания</h3>${history.map((h,i)=>btn('report:'+i,esc(h.title)+icon('arrow'),'soft')).join('')||'Пока пусто'}</article>`,'teacher')
let f=$('form'),target=f.elements.title
function collect(){
let val=k=>f.elements[k].value.trim()
return {s:val('s'),title:val('title'),rule:val('rule'),g:+val('g'),items:[0,1].map(i=>({q:val('q'+i),a:[0,1,2].map(j=>val('a'+i+j)),why:[0,1,2].map(j=>val('w'+i+j))}))}
}
f.onfocusin=e=>{if(e.target.tagName==='INPUT'){target=e.target;$('#status').textContent='Поле · '+target.parentNode.firstChild.textContent}}
f.oninput=()=>{draft=collect();save('draft',draft)}
$('#template').onchange=e=>{draft={};teacher(catalog.find(x=>x.id===e.target.value))}
$('[data-a=record]').onclick=e=>{
e.stopPropagation()
if(rec){rec.stop();return}
let C=window.SpeechRecognition||window.webkitSpeechRecognition,info=$('#status'),button=e.currentTarget
if(!C){info.textContent='Диктовка недоступна. Попробуй Chrome или ввод с клавиатуры.';target.focus();return}
let r=rec=new C(),input=target,prev=input.value,failed=false,timeout
r.lang='ru-RU';r.interimResults=true;r.continuous=true
r.onresult=ev=>{
if(rec!==r)return
let line=Array.from(ev.results,x=>x[0].transcript).join(' ').trim()
input.value=(prev+' '+line).trim().slice(0,input.maxLength);f.oninput()
info.textContent=line;clearTimeout(timeout);timeout=setTimeout(()=>r.stop(),2200)
}
r.onerror=()=>{failed=true;info.textContent='Проверь доступ к микрофону и распознаванию речи.'}
r.onend=()=>{clearTimeout(timeout);if(rec!==r)return;rec=null;button.innerHTML=icon('mic')+' Записать';if(!failed&&input===f.elements.title&&!prev&&!f.elements.q0.value){
let norm=x=>x.toLowerCase().replace(/ё/g,'е').replace(/[^а-я0-9 ]/gi,'').trim()
let found=catalog.find(x=>norm(input.value).includes(norm(x.title)))
if(found){teacher(found);$('form').oninput();toast('Подставлен сценарий. Проверь вопросы.');return}
}
if(!failed)info.textContent=input.value!==prev?'Черновик сохранён':'Не слышно речи. Попробуй ещё раз.'}
try{r.start();button.textContent='◉ Стоп';info.textContent='Слушаю…'}catch{rec=null;info.textContent='Не удалось начать запись'}
}
f.onsubmit=async e=>{
e.preventDefault();let data=collect()
if(data.items.some(v=>new Set(v.a.map(x=>x.toLowerCase())).size!==3))return toast('Варианты ответа должны отличаться')
if(z&&JSON.stringify(data.items)===JSON.stringify(d.items.map(({q,a,why})=>({q,a,why}))))data.items=d.items
let button=f.querySelector('button');button.disabled=true
try{let key=await api('new',data);history.unshift({...key,title:data.title});save('lessons',history);draft=null;save('draft',{});report(0)}catch{toast('Не удалось создать ссылку. Проверь поля и соединение.');button.disabled=false}
}
}
async function report(i){
let h=history[i],link=baseURL+'#lesson='+encode({id:h.id,...read('activity'+h.id,{})})
wrap(`<article><h2>${esc(h.title)}</h2><label>Ссылка для учеников ${location.hostname==='127.0.0.1'?'· работает только на этом компьютере':''}<input readonly value="${esc(link)}"></label><div class="actions">${btn('copy','Копировать ссылку','primary')}${btn('report:'+i,'Обновить','soft')}</div><div id="report">Загружаем отчёт…</div>${btn('teacher','В студию','soft')}</article>`,'teacher')
try{let rows=await api(h.id,null,h.secret),count=fn=>rows.filter(fn).reduce((a,r)=>a+r.n,0)
if($('#report'))$('#report').innerHTML=`<h3>Завершено попыток · ${count(()=>true)}</h3><p>Верно сразу — ${count(r=>!r.first)}<br>Справились после ошибки — ${count(r=>r.first&&!r.last)}<br>Нужно повторить — ${count(r=>r.last)}</p><p>Первый вопрос · ошибка 1 — ${count(r=>r.first===1)}, ошибка 2 — ${count(r=>r.first===2)}, без ответа — ${count(r=>r.first===3)}</p>`}catch{toast('Отчёт недоступен')}
}
root.onclick=e=>{
let el=e.target.closest('button[data-a]');if(!el)return
let [a,...rest]=el.dataset.a.split(':'),k=rest.join(':')
switch(a){
case 'sound':sound=!sound;p.sound=sound;keep();el.innerHTML=icon(sound?'sound':'mute');el.ariaLabel=sound?'Выключить звук':'Включить звук';if(sound)again?.();else stop();break
case 'home':home();break
case 'profile':profiles();break
case 'pick':pick(k);break
case 'progress':progress();break
case 'teacher':teacher();break
case 'report':report(+k);break
case 'copy':copyLink($('input').value);break
case 'send':copyLink(baseURL+'#result='+encode({id:t.id,first,last,attempt}));break
case 'accept':addResult(incoming.id,incoming);report(history.findIndex(x=>x.id===incoming.id));break
case 'fun':case 'calm':mode=a==='fun';if(screen==='choose')start(t.id);else{document.querySelectorAll('.modes button').forEach(x=>x.classList.toggle('chosen',x===el));if(assigned)start(assigned.id);else $('.between').scrollIntoView({behavior:'smooth'})}break
case 'sub':subject=subjects[k-1]||'';document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('selected',x===el));cards();break
case 'start':start(k);break
case 'answer':if(k[0]==='0'){first=+k[1];movie(1)}else{last=+k[1];finish()}break
case 'try':if(k==='0')movie(2);else{el.disabled=true;$('#help').textContent=t.rule;say('reaction_friend',t.rule)}break
case 'test':question(1);break
case 'switch':mode=!mode;rerun();break
case 'replay':sound=true;$('.audio').innerHTML=icon('sound');again?.();break
case 'slow':slow=!slow;el.textContent=slow?'0,8×':'1×';again?.();break
}}

let incoming
function launch(){
assigned=null;mode=null
try{
if(location.hash.length>45000)throw Error()
if(location.hash.startsWith('#lesson=')){
let z=decode(location.hash.slice(8))
if(!validId(z.id)||!Array.isArray(z.items)||z.items.length!==2||![z.s,z.title,z.rule].every(v=>typeof v==='string'&&v.length<=400)||!Number.isInteger(z.g)||z.g<1||z.g>11)throw Error()
for(let v of z.items){
if(typeof v.q!=='string'||!['a','why'].every(k=>Array.isArray(v[k])&&v[k].length===3&&v[k].every(l=>typeof l==='string'&&l.length<=400)))throw Error()
if(!['groups','area','edge','race','time','sum','steps','water','light','heat','magnet'].includes(v.kind)||![v.x,v.y].every(n=>Number.isInteger(n)&&n>0&&n<=(v.kind==='time'?2200:16))){delete v.kind;delete v.x;delete v.y}
}
assigned=z
}else if(location.hash.startsWith('#result=')){
incoming=decode(location.hash.slice(8))
let h=history.find(x=>x.id===incoming.id)
if(!h){home();toast('Открой результат в браузере автора задания');return}
if(![incoming.first,incoming.last].every(i=>[0,1,2,3].includes(i))||!validId(incoming.attempt))throw Error()
wrap(`<article><h2>${esc(h.title)}</h2><p>Результат по ссылке. Первый ответ — ${incoming.first?'нужен разбор':'верно'}, проверка — ${incoming.last?'нужно повторить':'верно'}.</p>${primary('accept','Добавить в отчёт')}</article>`,'teacher');return
}
home()
}catch{assigned=null;home();toast('Ссылка повреждена')}
}
window.onhashchange=launch
launch()
