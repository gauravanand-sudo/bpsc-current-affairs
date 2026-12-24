export const bpscPaths={home:"/bpsc",prelims:"/bpsc/72nd-prelims-mcq",ca:"/bpsc/72nd-prelims-mcq/current-affairs",bihar:"/bpsc/72nd-prelims-mcq/current-affairs/bihar",national:"/bpsc/72nd-prelims-mcq/current-affairs/national"} as const;
export type BpscSectionId=keyof typeof bpscPaths;
type PdfResource={id:string;title:string;url:string;questions:number;pages:number;description?:string};
type BpscSection={title:string;label:string;description:string;parent:BpscSectionId[];children:BpscSectionId[];resources:PdfResource[]};
export const bpscSections:Record<BpscSectionId,BpscSection>={
 home:{title:"BPSC",label:"BPSC",description:"Bihar Public Service Commission examination preparation.",parent:[],children:["prelims"],resources:[]},
 prelims:{title:"72nd BPSC Prelims MCQ",label:"72nd BPSC Prelims MCQ",description:"Exam-style practice for the 72nd BPSC preliminary examination.",parent:["home"],children:["ca"],resources:[]},
 ca:{title:"Current Affairs",label:"Current Affairs",description:"Current affairs MCQ practice for the 72nd BPSC Prelims.",parent:["home","prelims"],children:["bihar","national"],resources:[]},
 bihar:{title:"Bihar Current Affairs",label:"Bihar",description:"Bihar-specific current affairs for the 72nd BPSC Prelims. September–October 2026: 202 MCQs with answers.",parent:["home","prelims","ca"],children:[],resources:[{id:"bihar-sep-oct-2026",title:"September – October 2026",url:"/pdfs/bpsc/72nd-prelims/bihar-current-affairs-september-october-2026-mcq-bank.pdf",questions:202,pages:58}]},
 national:{title:"National Current Affairs",label:"National",description:"November 2026 current affairs for the 72nd BPSC Prelims. 359 MCQs with answers covering national, international and Bihar updates.",parent:["home","prelims","ca"],children:[],resources:[{id:"national-nov-2026",title:"November 2026",url:"/pdfs/bpsc/72nd-prelims/november-2026-current-affairs-mcq-bank.pdf",questions:359,pages:52,description:"National, international and Bihar updates."}]}
};
