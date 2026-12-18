import {readFile,writeFile,readdir} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const dist=path.join(root,'dist')
const mime={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg'}
const data={}
async function collect(dir){
  for(const entry of await readdir(dir,{withFileTypes:true})){
    const file=path.join(dir,entry.name)
    if(entry.isDirectory()){await collect(file);continue}
    const type=mime[path.extname(file).toLowerCase()]
    if(type)data[path.relative(dist,file).split(path.sep).join('/')]='data:'+type+';base64,'+(await readFile(file)).toString('base64')
  }
}
await collect(dist)
const entry=await readFile(path.join(dist,'index.html'),'utf8')
const jsPath=entry.match(/<script[^>]+src="([^"]+)"/)[1]
const cssPath=entry.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/)[1]
const js=await readFile(path.resolve(dist,jsPath),'utf8')
const baseCss=await readFile(path.resolve(dist,cssPath),'utf8')
const css=baseCss.replace(/url\((['"]?)([^)'"]+)\1\)/g,(match,quote,locator)=>{
  const key=locator.startsWith('/')?locator.slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(cssPath),locator))
  return data[key]?'url("'+data[key]+'")':match
})
const runtime=Object.fromEntries(Object.entries(data).filter(([name])=>!name.startsWith('fonts/')))
const licenses=await Promise.all(['GowunBatang-Regular','NanumPenScript-Regular'].map(font=>readFile(path.join(dist,'fonts',font+'-OFL.txt'),'utf8')))
const html=entry.replace(/<script[^>]+src="[^"]+"[^>]*><\/script>/,'')
  .replace(/<link[^>]+rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace('</body>',()=>'<script type="text/plain" id="font-licenses">'+licenses.join('\n')+'</script><script>window.christmasFiles='+JSON.stringify(runtime)+'</script><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const destination=path.resolve(root,'크리스마스트리 열기.html')
await writeFile(destination,html)
console.log('오프라인 실행본을 만들었습니다.')

