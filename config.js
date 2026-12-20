// Set this only after provisioning the authenticated HTTPS gateway.
const gateway=''
const params=new URLSearchParams(location.search)
const juryDemo=params.get('demo')==='jury';
const apiRoot=juryDemo?'':/^https:\/\/[a-z0-9.-]+$/i.test(gateway)?gateway:
 ['127.0.0.1','localhost'].includes(location.hostname)?location.origin:''
const previewOnly=params.has('preview')||params.has('studio')
let activeCard=null
function makeRecord(e,selection,probes,status){
 const m=mechanic33(e),c=e.errorCard,p=m==='fraction'?fractionPair(e):null
 const previous=hist33.filter(h=>h?.mechanic===m&&JSON.stringify(h.originalPair)===JSON.stringify(p))
 const record={mechanic:m,skill:c.skill,episodeId:e.id,cardId:c.id,subject:e.subject,topic:e.title,task:c.originalTask,expected:c.expectedAnswer,selection,probes,
 status,originalPair:p,checkedAt:new Date().toISOString(),attempts:(previous.at(-1)?.attempts||0)+1,
 nextReviewAt:status==='mastered'?new Date(Date.now()+259200000).toISOString():null}
 if(status==='open')Object.assign(record,{strategy:diagnosticResult.strategy,method:m==='fraction'?diagnosticResult.method:e.goal,confidence:diagnosticResult.confidence,diagnosis:c.diagnosis,generation:diagnosticResult.generation})
 return record
}
function resetStep(){
 if(document.body.classList.contains('developer'))return
 requestAnimationFrame(()=>{
 const task=document.getElementById('task')
 if(!task.hidden){
 task.tabIndex=-1;task.focus({preventScroll:true})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)task.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:205})
 }
 scrollTo({top:0,behavior:'instant'})
 })
}
function fractionExample(root){
 const sample=el('details');sample.className='example'
 sample.append(el('summary','Как записать ответ?'),el('p','Пример для другой пары. Сравним 1/5 и 1/2. Перепишем обе дроби в десятых. В три поля по порядку впиши <, 2/10 и 5/10.'))
 root.append(sample)
}
