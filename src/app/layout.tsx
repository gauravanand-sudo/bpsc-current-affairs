import type {Metadata,Viewport} from "next";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import RetireWorker from "@/traps/RetireWorker";
import VisitorStats from "@/components/VisitorStats";
import AuthCallbackRedirect from "@/partners/AuthCallbackRedirect";
import {LearningSync} from "@/learning/sync";
import {siteURL} from "@/traps/catalog";
export const viewport:Viewport={themeColor:"#F3F5F7",width:"device-width",initialScale:1};
export const metadata:Metadata={metadataBase:new URL(siteURL),title:{default:"OneShot GS — Smarter Government Exam Preparation",template:"%s | OneShot GS"},description:"Original conceptual practice and mistake-based revision for government exams. UPSC Prelims and BPSC practice are available now; State PCS, AEDO and BSSC CGL are planned.",openGraph:{type:"website",siteName:"OneShot GS",images:[{url:"/opengraph-image",width:1200,height:630,alt:"OneShot GS — Free exam practice"}]},twitter:{card:"summary_large_image"},robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><RetireWorker/><LearningSync scope={process.env.VERCEL_ENV==="production"?"production":"preview"}/><AuthCallbackRedirect/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"OneShot GS",url:siteURL,description:"Independent government exam practice and revision"})}}/><div className="shell"><header className="masthead"><Link href="/" className="brand" aria-label="OneShot GS home"><Image src="/logo4.png" alt="OneShot GS" width={1162} height={403} sizes="(max-width: 480px) 126px, 166px" preload className="brand-image"/></Link><p className="early-access"><strong>Early access</strong><span aria-hidden="true">·</span><span>In development — occasional glitches may occur.</span></p></header><main id="main">{children}</main><footer><VisitorStats/><nav aria-label="Legal links"><Link href="/profile">Profile</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/disclaimer">Disclaimer</Link><Link href="/contact">Contact</Link></nav><p className="made-with-love">Made with love ❤️</p></footer></div></body></html>}


