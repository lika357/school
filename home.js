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
