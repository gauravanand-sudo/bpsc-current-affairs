export type Entry={attempts:number;correct:number;lastCorrect:boolean};
export type Study={results:Record<string,Entry>;bookmarks:string[]};
export const EMPTY:Study={results:{},bookmarks:[]};
export const STORAGE_KEY="oneshotgs:traps:v1";
export function readStudy():Study {try {const raw=localStorage.getItem(STORAGE_KEY);if(!raw)return EMPTY;const parsed=JSON.parse(raw);return {results:parsed.results||{},bookmarks:Array.isArray(parsed.bookmarks)?parsed.bookmarks:[]};}catch{return EMPTY}}
export function saveStudy(data:Study){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(data));return true}catch{return false}}
export function recordAnswer(data:Study,id:string,correct:boolean):Study {const old=data.results[id]||{attempts:0,correct:0,lastCorrect:false};return {...data,results:{...data.results,[id]:{attempts:old.attempts+1,correct:old.correct+(correct?1:0),lastCorrect:correct}}}}
export function toggleBookmark(data:Study,id:string):Study {return {...data,bookmarks:data.bookmarks.includes(id)?data.bookmarks.filter(x=>x!==id):[...data.bookmarks,id]}}
export function score(items:{correct:boolean;selected?:number}[],negative:boolean){const skipped=items.filter(a=>a.selected===-1).length,correct=items.filter(a=>a.selected!==-1&&a.correct).length,wrong=items.length-skipped-correct,attempted=correct+wrong;return {correct,wrong,accuracy:attempted?Math.round(correct/attempted*100):0,marks:correct*2-(negative?wrong*2/3:0)}}
export function shuffle<T>(items:T[]):T[]{const next=[...items];for(let i=next.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[next[i],next[j]]=[next[j],next[i]]}return next}

// PDF banks preserve a fixed fifth skip option. Skip is not a wrong answer and earns zero marks.
export function scoreBpsc(items:{correct:boolean;selected:number}[],negative:boolean){const skipped=items.filter(a=>a.selected===-1).length,correct=items.filter(a=>a.selected!==-1&&a.correct).length,wrong=items.length-skipped-correct,attempted=correct+wrong;return {correct,wrong,skipped,accuracy:attempted?Math.round(correct/attempted*100):0,marks:correct-(negative?wrong/3:0)}}

