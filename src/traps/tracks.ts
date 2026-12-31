export type Track={id:string;name:string;scope:string;status:"available"|"planned";href?:string;subjectIds:string[]};
export const tracks:Track[]=[
 {id:"upsc",name:"UPSC",scope:"Civil Services Prelims 2027",status:"available",href:"/upsc",subjectIds:["polity"]},
 {id:"bpsc",name:"BPSC",scope:"72nd Mains & 73rd BPSC",status:"available",href:"/bpsc",subjectIds:[]},
 {id:"state-pcs",name:"State PCS",scope:"State civil services",status:"planned",subjectIds:[]},
 {id:"aedo",name:"AEDO",scope:"AEDO",status:"planned",subjectIds:[]},
 {id:"bssc-cgl",name:"BSSC CGL",scope:"BSSC CGL",status:"planned",subjectIds:[]}
];
