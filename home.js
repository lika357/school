const $=id=>document.getElementById(id),theme=document.documentElement.dataset
if(/^#(lesson=|result=|debate$|report=)/.test(location.hash))location.replace('legacy.html'+location.hash)
function icon(){$('theme-icon').setAttribute('href',theme.theme==='dark'?'#sun':'#moon')}
icon()
$('theme-toggle').onclick=()=>{theme.theme=theme.theme==='dark'?'light':'dark';icon();try{localStorage.setItem('mirror-theme',theme.theme)}catch{}}
const info=[
 ['history','mir','Две битвы и один князь','Сопоставь даты, места и противников. Проверь, доказывает ли общий участник, что событие одно.'],
 ['math','pik','Кому досталось больше пиццы?','Раздели две одинаковые пиццы и проверь довод Пика. В конце сравни другие дроби без подсказок.'],
 ['physics','lea','Какая тележка вырвется вперёд?','Измени массу тележки при одной и той же силе. Сравни ускорения и объясни Пику результат.']
]
let current=1
for(const grid of document.querySelectorAll('.lesson-grid'))for(const i of [1,2,0]){
 const e=DATA.episodes[i], [style,img,desc]=info[i], teacher=grid.closest('#teacher'),card=document.createElement(teacher?'button':'a')
 card.className='lesson-card '+style
 card.innerHTML='<span class="meta">'+e.subject+' · '+e.grade+' класс</span><h3>'+e.title+'</h3><p>'+desc+'</p><img alt="" src="'+img+'.svg">'
 if(teacher){card.dataset.id=i;card.onclick=()=>{current=i;update();$('title').scrollIntoView({block:'center',behavior:'smooth'})}}
 else card.href='learn.html?lesson='+i
 grid.append(card)
}
const fields=[...$('pair').querySelectorAll('input')]
function update(){
 const i=current,e=DATA.episodes[i],link=new URL('learn.html?lesson='+i,location.href)
 document.querySelectorAll('[data-id]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.id===i)))
 $('title').textContent=e.title;$('pair').hidden=i!==1;$('url').hidden=true;$('status').textContent=''
 let valid=true,task=e.errorCard.originalTask
 if(i===1){
 const pair=fields.map(x=>x.value.trim())
 valid=pair.every(x=>/^\d{1,2}\/\d{1,2}$/.test(x)&&(( [n,d])=>n<=d&&d>=2&&d<=12)(x.split('/').map(Number)))
 task=valid?'Сравни '+pair.join(' и ')+'.':'Введи две дроби от 0 до 1 со знаменателями от 2 до 12, например 3/8 и 2/4.'
 link.searchParams.set('pair',pair.join(','))
 }
 $('prompt').textContent=task;$('summary').textContent=info[i][3]
 $('share').disabled=!valid||location.protocol==='file:';$('preview').hidden=!valid
 if(location.protocol==='file:')$('status').textContent='Для отправки ссылки открой сайт через сервер.'
 $('url').value=link.href;$('preview').href=link.href+'&preview=1'
}
fields.forEach(x=>x.oninput=update);update()
$('share').onclick=async()=>{try{await navigator.clipboard.writeText($('url').value);$('status').textContent='Ссылка скопирована'}catch{$('url').hidden=false;$('url').select();$('status').textContent='Скопируй выделенную ссылку'}}
const episodeSelect=$('teacher-episode')
DATA.episodes.forEach((e,i)=>episodeSelect.add(new Option(e.title,String(i))))
episodeSelect.value='1'
episodeSelect.onchange=()=>{current=Number(episodeSelect.value);update()}
function teacherStep(step){
 for(const panel of document.querySelectorAll('[data-teacher-step]'))panel.hidden=panel.dataset.teacherStep!==step
 document.querySelector('[data-teacher-step="'+step+'"] h2').focus()
}
for(const h of document.querySelectorAll('[data-teacher-step] h2'))h.tabIndex=-1
// HTTPS origin of the production MIRROR API. Keep credentials on the server.
const teacherApiOrigin='https://mistress-litigation-persistent-highway.trycloudflare.com'
let teacherPass=''
let teacherReady=false
let pendingTeacherLink=null
$('teacher-mode').onclick=()=>{
 teacherReady=!teacherReady
 $('teacher-ai-fields').hidden=teacherReady
 $('teacher-ready-fields').hidden=!teacherReady
 $('teacher-mode').textContent=teacherReady?'Создать по своей теме':'Выбрать готовый урок'
 $('teacher-create').textContent=teacherReady?'Открыть превью':'✦ Создать'
 $('teacher-error').textContent=''
}
$('teacher-create').onclick=async()=>{
 pendingTeacherLink=null
 const topic=$('teacher-topic').value.trim().toLowerCase()
 if(!teacherReady){
 if(!topic){$('teacher-error').textContent='Введите или продиктуйте тему задания.';$('teacher-topic').focus();return}
 const status=$('teacher-error')
 const button=$('teacher-create')
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 if(!local&&!teacherApiOrigin){status.textContent='Публичный сервер генерации ещё не подключён. Можно выбрать готовый урок.';return}
 const headers={'Content-Type':'application/json'}
 if(!local){
 if(!teacherPass)teacherPass=(window.prompt('Введите временный код доступа учителя')||'').trim()
 if(!teacherPass){status.textContent='Для генерации нужен код доступа учителя.';return}
 headers['X-Mirror-Session']=teacherPass
 }
 button.disabled=true;status.textContent='Готовим черновик задания…'
 try{
 const response=await fetch((local?'':teacherApiOrigin)+'/api/ask',{method:'POST',headers,body:JSON.stringify({kind:'teacher_lesson',prompt:`Ты сценарист интерактивного мультфильма MIRROR для школьника. Ориентир — спор Пика о порциях пиццы: герои что-то делают, спорят из-за конкретной ошибки, находят улику, а зритель помогает решить спор.
Верни только JSON. title, question, answer, explanation — короткие строки на русском. scenes — ровно 6 объектов {speaker, line}; speaker: pik, lea или mir; line: до 160 символов. Для каждой реплики добавь emotion (confident, curious, surprised, joyful, skeptical, calm), motion (speak, point, step, react, cheer) и camera (speaker, wide, detail). Меняй планы и жесты по смыслу. Для camera=detail покажи, как герои используют реквизит. В диалоге участвуют все трое.
1–2: начни с действия и проблемы. Пик уверенно предлагает ошибочную, но правдоподобную версию. Лея или Мир замечает конкретную улику и обращается к зрителю. В question попроси предсказать результат или объяснить улику. Не раскрывай ответ.
3–4: после ответа ученика Лея и Мир сравнивают два условия, показывают наблюдаемое изменение или расчёт. Из их действий понятно, почему версия Пика не сработала.
5–6: Пик признаёт ошибку с короткой уместной шуткой. Другой герой применяет вывод к новой ситуации. У каждой реплики есть действие, наблюдение или поворот. Избегай приветствий, повторов и длинных определений.
Добавь prediction {options, correct}, debate {claim, hint, counterQuestion, options, correct}, check {question, hint, explanation, options, correct}. В каждом options ровно три разных коротких русских ответа (до 180 символов), correct — индекс верного с нуля. prediction относится к исходному вопросу. В debate.claim сформулируй ошибочную позицию Пика, в debate.options только один аргумент опровергает её. Подсказка направляет к наблюдению, не выдавая ответ. check.question — другая ситуация на тот же принцип. Возьми новый предмет, другие числа или условие, которых нет в исходном вопросе и в первых четырёх репликах. Не выдавай ответ на проверку до того, как ученик ответит. В check.explanation объясни ответ в одном предложении.
prop — один уместный реквизит из lamp, beaker, ruler, magnet, book, map, cube, pizza, cart, magnifier. Если ничего не подходит, верни пустую строку. Не выдумывай факты или результаты опытов.
Тема: `+topic}),signal:AbortSignal.timeout(49000)})
 const result=await response.json()
 if(response.status===401){teacherPass='';throw Error('Код доступа истёк или неверен. Нажмите «Создать» и введите новый код.') }
 if(!response.ok)throw Error(result.error||'GigaChat не вернул черновик.')
 const draft=JSON.parse(result.content)
 if(!MirrorDraft.valid(draft,true))throw Error('В черновике не хватает вариантов ответа, спора с Пиком или новой задачи. Попробуйте создать черновик ещё раз.')
 $('teacher-meta').textContent='Черновик GigaChat'
 $('title').textContent=draft.title
 $('prompt').textContent=draft.question
 $('summary').textContent='Ответ: '+draft.answer+' · '+draft.explanation

 const scenes=draft.scenes
 if(!Array.isArray(scenes)||scenes.length!==6||!scenes.every(x=>['pik','lea','mir'].includes(x?.speaker)&&typeof x.line==='string'&&x.line.trim()&&x.line.length<=160))throw Error('GigaChat не вернул полный сценарий. Попробуйте создать черновик ещё раз.')
 const sceneList=document.createElement('ol')
 for(const scene of scenes){
 const item=document.createElement('li')
 item.textContent=({pik:'Пик',lea:'Лея',mir:'Мир'})[scene.speaker]+': '+scene.line
 sceneList.append(item)
 }
 $('summary').append(sceneList)
 const answerReview=document.createElement('details');
 const answerTitle=document.createElement('summary');
 answerTitle.textContent='Проверить вопросы и ответы';
 answerReview.append(answerTitle);
 for(const [stage,text,exercise] of [
  ['Первый вопрос',draft.question,draft.prediction],
  ['Спор с Пиком',draft.debate.claim,draft.debate],
  ['Последняя миссия',draft.check.question,draft.check]
 ]){
  const block=document.createElement('section');
  const title=document.createElement('h3');
  title.textContent=stage;
  const question=document.createElement('p');
  question.textContent=text;
  const options=document.createElement('ol');
  exercise.options.forEach((value,i)=>{
   const item=document.createElement('li');
   if(i===exercise.correct){
    const solution=document.createElement('strong');
    solution.textContent='Верный ответ · '+value;
    item.append(solution);
   }else item.textContent=value;
   options.append(item);
  });
  block.append(title,question,options);
  answerReview.append(block);
 }
 $('summary').append(answerReview);
 const link=new URL('https://lika357.github.io/school/learn.html')
 link.searchParams.set('task',JSON.stringify(Object.fromEntries(['title','question','answer','explanation','scenes','prop','prediction','debate','check'].map(k=>[k,draft[k]]))))
 pendingTeacherLink=link.href
 $('url').value=link.href
 $('url').hidden=false
 $('preview').href=new URL('learn.html'+link.search,location.href).href
 $('preview').hidden=false
 $('teacher-confirm').hidden=false
 teacherStep('preview')
 }catch(e){status.textContent=e.name==='TimeoutError'?'GigaChat не ответил вовремя.':e.message}
 finally{button.disabled=false}
 return
 }
 update()
 if($('preview').hidden){$('teacher-error').textContent='Проверьте дроби. Знаменатели должны быть от 2 до 12.';return}
 pendingTeacherLink=$('url').value
 $('teacher-error').textContent=''
 $('teacher-meta').textContent=DATA.episodes[current].subject+' · '+DATA.episodes[current].grade+' класс'
 $('url').hidden=false
 $('teacher-confirm').hidden=false
 teacherStep('preview')
}
$('teacher-confirm').onclick=()=>{
 if(!pendingTeacherLink)return
 $('url').value=pendingTeacherLink
 teacherStep('done')
}
$('teacher-edit').onclick=$('teacher-new').onclick=()=>teacherStep('input')
$('teacher-send').onclick=async()=>{if(!navigator.share)return $('share').click();try{await navigator.share({title:$('title').textContent,url:$('url').value})}catch(e){if(e.name!=='AbortError')$('share').click()}}
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
let recognition
$('teacher-mic').onclick=()=>{
 if(!Speech){$('mic-state').textContent='Диктовка недоступна. Введите тему ниже.';return}
 if(recognition){recognition.stop();return}
 recognition=new Speech();recognition.lang='ru-RU'
 recognition.onstart=()=>{$('mic-state').textContent='Слушаю… Нажмите ещё раз, чтобы закончить.';$('teacher-mic').setAttribute('aria-pressed','true')}
 recognition.onresult=e=>{$('teacher-topic').value=e.results[0][0].transcript;$('mic-state').textContent='Тема записана. Проверьте текст.'}
 recognition.onerror=()=>{$('mic-state').textContent='Диктовка не сработала. Введите тему вручную.'}
 recognition.onend=()=>{recognition=null;$('teacher-mic').setAttribute('aria-pressed','false')}
 try{recognition.start()}catch{recognition=null;$('mic-state').textContent='Введите тему вручную.'}
}
function historyView(){
 let list=[]
 try{list=JSON.parse(localStorage.getItem('mirror_learning_history_33')||'[]').filter(x=>x?.mechanic).reverse()}catch{}
 const root=$('cards');root.replaceChildren()
 function line(box,t,tag='p'){let n=document.createElement(tag);n.textContent=t;box.append(n);return n}
 line(root,list.length?'Результаты хранятся в этом браузере.':'Пока нет карточек. Выбери задачу и объясни свой ответ.').style.marginTop='16px'
 const seen=new Set()
 for(const h of list){
 const i=['history','fraction','race'].indexOf(h.mechanic),k=h.mechanic+JSON.stringify(h.originalPair)
 if(i<0||seen.has(k))continue
 seen.add(k)
 const box=line(root,'','article');box.className='sheet'
 const ok=['confirmed_demo','mastered','review_passed'].includes(h.status)
 line(box,DATA.episodes[i].title,'h3')
 line(box,(ok?'Проверка пройдена':'Нужно разобраться')+' · '+new Date(h.checkedAt).toLocaleDateString('ru'))
 if(h.task)line(box,h.task)
 if(h.selection)line(box,'Твой ответ — '+h.selection)
 if(h.explanation)line(box,'Твоё объяснение — '+h.explanation);if(h.attempts)line(box,'Попыток — '+h.attempts+' · Подсказок — '+(h.hints||0));if(!ok&&h.method)line(box,h.method)
 if(h.nextReviewAt)line(box,'Повторение — '+new Date(h.nextReviewAt).toLocaleDateString('ru'))
 if(h.checks?.length)line(box,'Самостоятельных проверок — '+h.independentChecks)
 const link=line(box,ok?'Повторить →':'Вернуться к задаче →','a')
 link.href='learn.html?lesson='+i+(i===1&&h.originalPair?'&pair='+encodeURIComponent(h.originalPair.map(x=>x.join('/')).join(',')):'')+(ok?'&review='+list.indexOf(h):'')
 }
}
function route(){
 const id=['student','teacher'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
 document.querySelectorAll('.view,[data-nav]').forEach(x=>x.classList.toggle('active',(x.dataset.nav||x.id)===id))
 if(id==='student')historyView()
 scrollTo(0,0)
}
onhashchange=route;onpageshow=route;route()

function displaySharedPractice(){
 const prefix='#practice-link='
 if(!location.hash.startsWith(prefix))return
 document.querySelectorAll('.view').forEach(section=>section.classList.toggle('active',section.id==='practice-link'))
 $('practice-answer').value=''
 $('practice-result').textContent=''
 try{
 const task=JSON.parse(decodeURIComponent(location.hash.slice(prefix.length)))
 if(!['title','question','answer','explanation'].every(k=>typeof task[k]==='string'&&task[k].trim()&&task[k].length<3500))throw Error()
 $('practice-title').textContent=task.title
 $('practice-question').textContent=task.question
 $('practice-check').disabled=false
 $('practice-check').onclick=()=>{
 if(!$('practice-answer').value.trim()){$('practice-result').textContent='Сначала напишите свой ответ.';return}
 $('practice-result').textContent='Ответ для самопроверки: '+task.answer+' '+task.explanation
 }
 }catch{
 $('practice-title').textContent='Ссылка на задание повреждена'
 $('practice-question').textContent=''
 $('practice-check').disabled=true
 }
}
window.addEventListener('hashchange',displaySharedPractice)
displaySharedPractice()
