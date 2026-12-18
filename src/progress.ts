export type Step = 'intro' | 'decorate' | 'memory' | 'star' | 'lighting' | 'montage' | 'dedication' | 'gift' | 'envelope' | 'letter' | 'ending'
export type Saved = { step: Step; backTo?:Step; slots: (number|null)[]; memory: number; viewed: number[] }
export const saveKey = 'our-christmas.2026.v1'
export const fresh = ():Saved => ({step:'intro',slots:Array(6).fill(null),memory:0,viewed:[]})
export function restore():Saved {
  try {
    const v=JSON.parse(localStorage.getItem(saveKey) || 'null') as Saved | null
    if (!v || !Array.isArray(v.slots) || v.slots.length!==6) return fresh()
    const ids=v.slots.filter((x):x is number=>x!==null)
    if (new Set(ids).size!==ids.length || ids.some(x=>!Number.isInteger(x) || x<0 || x>5)) return fresh()
    const viewed=Array.isArray(v.viewed)?[...new Set(v.viewed.filter(x=>ids.includes(x)))]:[]
    if (v.step==='intro' && ids.length===0) return fresh()
    const missing=ids.find(x=>!viewed.includes(x))
    if (missing!==undefined || (v.step==='memory' && ids.includes(v.memory))) return {...v,viewed,memory:missing??v.memory,step:'memory'}
    if (ids.length<6) return {...v,viewed,step:'decorate'}
    const step=v.step==='lighting'?'montage':v.step
    return {...v,viewed,step:['montage','dedication','gift','envelope','letter','ending'].includes(step)?step:'star'}
  } catch { return fresh() }
}
export function persist(v:Saved) { try {localStorage.setItem(saveKey,JSON.stringify(v))} catch {/* Private mode can restrict storage. */} }

