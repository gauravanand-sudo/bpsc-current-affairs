export type Track={id:string;name:string;scope:string;status:"available"|"planned";href?:string;subjectIds:string[]};
export const tracks:Track[]=[
 {id:"upsc",name:"UPSC CSE",scope:"Civil Services Prelims 2027",status:"available",href:"/traps",subjectIds:["polity"]},
 {id:"bpsc",name:"BPSC",scope:"Bihar civil services",status:"planned",subjectIds:[]},
 {id:"state-pcs",name:"State PCS",scope:"State civil services",status:"planned",subjectIds:[]},
 {id:"govt-exams",name:"Other Govt. Exams",scope:"Competitive recruitment",status:"planned",subjectIds:[]}
];
