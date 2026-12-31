export const courseTelegram={general:"https://t.me/ONESHOTGSIASPCS",bpsc73:"https://t.me/ONESHOTGS_73RDBPSC"} as const;
export type CourseTrack="72nd-mains"|"73rd-prelims"|"73rd-mains";
type CourseFeature={title:string;description:string};
export type Course={
 track:CourseTrack;slug:string;name:string;exam:string;launch:string;promise:string;summary:string;
 tag:string;highlights:readonly string[];features:readonly CourseFeature[];
 curriculum:readonly string[];daily:readonly CourseFeature[];resource?:{label:string;href:string};
};
export const courses:readonly Course[]=[
 {
 track:"72nd-mains",slug:"essay",name:"Essay 300",exam:"72nd BPSC Mains",launch:"2027-01-19",tag:"Essay writing",
 promise:"Never stare at a blank answer sheet again.",
 summary:"Build a repeatable method for understanding any essay topic, developing ideas and turning them into a coherent, memorable answer.",
 highlights:["Topic decoding & idea maps","Bihar examples, quotes & evidence","Timed essays & self-review"],
 features:[
 {title:"The Essay Hackbook",description:"A practical framework for philosophical, social, analytical and proverb-based topics, with adaptable openings, transitions and endings."},
 {title:"A reusable evidence bank",description:"Organised Bihar and India examples, cases, quotations and data, linked to several possible essay themes."},
 {title:"Write, test, improve",description:"Progress from outlines and paragraphs to timed essays. Use a structured self-review rubric to improve relevance, balance, flow and expression."},
 {title:"One revisable toolkit",description:"Mind maps, recall cues and concise frameworks so you can retrieve useful ideas rather than memorise dozens of essays."}],
 curriculum:["Decode the topic and identify its central tension","Introduction, multidimensional body and balanced conclusion","Philosophical, issue-based and proverb essays","Examples, quotes and Bihar-specific evidence","Past essay themes, timed practice and revision"],
 daily:[{title:"Decode",description:"Pick a theme and create an argument map."},{title:"Build",description:"Recall examples and outline the essay."},{title:"Write",description:"Practise a paragraph or a timed essay."},{title:"Review",description:"Apply the rubric and revisit weak ideas."}],
 resource:{label:"Read the existing Essay Hackbook extract",href:"/bpsc/72nd-mains/essay"},
 },
 {
 track:"72nd-mains",slug:"gs-1",name:"GS I — Integrated Mains Course",exam:"72nd BPSC Mains",launch:"2027-01-21",tag:"History • Current affairs • Statistics",
 promise:"Turn knowledge into marks-worthy answers.",
 summary:"One coherent revision source for GS I, connecting modern history and Indian culture, current events, Bihar context and statistical interpretation to exam-style answer writing.",
 highlights:["Modern history & Bihar culture","Static + current + PYQ notes","Statistics & timed answer writing"],
 features:[
 {title:"Integrated GS I notes",description:"Static concepts, relevant current developments, Bihar context and PYQ demand in one compact, revisable note per topic."},
 {title:"History as a connected story",description:"Timelines, cause-effect maps, memory cues and comparisons for modern India, Bihar's freedom struggle and Indian culture."},
 {title:"Read data with confidence",description:"Practise statistical interpretation, graphs, diagrams and concise conclusions, including spotting limitations in the data."},
 {title:"Demand-led answer practice",description:"Decode directives, choose the right evidence and practise structured GS I answers before tackling sectional tests."}],
 curriculum:["Modern history: India and Bihar","Indian culture and key movements","National and international current events","Statistics, graphs and diagrams","PYQ-linked answer frameworks and sectional practice"],
 daily:[{title:"Learn",description:"Cover the scheduled topic using integrated notes."},{title:"Recall",description:"Rebuild timelines or mind maps without looking."},{title:"Apply",description:"Write a PYQ-style answer or interpret a graph."},{title:"Correct",description:"Review omissions and schedule a spaced re-test."}],
 },
 {
 track:"72nd-mains",slug:"gs-2",name:"GS II — Integrated Mains Course",exam:"72nd BPSC Mains",launch:"2027-01-23",tag:"Polity • Economy • Geography • S&T",
 promise:"Connect concepts, governance and real-world evidence.",
 summary:"A single exam-focused GS II workflow, combining core subjects with Bihar-specific policy, data and current affairs to make answers analytical and multidimensional.",
 highlights:["Polity, economy, geography & S&T","Bihar Budget & Economic Survey","PYQ frameworks & sectional tests"],
 features:[
 {title:"One integrated set of notes",description:"Connect polity, economy, geography and applied science and technology with current developments and Bihar examples."},
 {title:"Visual reasoning",description:"Use process diagrams, comparisons, maps and memory cues to make complex topics easier to recall and explain."},
 {title:"Evidence that fits the question",description:"Build an adaptable bank of policies, schemes, data points and cases, with the date and context preserved."},
 {title:"Practice for application",description:"Work through past-question themes, answer frameworks, timed practice and sectional revision tests."}],
 curriculum:["Indian polity and governance, including Bihar","Indian economy, planning and Bihar development","Physical, economic and social geography of India and Bihar","Applied science and technology","PYQ-linked analysis, case material and timed revision"],
 daily:[{title:"Concept",description:"Study the scheduled static topic."},{title:"Connect",description:"Link current affairs, Bihar data and policy examples."},{title:"Write",description:"Build a timed answer using a visual or evidence."},{title:"Revise",description:"Review the answer, then recall the key concepts."}],
 },
 {
 track:"73rd-prelims",slug:"daily-guided",name:"Daily Prelims Guided Course",exam:"73rd BPSC Prelims",launch:"2027-02-01",tag:"Daily study plan",
 promise:"Wake up knowing exactly what to study.",
 summary:"Move from a scattered pile of sources to a daily preparation system: one study target, one concise revision note, concept practice and planned re-tests.",
 highlights:["GS + Bihar special + current affairs","Daily PYQ-linked notes & tasks","Timed MCQs, revision & mistake tests"],
 features:[
 {title:"Every day has a plan",description:"Daily topic targets, a current-affairs connection, PYQ practice and a clear end-of-day checklist."},
 {title:"One source you can revise",description:"Integrated static, current and PYQ-enriched notes with mind maps, memory tricks, Bihar facts and common conceptual traps."},
 {title:"Testing at the right time",description:"Start with concept checks, return to missed questions using spaced recall, and build towards mixed, timed weekly tests."},
 {title:"AI-assisted topic prioritisation",description:"Planned trend mapping across syllabus and previous questions to suggest revision priorities. No guarantee of future questions or exam outcomes."}],
 curriculum:["Core General Studies and Bihar-specific topics","Daily current affairs linked to static concepts","PYQ patterns, elimination and conceptual traps","Spaced revision and error-log re-tests","Mixed subject tests and exam-style mocks"],
 daily:[{title:"Study",description:"Complete your assigned topic and integrated note."},{title:"Recall",description:"Close the notes and retrieve today's core ideas."},{title:"Test",description:"Solve concept and PYQ-style MCQs."},{title:"Revisit",description:"Correct mistakes and re-test older weak topics."}],
 resource:{label:"Practise with the existing BPSC MCQ banks",href:"/bpsc/72nd-prelims-mcq"},
 },
 {
 track:"73rd-mains",slug:"daily-guided",name:"Daily Mains Guided Course",exam:"73rd BPSC Mains",launch:"2027-02-08",tag:"Daily answer-writing foundation",
 promise:"Build answer-writing skill from day one.",
 summary:"A daily foundation track alongside Prelims preparation, turning concepts and current events into structured answers, essay ideas and a compact evidence bank.",
 highlights:["Daily GS answer & essay tasks","Integrated notes and evidence bank","Progressive timed writing & revision"],
 features:[
 {title:"Daily writing, without overload",description:"A manageable topic and answer-writing task, designed to build structure and depth alongside Prelims preparation."},
 {title:"One note, multiple applications",description:"Static + current + PYQ-linked GS notes, mind maps, Bihar examples, diagrams and reusable evidence for GS I, GS II and Essay."},
 {title:"Learn how to express ideas",description:"Start with short outlines and paragraph practice before moving into full-length answers, essay plans and timed sectional tests."},
 {title:"Feedback through structured review",description:"Use model frameworks, a self-review rubric and scheduled retrieval practice to identify omissions and improve subsequent answers."}],
 curriculum:["GS I: history, culture, current affairs and data interpretation","GS II: polity, economy, geography and applied science and technology","Essay: argument maps, examples and balanced writing","Daily answer practice and integrated revision","Sectional tests and gradual full-length practice"],
 daily:[{title:"Study",description:"Cover the day's consolidated topic note."},{title:"Plan",description:"Outline an answer around the question's demand."},{title:"Write",description:"Practise an answer or essay section under time."},{title:"Review",description:"Use the rubric, update evidence and re-test weak ideas."}],
 resource:{label:"Read the existing Essay Hackbook extract",href:"/bpsc/72nd-mains/essay"},
 }
];
export function coursePath(course:Course){return "/bpsc/courses/"+course.track+"/"+course.slug}
export function getCourse(track:string,slug:string){return courses.find(course=>course.track===track&&course.slug===slug)}
export function launchLabel(course:Course){return new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(course.launch+"T00:00:00Z"))}
export function telegramFor(course?:Course){return course&&course.track!=="72nd-mains"?courseTelegram.bpsc73:courseTelegram.general}
export const syllabusUrl="https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Syllabus/Syllabus-CC-Exam-Updated_20250410_092923_d897d7c5.pdf";
