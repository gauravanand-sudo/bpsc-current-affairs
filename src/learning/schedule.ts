export type ExamTrack="bpsc"|"upsc";
export type SetKind="daily"|"weekly"|"revision";
export const isTrack=(s:string):s is ExamTrack=>s==="bpsc"||s==="upsc";
export const isKind=(s:string):s is SetKind=>s==="daily"||s==="weekly"||s==="revision";
const DAY=86400000;
export function indiaDay(now=Date.now()){return new Date(now+19800000).toISOString().slice(0,10)}
export function weekOf(day:string){const d=new Date(day+"T00:00:00Z");d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
export function validPeriod(kind:SetKind,period:string,now=Date.now()){
 if(kind==="revision")return period==="due";
 if(!/^\d{4}-\d{2}-\d{2}$/.test(period))return false;
 const stamp=Date.parse(period+"T00:00:00Z");if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,10)!==period)return false;
 const today=indiaDay(now),max=kind==="weekly"?weekOf(today):today;
 return period<=max&&stamp>=Date.parse(today+"T00:00:00Z")-365*DAY&&(kind!=="weekly"||weekOf(period)===period);
}
function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return h>>>0}
export function fixedSet<T extends {id:string}>(items:T[],seed:string,count:number){return [...items].sort((a,b)=>hash(seed+":"+a.id)-hash(seed+":"+b.id)||a.id.localeCompare(b.id)).slice(0,count)}
export function learningPath(exam:ExamTrack,kind:SetKind,period:string){return "/study/"+exam+"/"+kind+"/"+period}
export function dueAt(correct:boolean,previous:number,now=Date.now()){const stage=correct?Math.min(3,Math.max(-1,previous)+1):0;return {stage,dueAt:now+[1,3,7,14][stage]*DAY}}
