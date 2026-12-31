import BpscSection,{bpscMetadata} from "@/bpsc/BpscSection";
import EssayHackbookShowcase from "@/components/EssayHackbookShowcase";
export const metadata=bpscMetadata("essay");
export default function Page(){return <><div className="academy-page v3-page os-essay-library"><EssayHackbookShowcase/></div><BpscSection id="essay" /></>}
