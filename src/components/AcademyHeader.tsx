import Image from "next/image";
import Link from "next/link";
import {courseTelegram} from "@/bpsc/courses";
export default function AcademyHeader(){
 return <header className="academy-header launch-header"><div className="academy-header-inner"><Link href="/" className="academy-brand" aria-label="OneShot GS home"><Image src="/logo4.png" alt="OneShot GS" width={1162} height={403} sizes="(max-width: 640px) 130px, 168px" preload/></Link><nav className="academy-nav" aria-label="Main navigation"><Link href="/bpsc">BPSC Courses</Link><Link href="/bcp" className="launch-nav-bcp">BCP</Link><Link href="/upsc">UPSC 2027</Link><Link href="/#free-resources">Free Resources</Link><Link href="/study">Study Desk</Link></nav><a className="academy-header-cta" href={courseTelegram.general} target="_blank" rel="noopener noreferrer">Join Telegram <span aria-hidden="true">↗</span></a></div></header>
}
