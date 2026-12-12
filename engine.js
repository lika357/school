import {catalog} from './base.js'
const aliases=[
['сложение чисел сумма прибавить','таблица умножения произведение чисел','площадь прямоугольника фигуры квадратные метры площадь пола','периметр прямоугольника длина ограды','дроби доли числа треть','проценты скидки процент от числа','решение линейных уравнений уравнения с одной переменной','арифметический квадратный корень квадратные корни','свойства степеней умножение степеней','теория вероятности вероятность события','производная степенной функции дифференцирование'],
['свет тень оптика','магниты полюса магнит','агрегатные состояния воды таяние льда','теплообмен теплопроводность передача тепла','скорость время расстояние равномерное движение','плотность вещества масса объём','давление твердых тел','закон ома сопротивление ток напряжение','второй закон ньютона 2 закон ньютона ускорение сила масса законы ньютона','механическая работа работа силы','энергия фотона частота света'],
['гагарин спутник первый полет человека в космос освоение космоса космонавтика','история москвы санкт петербург основание городов','куликовская битва ледовое побоище','крещение руси отечественная война 1812','древний рим античность олимпийские игры','невская битва стояние на угре','иван грозный смута ополчение','петр первый полтавская битва','декабристы отмена крепостного права','первая мировая война образование ссср','вторая мировая война великая отечественная война']]
const clean=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
const grams=s=>new Set(s.split(' ').flatMap(w=>w.length<3?[w]:Array.from({length:w.length-2},(_,i)=>w.slice(i,i+3))))
const bank=catalog.map(z=>{let [i,g]=z.id.split('-');return [z,grams(clean(z.title+' '+aliases[i][g-1]))]})
export function match(q){
let s=clean(q).replace(/(по предмету|для|тема|тему|урок|создай|пожалуйста|по математике|по физике|по истории|\d+ класс[а-я]*)\s*/g,'').trim()
if(!s)return null
let exact=catalog.find(z=>clean(z.title)===s)
if(exact)return exact
if(/(перв|трет|^1 |^3 ).*закон.*ньют/.test(s))return null
if(/площад.*(треуг|трапец|круг|параллел)/.test(s))return null
let g=[...grams(s)]
let [score,z]=bank.map(([z,set])=>[g.filter(k=>set.has(k)).length/g.length,z]).sort((a,b)=>b[0]-a[0])[0]
return score>=.75?z:null
}
export const demos=['1-9','0-3','2-1']
export const get=id=>catalog.find(z=>z.id===id)
export function make(id,k){
let z=get(id),a=z.make(k),b=z.make(k+1)
if(id==='0-3')a.q='Танцпол '+a.x+' × 3 м. Сколько квадратных плиток 1 × 1 м нужно без зазоров?'
if(id==='1-9')a.q='Пицца едет на тележке массой 3 кг. Равнодействующая сила — '+a.x*3+' Н. Какое ускорение получит тележка?'
return {id,k,s:z.s,title:z.title,rule:z.rule,items:[a,b]}
}
export const rnd=n=>Math.floor(Math.random()*n)
export const shuffle=arr=>{let a=[...arr];for(let i=a.length-1;i>0;i--){let j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const encode=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replaceAll('+','-').replaceAll('/','_')
export const decode=s=>{if(s.length>20000)throw Error();return JSON.parse(decodeURIComponent(escape(atob(s.replaceAll('-','+').replaceAll('_','/')))))}
export function unpack(d){
if(get(d.id)&&[0,2,4].includes(d.k))return make(d.id,d.k)
if(d.id!=='ref'||!Number.isSafeInteger(d.page)||d.page<1||!Array.isArray(d.items)||d.items.length!==2)throw Error()
const ok=x=>typeof x==='string'&&x.length>0&&x.length<=480
if(![d.s,d.title,d.rule].every(ok)||!d.items.every(v=>ok(v.q)&&['a','why'].every(k=>Array.isArray(v[k])&&v[k].length===3&&v[k].every(ok))))throw Error()
return {...d,items:d.items.map(({q,a,why})=>({q,a,why,kind:'ref'}))}
}
async function wiki(q){
const url=new URL('https://ru.wikipedia.org/w/api.php')
url.search=new URLSearchParams({action:'query',format:'json',origin:'*',formatversion:2,prop:'extracts',explaintext:1,exintro:1,exchars:1600,redirects:1,...q})
let r=await fetch(url,{signal:AbortSignal.timeout(9000),credentials:'omit'})
return (await r.json()).query?.pages?.filter(x=>x.extract?.length>100).sort((a,b)=>a.index-b.index)[0]
}
export async function research(topic,status){
let page=await wiki({titles:topic})
if(!page)page=await wiki({generator:'search',gsrsearch:topic,gsrlimit:3,exlimit:3})
if(!page)throw Error()
let sentences=page.extract.replace(/\([^()]*\)/g,'').replace(/\u0301/g,'').replace(/\s+/g,' ').split(/(?<=[.!?])\s+/).filter(x=>x.length>34&&x.length<210&&!/может означать|значения|перенаправление/.test(x)).slice(0,5)
if(sentences.length<2)throw Error()
status('Собираю сцены и две проверки…')
let words=s=>s.match(/[а-яё]{5,}/gi)?.filter(x=>!/^котор|также|именно|однако|являет|между|своей|более|этого|часто|други/i.test(x))||[]
let pool=[...new Set(sentences.flatMap(words))],used=[]
let items=sentences.map(line=>{
let word=words(line).filter(w=>!used.includes(w)).sort((a,b)=>b.length-a.length)[0]
if(!word)return
used.push(word)
let other=shuffle(pool.filter(x=>x!==word&&!line.includes(x))).sort((a,b)=>Number(b.slice(-2)===word.slice(-2))-Number(a.slice(-2)===word.slice(-2))).slice(0,2)
if(other.length<2)return
return {q:'Восстанови фразу из источника. '+line.replace(word,'____'),a:[word,...other],why:[line,...other.map(w=>'Слово «'+w+'» встречается в другом контексте. '+sentences.find(x=>x.includes(w)))]}
}).filter(Boolean).slice(0,2)
return unpack({id:'ref',title:page.title,page:page.pageid,s:'Исследование',rule:sentences[0],items})
}
