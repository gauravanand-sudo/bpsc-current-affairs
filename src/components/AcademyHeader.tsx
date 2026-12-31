import Image from "next/image";
import Link from "next/link";
import {courseTelegram} from "@/bpsc/courses";
export default function AcademyHeader(){
 return <header className="academy-header launch-header"><div className="academy-header-inner"><div className="academy-brand-pair"><Link href="/" className="academy-brand" aria-label="OneShot GS home"><Image src="/logo4.png" alt="OneShot GS" width={1162} height={403} sizes="(max-width: 640px) 130px, 168px" preload/></Link><Link href="/bcp" className="academy-bcp-brand" aria-label="BCP — BPSC Connection Point"><Image src="/images/brand/bcp.webp" alt="BPSC Connection Point" width={1536} height={1536} sizes="(max-width: 760px) 42px, 56px" preload/></Link></div><nav className="academy-nav" aria-label="Main navigation"><Link href="/bpsc">BPSC Courses</Link><Link href="/bcp" className="launch-nav-bcp">BCP</Link><Link href="/upsc">UPSC 2027</Link><Link href="/#free-resources">Free Resources</Link><Link href="/study">Study Desk</Link></nav><a className="academy-header-cta" href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Join Telegram <span aria-hidden="true">↗</span></a></div></header>
}
