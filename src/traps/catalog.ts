import polity from "../../data/traps/polity.json";
export type Question = { publishedOn?:string; id:string; subject:string; chapter:string; topic:string; difficulty:string; question:string; statements:string[]; options:string[]; answer:number; explanations:string[]; trap:string; takeaway:string; reference:{label:string;url:string}; verification:{status:string;date:string} };
export type Chapter = { id:string; title:string; description:string; topics:string[] };
export type Subject = { subject:{id:string;title:string;description:string}; chapters:Chapter[];questions:Question[] };
export const subjects:Subject[]=[polity];
export const allQuestions=subjects.flatMap(s=>s.questions);
export const getSubject=(id:string)=>subjects.find(s=>s.subject.id===id);
export const chapterQuestions=(s:Subject,c:string)=>s.questions.filter(q=>q.chapter===c);
export const siteURL="https://oneshotgs.com";
export const telegramURL=(process.env.NEXT_PUBLIC_ONESHOTGS_TELEGRAM_URL || "").trim();
export const verifiedTelegram=/^https:\/\/t\.me\/[A-Za-z0-9_+/-]+$/.test(telegramURL)?telegramURL:"";

