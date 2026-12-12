import {dialog,routeNames} from './episodes.js'
import {demos,rnd} from './engine.js'
const clean=s=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9+×*./= -]/g,' ').replace(/\s+/g,' ').trim()
const words=s=>new Set(clean(s).split(' ').filter(x=>x.length>3).map(x=>x.slice(0,5)))
const common=(a,b)=>[...words(a)].filter(w=>words(b).has(w)).length
export function plan(t,b,fun){
let i=demos.indexOf(t.id),v=t.items[0],arr=[],add=(id,p='guess',x)=>arr.push([id,p,x])
if(b===0){add('right0');add('right1','heavy')}
else if(b===3){add('unclear0','row');add('unclear1','row')}
else if(i===0){let s=b===1?'ghost':'single';add(s+'0');add(s+'1','heavy');add(s+'2','heavy')}
else if(i===1){let s=b===1?'tapeA':'stair';add(s+'0');add(s+'1');add(s+'2','row')}
else if(i===2){let s=b===1?'radio':'late';add(s+'0');add(s+'1')}
else{add(b===1?'det2':'fact0');add('','guess',v.why[b]);add(b===2?'fact1':'det3','row')}
if(fun)add(rnd(2)?'whisk0':'whisk1','joke')
if(i===0)add('pizza3')
else if(i===1)add('tile0','row')
else if(i===2)add('space3','satellite')
else add('','row',t.rule)
add('clue1','row')
return arr
}
export function claim(t,b){
let i=demos.indexOf(t.id),v=t.items[0],key=['challengeF0','challengeA0','challengeH0'][i]
return {key,line:dialog[key]||'Я выбираю «'+v.a[b===2?2:1]+'». Докажи, что этот вариант не подходит.',hint:[
'Сравни две тележки при одинаковой силе. Что меняется, если добавить груз?',
'Покажи, что измеряет лента. Сколько рядов плиток закрывают пол?',
'Сравни 1957 и 1961 годы. Кто находился на борту?'
][i]||'Приведи верный ответ и свяжи его с правилом или фразой из источника.'}
}
export function assess(t,b,raw){
let s=clean(raw),v=t.items[0],i=demos.indexOf(t.id)
let obs=false,reason=false,conflict=false,ask=claim(t,b).hint
let correct=clean(v.a[0]),n=v.x
if(i===0){
let mass=/масс|тяж|груз|килограмм|кг/.test(s),force=/сил|ньютон|н |f/.test(s)
let down=/медлен|слабее|меньш|сни[жз]|уменьш|пада|убыва|ниже|обратн/.test(s)
let calc=s.replaceAll(' ','').includes((n*3)+'/3='+n)
obs=calc||mass&&down||s.split(/\D+/).includes(String(n))&&/ускор|разгон/.test(s)
reason=calc||/дели|делю|делим|раздел|f\s*\/\s*m|обратно пропорц/.test(s)&&mass||mass&&down&&force&&/той же|одинаков|равн|не меня|постоян|фиксир|той самой/.test(s)
conflict=/масс[а-я]* (растет|больше|увелич[а-я]*) .*ускорение (больше|растет)|чем тяжелее.*тем быстрее|меньше масс[аы].{0,30}меньше ускор|больше масс[аы].{0,30}больше ускор|не уменьшается/.test(s)
if(obs&&!reason)ask='Что осталось постоянным? Объясни, делим мы силу на массу или умножаем.'
}else if(i===1){
let math=s.replaceAll(' ','').match(/(\d+)[хx*×·](\d+)=(\d+)/)
let calc=math&&(+math[1]===n&&+math[2]===3||+math[2]===n&&+math[1]===3)&&+math[3]===n*3
let border=/периметр|кра[йюя]|лент|контур|длин[уа]/.test(s)
obs=calc||border||s.split(/\D+/).includes(String(n*3))
reason=calc||/площад|ряд|плит|квадрат|внутри/.test(s)&&/умнож|повтор|закры|заполн|покры|счита|по |внутри|пуст|произвед|поверхност/.test(s)
conflict=math&&!calc||/периметр равен площади|площадь это сумма/.test(s)
if(obs&&!reason)ask='Контур нашли. А каким действием можно сосчитать все плитки внутри?'
}else if(i===2){
obs=/1957|спутник/.test(s)
reason=/без (людей|экипажа|человека|пилота)|не было (людей|человека|пилота)|беспилот|никого|автоматич|1961/.test(s)&&/гагарин|человек|без |беспилот|экипаж|пилот/.test(s)
conflict=/гагарин (полетел )?в 1957|в 1957 (году )?(полетел )?гагарин/.test(s)
if(obs&&!reason)ask='Сам сигнал не доказывает присутствия пилота. Чем отличался полёт Гагарина?'
}else{
obs=s.includes(correct)||common(s,v.why[0])>=2
reason=common(s,t.rule)>=2||common(s,v.why[0])>=3||/потому|так как|значит|следовательно|поэтому/.test(s)&&common(s,v.why[0]+' '+t.rule)>=1&&s.length>22
if(!reason)ask='Укажи результат и объясни своими словами, какое правило или фраза его подтверждает.'
}
if(conflict)return {pass:false,text:'Здесь есть противоречие с опытом. '+claim(t,b).hint,key:'more1'}
let pass=!!obs&&!!reason&&s.length>=5
return {pass,key:pass?'win0':obs?'why0':'more1',text:pass?'Принимаю аргумент. '+v.why[0]:ask}
}
export function outline(t){
let i=demos.indexOf(t.id)
return [
'Пицца улетает мимо станции. Класс проверит, как сила и масса меняют ускорение, и оспорит прогноз о тяжёлой тележке.',
'До концерта осталось десять секунд. Нужно отличить длину края от площади и собрать пол по рядам.',
'Две записи из космоса перепутаны. Ученик сопоставит даты и объяснит, почему радиосигнал не доказывает присутствия пилота.'
][i]||'Кот подменяет одну деталь. Ученик сверит две версии, найдёт ошибку и обоснует вывод. '+t.rule
}
let worker,queue=new Map(),num=0
export function modelRequest(data,timeout=24000){
if(!navigator.gpu||navigator.connection?.saveData||/^(2g|slow-2g)$/.test(navigator.connection?.effectiveType)||/iPhone|Android/.test(navigator.userAgent))return Promise.resolve([])
return new Promise(resolve=>{
let id=++num
if(!worker){
 worker=new Worker('./writer.js',{type:'module'})
 worker.onmessage=({data})=>queue.get(data.id)?.(data.lines)
 worker.onerror=()=>{for(const cb of queue.values())cb([]);worker?.terminate();worker=null}
}
let limit=setTimeout(()=>{queue.delete(id);resolve([])},timeout)
queue.set(id,result=>{clearTimeout(limit);queue.delete(id);resolve(result)})
worker.postMessage({id,...data})
})
}

