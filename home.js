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
const localStudio=['localhost','127.0.0.1'].includes(location.hostname)
const teacherService=localStudio?'':teacherApiOrigin
let teacherPass=''
let teacherReady=false
let pendingTeacherLink=null
let materialRequest=null
let creatingLesson=false

function teacherHeaders(type){
 const headers={'Content-Type':type}
 if(localStudio)return headers
 if(!teacherService)throw Error('Публичный сервер генерации ещё не подключён.')
 if(!teacherPass)teacherPass=(window.prompt('Введите временный код доступа учителя')||'').trim()
 if(!teacherPass)throw Error('Нужен код доступа учителя.')
 headers['X-Mirror-Session']=teacherPass
 return headers
}

function teacherAccess(response){
 if(response.status!==401)return
 teacherPass=''
 throw Error('Код доступа истёк или неверен. Повторите действие и введите новый код.')
}

function syncTeacherCreate(){
 $('teacher-create').disabled=creatingLesson||(!teacherReady&&materialRequest!==null)
}

function clearMaterial(){
 materialRequest?.abort()
 materialRequest=null
 $('teacher-file').value=''
 $('material-name').textContent=''
 $('material-text').value=''
 $('material-file').hidden=$('material-preview').hidden=true
 $('material-status').textContent=''
 syncTeacherCreate()
}

$('teacher-attach').onclick=()=>$('teacher-file').click()
$('material-remove').onclick=()=>{
 clearMaterial()
 $('teacher-attach').focus()
}
$('teacher-file').onchange=async()=>{
 const file=$('teacher-file').files[0]
 if(!file)return
 clearMaterial()
 $('teacher-error').textContent=''
 const format=file.name.split('.').pop().toLowerCase()
 const status=$('material-status')
 $('material-name').textContent=file.name
 $('material-file').hidden=false
 if(!['pdf','docx','txt'].includes(format)||!file.size||file.size>5*1024*1024){
  status.textContent=!file.size?'Выбранный файл пуст.':'Выберите PDF, DOCX или TXT размером до 5 МБ.'
  return
 }
 const controller=new AbortController()
 materialRequest=controller
 syncTeacherCreate()
 status.textContent='Читаем файл…'
 try{
  const headers=teacherHeaders('application/octet-stream')
  const response=await fetch(teacherService+'/api/material?format='+format,{
   method:'POST',headers,body:file,signal:AbortSignal.any([controller.signal,AbortSignal.timeout(24000)])
  })
  if(materialRequest!==controller)return
  teacherAccess(response)
  const result=await response.json()
  if(!response.ok||typeof result.text!=='string')throw Error(result.error||'Не удалось прочитать файл.')
  $('material-text').value=result.text
  $('material-preview').hidden=false
  status.textContent=result.truncated?'Показаны первые 10 000 символов. Если нужного задания здесь нет, загрузите отдельный фрагмент.':'Текст извлечён. Проверьте его перед созданием урока.'
 }catch(error){
  if(materialRequest!==controller)return
  status.textContent=error.name==='TimeoutError'?'Сервер слишком долго читает файл. Попробуйте меньший документ.':
   error instanceof TypeError?(localStudio?'Не удалось подключиться к локальному серверу.':'Публичный сервер недоступен.'):error.message
  if(error instanceof TypeError&&!localStudio){
   const link=document.createElement('a')
   link.href='http://127.0.0.1:4184/index.html#teacher'
   link.textContent='Открыть локальную студию'
   status.append(' ',link)
  }
 }finally{
  if(materialRequest===controller){
   materialRequest=null
   syncTeacherCreate()
  }
 }
}

$('teacher-mode').onclick=()=>{
 window.activeMirrorMic?.abort();
 teacherReady=!teacherReady
 $('teacher-ai-fields').hidden=teacherReady
 $('teacher-ready-fields').hidden=!teacherReady
 $('teacher-mode').textContent=teacherReady?'Создать по своей теме':'Выбрать готовый урок'
 $('teacher-create').textContent=teacherReady?'Открыть превью':'✦ Создать'
 $('teacher-error').textContent=''
 syncTeacherCreate()
}
$('teacher-create').onclick=async()=>{
 pendingTeacherLink=null
 const topic=$('teacher-topic').value.trim()
 if(!teacherReady){
 const status=$('teacher-error')
 const material=$('material-text').value.trim()
 if(!$('material-file').hidden&&!material){
  status.textContent='Проверьте текст материала, замените файл или уберите его.'
  const field=$('material-preview').hidden?$('teacher-attach'):$('material-text')
  field.focus()
  return
 }
 if(!topic&&!material){status.textContent='Введите тему или прикрепите материал.';$('teacher-topic').focus();return}
 creatingLesson=$('teacher-mode').disabled=$('teacher-attach').disabled=$('material-remove').disabled=$('material-text').readOnly=true
 syncTeacherCreate()
 status.textContent='Готовим черновик задания…'
 try{
 const headers=teacherHeaders('application/json')
 const response=await fetch(teacherService+'/api/ask',{method:'POST',headers,body:JSON.stringify({kind:'teacher_lesson',material:material||undefined,prompt:`Ты сценарист интерактивного мультфильма MIRROR для школьника. Ориентир — спор Пика о порциях пиццы: герои что-то делают, спорят из-за конкретной ошибки, находят улику, а зритель помогает решить спор.
Верни только JSON. title, question, answer, explanation — короткие строки на русском. scenes — ровно 6 объектов {speaker, line}; speaker: pik, lea или mir; line: до 160 символов. Для каждой реплики добавь emotion (confident, curious, surprised, joyful, skeptical, calm), motion (speak, point, step, react, cheer) и camera (speaker, wide, detail). Меняй планы и жесты по смыслу. Для camera=detail покажи, как герои используют реквизит. В диалоге участвуют все трое.
1–2: начни с действия и проблемы. Пик уверенно предлагает ошибочную, но правдоподобную версию. Лея или Мир замечает конкретную улику и обращается к зрителю. В question попроси предсказать результат или объяснить улику. Не раскрывай ответ.
3–4: после ответа ученика Лея и Мир сравнивают два условия, показывают наблюдаемое изменение или расчёт. Из их действий понятно, почему версия Пика не сработала.
5–6: Пик признаёт ошибку с короткой уместной шуткой. Другой герой применяет вывод к новой ситуации. У каждой реплики есть действие, наблюдение или поворот. Избегай приветствий, повторов и длинных определений.
Добавь prediction {options, correct}, debate {claim, hint, counterQuestion, options, correct}, check {question, hint, explanation, options, correct}. Для каждого options напиши три разных коротких варианта до 140 символов. Варианты — готовые ответы или утверждения, без вопросов к ученику. correct — индекс единственного верного варианта с нуля. prediction относится к исходному вопросу. В debate.claim сформулируй ошибочную позицию Пика; ровно один готовый аргумент из debate.options должен опровергать её. Подсказка направляет к наблюдению. В check.question приведи новую ситуацию на тот же принцип, а check.options должны отвечать именно на этот вопрос. В check.explanation объясни ответ одним предложением.
Добавь routes из двух объектов {choice, observation, explanation}, по одному на каждый неверный индекс prediction. choice — индекс с нуля. observation — реплика Леи с конкретной проверкой ошибочной догадки, explanation — реплика Мира о результате и причине. Обе до 140 символов. Проверки должны различаться по смыслу. Общую завязку, жесты и монтаж ветки соберёт сайт.
prop — один уместный реквизит из lamp, beaker, ruler, magnet, book, map, cube, pizza, cart, magnifier. Если ничего не подходит, верни пустую строку. Не выдумывай факты или результаты опытов.
Тема: `+(topic||'Определи тему по прикреплённому материалу.')}),signal:AbortSignal.timeout(123000)})
 teacherAccess(response)
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'GigaChat не вернул черновик.')
 const draft=JSON.parse(result.content)
 if(!MirrorDraft.valid(draft,true))throw Error('В черновике не хватает вариантов ответа, спора с Пиком или новой задачи. Попробуйте создать черновик ещё раз.')
 $('teacher-meta').textContent=result.source==='catalog'?'Готовый урок по теме':material?'Черновик GigaChat по материалу':'Черновик GigaChat'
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
 link.hash='task='+encodeURIComponent(JSON.stringify(Object.fromEntries(['title','question','answer','explanation','scenes','prop','prediction','debate','check','routes'].map(k=>[k,draft[k]]))))
 pendingTeacherLink=link.href
 $('url').value=link.href
 $('url').hidden=false
 $('preview').href=new URL('learn.html'+link.hash,location.href).href
 $('preview').hidden=false
 $('teacher-confirm').hidden=false
 teacherStep('preview')
 }catch(e){
  const connection=e instanceof TypeError||e.name==='TimeoutError'||e.name==='AbortError';
  status.textContent=e.name==='TimeoutError'?'Генерация заняла слишком много времени. Попробуйте ещё раз.':
   connection?'Не удалось подключиться к серверу генерации.':e.message;
  if(connection&&!localStudio){
   const link=document.createElement('a');
   link.href='http://127.0.0.1:4184/index.html#teacher';
   link.textContent='Открыть генерацию на этом компьютере';
   status.append(document.createElement('br'),link);
  }
 }
 finally{
  creatingLesson=$('teacher-mode').disabled=$('teacher-attach').disabled=$('material-remove').disabled=$('material-text').readOnly=false
  syncTeacherCreate()
 }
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
$('teacher-edit').onclick=()=>teacherStep('input')
$('teacher-new').onclick=()=>{
 clearMaterial()
 $('teacher-topic').value=''
 $('teacher-error').textContent=''
 teacherStep('input')
}
$('teacher-send').onclick=async()=>{if(!navigator.share)return $('share').click();try{await navigator.share({title:$('title').textContent,url:$('url').value})}catch(e){if(e.name!=='AbortError')$('share').click()}}
MirrorVoice.mount($('teacher-mic'),$('teacher-topic'),{status:$('mic-state')})
function route(){
 const id=['student','teacher'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
 if(id!=='teacher')window.activeMirrorMic?.abort();
 document.querySelectorAll('.view,[data-nav]').forEach(x=>x.classList.toggle('active',(x.dataset.nav||x.id)===id))
 scrollTo(0,0)
}
onhashchange=route;onpageshow=route;route()

function displaySharedPractice(){
 const prefix='#practice-link='
 if(!location.hash.startsWith(prefix))return
 document.querySelectorAll('.view').forEach(section=>section.classList.toggle('active',section.id==='practice-link'))

 $('practice-result').textContent=''
 try{
 const task=JSON.parse(decodeURIComponent(location.hash.slice(prefix.length)))
 if(!['title','question','answer','explanation'].every(k=>typeof task[k]==='string'&&task[k].trim()&&task[k].length<3500))throw Error()
 $('practice-title').textContent=task.title
 $('practice-question').textContent=task.question
 $('practice-check').disabled=false
 $('practice-check').onclick=()=>{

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
