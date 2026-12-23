import type {Metadata} from "next";
import {verifiedTelegram} from "@/traps/catalog";
export const metadata:Metadata={title:"Contact",alternates:{canonical:"/contact"}};
export default function Contact(){return <article className="content legal"><h1 className="page-title">Contact</h1><p>For feedback on a question, include its question ID and supporting source.</p>{verifiedTelegram?<p><a href={verifiedTelegram} target="_blank" rel="noopener noreferrer">Visit OneShotGS on Telegram ↗</a></p>:<p>Contact details will be added before the public launch.</p>}</article>}
