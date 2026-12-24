export const bpscPaths={home:"/bpsc",prelims:"/bpsc/72nd-prelims-mcq",ca:"/bpsc/72nd-prelims-mcq/current-affairs",bihar:"/bpsc/72nd-prelims-mcq/current-affairs/bihar"} as const;
export const bpscPdf={title:"September – October 2026",url:"/pdfs/bpsc/72nd-prelims/bihar-current-affairs-september-october-2026-mcq-bank.pdf",questions:202,pages:58} as const;
export const bpscSections={
 home:{title:"BPSC",description:"Bihar Public Service Commission examination preparation.",parent:[],next:"prelims"},
 prelims:{title:"72nd BPSC Prelims MCQ",description:"Exam-style practice for the 72nd BPSC preliminary examination.",parent:["home"],next:"ca"},
 ca:{title:"Current Affairs",description:"Current affairs MCQ practice for the 72nd BPSC Prelims.",parent:["home","prelims"],next:"bihar"},
 bihar:{title:"Bihar Current Affairs",description:"Bihar-specific current affairs for the 72nd BPSC Prelims. September–October 2026: 202 MCQs with answers.",parent:["home","prelims","ca"],next:null}
} as const;
export type BpscSectionId=keyof typeof bpscSections;
