import assert from 'node:assert/strict'
import {once} from 'node:events'
delete process.env.GIGACHAT_CREDENTIALS
delete process.env.NODE_ENV
process.env.PORT='4197'
const {server}=await import('./server.mjs')
const origin='http://127.0.0.1:4197',real=fetch
server.listen(4197,'127.0.0.1')
await once(server,'listening')
try{
 const post=(body,from=origin)=>real(origin+'/api/ask',{method:'POST',headers:{origin:from,'Content-Type':'application/json'},body:JSON.stringify(body)})
 assert.equal((await (await real(origin+'/api/status')).json()).configured,false)
 assert.equal((await post({})).status,503)
 assert.equal((await post({},'https://invalid.example')).status,403)
 assert.equal((await real(origin+'/.env')).status,404)
 assert.equal((await real(origin+'/')).status,200)
 let auth=0,chats=0,invalid=false
 const direction={hook:'Мир',reply:'Лея',gag:'Пик',camera:'wide',stance:'defend_true'}
 globalThis.fetch=async url=>{
 if(url.includes('oauth')){auth++;return Response.json({access_token:'test',expires_at:Date.now()+3600000})}
 if(++chats===1)return new Response('',{status:401})
 return Response.json({choices:[{message:{content:JSON.stringify(invalid?{}:direction)}}]})
 }
 process.env.GIGACHAT_CREDENTIALS='unit-test'
 assert.equal((await post({kind:'invalid',prompt:'hi'})).status,400)
 const req={kind:'variant',prompt:JSON.stringify({errorCard:{},math:{}})}
 assert.deepEqual(JSON.parse((await (await post(req)).json()).content),direction)
 assert.equal(auth,2);invalid=true;assert.equal((await post(req)).status,502)
 assert.equal(auth,2)
 console.log('Local API OK. Simulated OAuth retry, reuse and schema rejection OK. No GigaChat traffic.')
}finally{globalThis.fetch=real;server.close()}
