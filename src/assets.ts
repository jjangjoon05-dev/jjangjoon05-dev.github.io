declare global { interface Window { christmasFiles?: Record<string,string> } }
export function asset(path: string) {
  return window.christmasFiles?.[path.replace(/^\.\//,'')] ?? path
}
export const images: Record<string,HTMLImageElement> = {}
export function loadArt() {
  return Promise.all('cabin cabin-mobile tray fir bauble bell snowflake bow teddy heart star chest closedTray gift box-lid gold-bow ribbon tag bough fire trim'.split(' ').map(key=> new Promise<void>((ok,fail)=>{
    const im=new Image()
    im.onload=()=>{images[key]=im;ok()}
    im.onerror=()=>fail(new Error(key))
    im.src=asset('./art/'+key+'.webp')
  })))
}



declare const __MEMORY_FILES__: string[]

// Resolve extra prints at build time so both hosted and offline albums work.
export function album(photo:string) {
  const stem = photo.split('/').pop()?.replace(/\.[^.]+$/, '')
  if (!stem || !photo.startsWith('./images/memories/')) return [photo]
  const result = [photo]
  for (let number=2; number<=4; number++) {
    const name = __MEMORY_FILES__.find(file =>
      file.startsWith(stem+'-'+number+'.') && /^(jpg|jpeg|png|webp)$/i.test(file.split('.').slice(1).join('.'))
    )
    if (name) result.push('./images/memories/'+name)
  }
  return result
}
