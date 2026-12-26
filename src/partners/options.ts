export const EXAMS={bpsc:"BPSC",upsc:"UPSC","state-pcs":"State PCS",aedo:"AEDO","bssc-cgl":"BSSC CGL"} as const;
export const FOCUS={"current-affairs":"Current affairs","static-gs":"Static GS",bihar:"Bihar special","mock-tests":"Mock tests",mixed:"Mixed revision"} as const;
export const SLOTS={morning:"Morning",afternoon:"Afternoon",evening:"Evening",night:"Night",flexible:"Flexible"} as const;
export const CHECKINS={ready:"Ready to study",studying:"Studying now",done:"Daily target done",revision:"Revising mistakes"} as const;
export const GOALS=[10,25,50,100] as const;
export type Exam=keyof typeof EXAMS;
export type Focus=keyof typeof FOCUS;
export type Slot=keyof typeof SLOTS;
export type Checkin=keyof typeof CHECKINS;
export type Goal=typeof GOALS[number];
export type Profile={id:string;alias:string;displayName?:string|null;exam:Exam;focus:Focus;slot:Slot;goal:Goal};
export type Pair={id:string;status:"pending"|"accepted";direction:"incoming"|"outgoing";peer:Profile;myCheckin:Checkin|null;peerCheckin:Checkin|null};
export type Board={me:Profile|null;pair:Pair|null;candidates:Profile[];error?:string|null};
export const EMPTY_BOARD:Board={me:null,pair:null,candidates:[]};
export function ownKey<T extends object>(record:T,key:unknown):key is keyof T{return typeof key==="string"&&Object.prototype.hasOwnProperty.call(record,key)}

// Match the server's focus/time ordering; closest daily targets break ties.
export function rankCandidates(me:Profile,candidates:Profile[]):Profile[]{
 const time=(p:Profile)=>Number(p.slot===me.slot||p.slot==="flexible"||me.slot==="flexible");
 return candidates.filter(p=>p.id!==me.id&&p.exam===me.exam).sort((a,b)=>Number(b.focus===me.focus)-Number(a.focus===me.focus)||time(b)-time(a)||Math.abs(a.goal-me.goal)-Math.abs(b.goal-me.goal));
}
export function matchReasons(me:Profile,profile:Profile):string[]{
 if(me.exam!==profile.exam)return [];
 const reasons:string[]=[];
 if(me.focus===profile.focus)reasons.push("Same focus");
 if(me.slot===profile.slot&&me.slot!=="flexible")reasons.push("Same study time");
 else if(me.slot==="flexible"||profile.slot==="flexible")reasons.push("Flexible timing");
 if(me.goal===profile.goal)reasons.push("Same daily target");
 return reasons.length?reasons:["Same exam"];
}

// Names are user-provided and required for new matching; no email or private account data is shared.
export function cleanSharedName(input:unknown):string|null|undefined{
 if(input===null)return null;if(typeof input!=="string")return undefined;
 const name=input.trim().replace(/\s+/g," ");
 if(!name)return null;
 return Array.from(name).length<=60&&/^[\p{L}\p{M} .’'\-]+$/u.test(name)&&/\p{L}/u.test(name)?name:undefined;
}
export function partnerName(profile:Profile){return profile.displayName||"Name pending"}
export function partnerInitials(profile:Profile){return profile.displayName?profile.displayName.split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join("").toUpperCase():"–"}

export function isNamedPartner(profile:Profile){return !!cleanSharedName(profile.displayName)}
