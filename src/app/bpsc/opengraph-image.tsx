import {ImageResponse} from "next/og";
export const alt="OneShot GS — 72nd BPSC Prelims practice";
export const size={width:1200,height:630};
export const contentType="image/png";
export default function Image(){return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",background:"#f3f5f7",color:"#163762",padding:72,borderTop:"14px solid #d45364"}}><div style={{display:"flex",fontSize:38,fontWeight:700}}>OneShot GS</div><div style={{display:"flex",fontSize:76,fontWeight:700,lineHeight:1.05,marginTop:34}}>72nd BPSC Prelims</div><div style={{display:"flex",fontSize:40,marginTop:24,color:"#49617a"}}>1,064 MCQs · Current Affairs · Budget · Survey</div><div style={{display:"flex",fontSize:25,marginTop:62,color:"#963f54"}}>oneshotgs.com · Free practice</div></div>,size)}
