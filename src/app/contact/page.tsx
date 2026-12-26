import type {Metadata} from "next";
import ReportQuestion from "@/learning/ReportQuestion";
export const metadata:Metadata={title:"Contact",alternates:{canonical:"/contact"}};
export default function Contact(){return <article className="content legal"><h1 className="page-title">Contact</h1><p>Send feedback, a technical issue or an account request directly to OneShotGS. For a question correction, use Report question inside the quiz.</p><ReportQuestion/><p><a href="https://t.me/+VYK8tsnky4piODNl" target="_blank" rel="noopener noreferrer">OneShotGS on Telegram ↗</a></p></article>}
