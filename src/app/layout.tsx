import type {Metadata,Viewport} from "next";
import Link from "next/link";
import Image from "next/image";
import "./globals.css";
import RetireWorker from "@/traps/RetireWorker";
import {siteURL} from "@/traps/catalog";
export const viewport:Viewport={themeColor:"#FAF9F6",width:"device-width",initialScale:1};
export const metadata:Metadata={metadataBase:new URL(siteURL),title:{default:"OneShotGS — UPSC Prelims 2027",template:"%s | OneShotGS"},description:"Original UPSC Prelims practice questions with conceptual traps and statement-wise explanations.",openGraph:{type:"website",siteName:"OneShotGS"},robots:process.env.VERCEL_ENV==="preview"?{index:false,follow:false}:{index:true,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><RetireWorker/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"WebSite",name:"OneShotGS",url:siteURL,description:"Independent UPSC Prelims practice and revision"})}}/><div className="shell"><header className="masthead"><Link href="/" className="brand" aria-label="OneShotGS home"><Image src="/logo4.png" alt="OneShot GS" width={1162} height={403} sizes="(max-width: 480px) 128px, 184px" preload className="brand-image"/></Link><div className="edition">UPSC PRELIMS 2027</div></header><main id="main">{children}</main><footer><nav aria-label="Legal links"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/disclaimer">Disclaimer</Link><Link href="/contact">Contact</Link></nav></footer></div></body></html>}
