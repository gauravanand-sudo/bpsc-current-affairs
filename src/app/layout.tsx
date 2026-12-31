import type {Metadata,Viewport} from "next";
import Link from "next/link";
import AcademyHeader from "@/components/AcademyHeader";
import "./globals.css";
import "./academy-v3.css";
import "./prospectuses.css";
import AcademyFooter from "@/components/AcademyFooter";
import RetireWorker from "@/traps/RetireWorker";
import VisitorStats from "@/components/VisitorStats";
import AuthCallbackRedirect from "@/partners/AuthCallbackRedirect";
import {LearningSync} from "@/learning/sync";
import {siteURL} from "@/traps/catalog";
export const viewport:Viewport={themeColor:"#F3F5F7",width:"device-width",initialScale:1};
export const metadata:Metadata={metadataBase:new URL(siteURL),title:{default:"OneShot GS — Smarter Government Exam Preparation",template:"%s | OneShot GS"},description:"OneShot GS and BPSC Connection Point offer exam-led preparation, free practice, revision tools and planned UPSC and BPSC courses.",openGraph:{type:"website",siteName:"OneShot GS",images:[{url:"/opengraph-image",width:1200,height:630,alt:"OneShot GS — Free exam practice"}]},twitter:{card:"summary_large_image"},robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><RetireWorker/><LearningSync scope={process.env.VERCEL_ENV==="production"?"production":"preview"}/><AuthCallbackRedirect/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"OneShot GS",url:siteURL,description:"Independent government exam practice and revision"})}}/><div className="shell"><AcademyHeader/><main id="main">{children}</main><footer className="v3-footer"><AcademyFooter/><VisitorStats/><nav aria-label="Legal links"><Link href="/profile">Profile</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/disclaimer">Disclaimer</Link><Link href="/contact">Contact</Link></nav><p className="early-access"><strong>OneShot GS</strong><span aria-hidden="true">·</span><span>Courses and learning resources are released in stages.</span></p><p className="made-with-love">Made with love ❤️</p></footer></div></body></html>}


