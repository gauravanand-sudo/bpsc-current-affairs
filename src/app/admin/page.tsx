import type {Metadata} from "next";
import AdminDesk from "@/learning/AdminDesk";
export const metadata:Metadata={title:"Operator inbox",robots:{index:false,follow:false}};
export default function Admin(){return <div className="content"><h1 className="page-title">Operator inbox</h1><AdminDesk/></div>}
