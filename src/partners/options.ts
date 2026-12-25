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
export type Profile={id:string;alias:string;exam:Exam;focus:Focus;slot:Slot;goal:Goal};
export type Pair={id:string;status:"pending"|"accepted";direction:"incoming"|"outgoing";peer:Profile;myCheckin:Checkin|null;peerCheckin:Checkin|null};
export type Board={me:Profile|null;pair:Pair|null;candidates:Profile[];error?:string|null};
export const EMPTY_BOARD:Board={me:null,pair:null,candidates:[]};
export function ownKey<T extends object>(record:T,key:unknown):key is keyof T{return typeof key==="string"&&Object.prototype.hasOwnProperty.call(record,key)}
