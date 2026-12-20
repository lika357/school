const {chromium}=require(process.env.PW_PATH||'playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
const p=await browser.newPage({viewport:{width:1280,height:840}}),errors=[]
p.setDefaultTimeout(3000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
const url=process.env.TEST_URL||require('node:url').pathToFileURL(process.cwd()+'/').href
const go=f=>p.goto(url+f), click=s=>p.locator('#task').getByRole('button',{name:s,exact:true}).click()
const fill=async vals=>{for(let [i,v] of vals.entries())await p.locator('#task input:visible:not([type=checkbox])').nth(i).fill(String(v))}
const proof=async(correct=true)=>{
 const [a,b,c,d]=(await p.locator('#task p,#task h3').allTextContents())
  .find(x=>x.match(/\d+\/\d+/g)?.length===2).match(/\d+/g).map(Number);
 const left=a*d,right=b*c,den=b*d,sign=left>right?'>':left<right?'<':'=';
 const select=p.getByRole('combobox',{name:'Выбери сравнение дробей'});
 if(await select.count()){
  const label=left+'/'+den+' '+sign+' '+right+'/'+den;
  const labels=await select.locator('option').allTextContents();
  assert.equal(labels.filter(x=>x===label).length,1);
  await select.selectOption({label:correct?label:labels.slice(1).find(x=>x!==label)});
 }else await fill([sign,left,right]);
}
const scene=async()=>{await p.evaluate(()=>player.seek(player.scene.durationMs));await p.waitForTimeout(800)}
try{
 for(let width of [1280,390,320]){
 await p.setViewportSize({width,height:820})
 await go('index.html');await p.locator('#theme-toggle').click()
 for(let f of ['index.html','index.html#student','index.html#teacher','learn.html?lesson=1','learn.html?lesson=2','learn.html?lesson=0','learn.html?lesson=1&studio=1']){
 await go(f);await p.waitForTimeout(100)
 const gap=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
 if(gap>1)throw Error(f+' overflow '+gap+' at '+width)
 if(width===390&&['index.html','learn.html?lesson=1'].includes(f))await p.screenshot({path:'../'+f.split('.')[0]+'.png'})
 }
 }
 console.log('Widths and navigation OK')
 await p.setViewportSize({width:1150,height:810})
 await go('learn.html?lesson=1&pair=1/3,1/6&preview=1')
 assert((await p.locator('#task').innerText()).includes('1/3'));await click('1/3 больше');await click('Проверить ответ');await proof();await click('Проверить ответ')
 assert.equal(await p.evaluate(()=>hist33.length),0)
 await go('learn.html?lesson=1')
 assert(await p.evaluate(()=>DATA.episodes.every(validateEpisode)))
 await click('2/4 больше');await click('Проверить ответ');await proof();await click('Проверить ответ')
 assert.equal(await p.evaluate(()=>diagnosticResult.route),'next_task')
 for(const [label,vals,key] of [['Смотрю только на нижние числа',['<'],'denominator'],['Пока не понимаю, что означают числа',['5','2'],'foundation'],['Путаюсь, когда дробь записывают иначе',['>'],'equivalence'],['Смотрю только на верхние числа',['<'],'numerator']]){
 await go('learn.html?lesson=1');await click('3/8 больше');await click('Проверить ответ');await click(label);const select=p.getByRole('combobox',{name:'Выбери ответ'});
 const labels=await select.locator('option').allTextContents();
 const labelToChoose=vals.length===1?labels.find(x=>x.includes(' '+vals[0]+' ')):vals.join('/');
 await select.selectOption({label:labelToChoose});await click('Проверить ответ')
 assert.equal(await p.evaluate(()=>diagnosticResult.strategy),key)
 }
 console.log('Preview + mastery + 4 branches OK')
 assert.equal(await p.locator('#task textarea').count(),0)
 await click('Разобраться с Пиком');await p.waitForTimeout(1550)
 assert(await p.evaluate(()=>recordedAudio?.currentTime>0))
 await p.locator('#rewind').click();await p.waitForTimeout(160)
 assert(await p.evaluate(()=>player.time<700&&player.playing))
 await p.locator('#pause').click();assert(await p.evaluate(()=>!player.playing))
 await p.locator('#play').click();await p.waitForTimeout(480)
 console.log('Audio + rewind + pause OK')
 await p.screenshot({path:'../film.png'})
 await scene();await p.screenshot({path:'../experiment.png'});const pizzaChoice=p.getByRole('combobox',{name:'Где пиццы больше?'});await pizzaChoice.selectOption('left');await click('Сравнить доли');assert(!(await p.locator('#task .feedback').innerText()).includes('Справа больше'));await pizzaChoice.selectOption('right');await click('Сравнить доли');assert((await p.locator('#task .feedback').innerText()).includes('Справа больше'));await click('Продолжить');await scene()
 await p.screenshot({path:'../argument.png'});
 const replies=p.locator('#task .pik-choices button');
 const wrongReply=await p.evaluate(()=>(episode.beats[index].proofCorrect+1)%episode.beats[index].proofOptions.length);
 await replies.nth(wrongReply).click();
 assert.match(await p.locator('#task .pik-thread').innerText(),/Хм, давай ещё проверим/);
 await p.locator('#task').getByRole('button',{name:/Привести к общему знаменателю/}).click();
 assert.match(await p.locator('#task .pik-thread').innerText(),/Мрр, убедил/);
 await click('Продолжить')
 await proof(false);await click('Проверить');await click('Новая задача')
 await proof();await click('Проверить');await click('Ещё одна самостоятельная задача');await click('Нужна подсказка');await click('Новая задача')
 await proof();await click('Проверить');await click('Ещё одна самостоятельная задача');await proof();await click('Проверить');await click('Завершить приключение');await scene()
 assert.equal(await p.evaluate(()=>cardResult.status),'confirmed_demo')
 await p.reload();assert.equal(await p.evaluate(()=>hist33.at(-1).independentChecks),2)
 assert.deepEqual(errors,[]);console.log('Full fraction story + proof + hint reset + transfer + reload OK')
} catch(e){console.error((await p.locator('body').innerText()).slice(-510));throw e}finally{await browser.close()}
})()
