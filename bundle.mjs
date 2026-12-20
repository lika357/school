import {readFileSync as read, writeFileSync} from 'node:fs'
const inline=file=>read(file,'utf8').trimEnd()
const html=inline('lesson-template.html')
 .replace('<link rel="stylesheet" href="cinema.css">',()=>'<style>'+inline('cinema.css')+'</style>')
 .replace('<link rel="stylesheet" href="voice-capture.css">',()=>'<style>'+inline('voice-capture.css')+'</style>')
 .replace(/<script src="([a-z0-9-]+[.]js)"><\/script>/g,(_,name)=>'<script>'+inline(name)+'</script>')
writeFileSync('learn.html',html.split('\n').map(l=>l.trimEnd()).join('\n')+'\n')
