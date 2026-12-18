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


