// Set this only after provisioning the authenticated HTTPS gateway.
const gateway=''
const apiRoot=/^https:\/\/[a-z0-9.-]+$/i.test(gateway)?gateway:
 ['127.0.0.1','localhost'].includes(location.hostname)?location.origin:''
const params=new URLSearchParams(location.search)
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
