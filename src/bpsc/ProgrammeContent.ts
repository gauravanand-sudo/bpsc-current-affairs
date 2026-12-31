import type {Course} from "./courses";
export const officialNotification="https://bpsc.bihar.gov.in/wp-content/uploads/BPSC_content/Notices/Advertisement-Integrated-72th-CCE-PT_BPSC-20260505-p1euvo.pdf";
export const officialCalendar="https://bpsc.bihar.gov.in/exam-calendar/";
type Module={title:string;topics:string};
type Day={day:string;target:string;task:string};
type ProgrammeContent={headline:string;paper:string;position:string;summary:string;modules:Module[];sample:Day[]};
const data:Record<string,ProgrammeContent>={
 "72nd-mains/essay":{
 headline:"Essay 300 — The Hackbook",paper:"Essay · 300 marks · 3 hours",position:"72nd BPSC Mains",
 summary:"Learn to decode unfamiliar topics, generate arguments, use Bihar and national examples, and write coherent essays under exam conditions.",
 modules:[
 {title:"Essay architecture",topics:"Topic demand, thesis, introduction, multidimensional body, transitions and balanced conclusion."},
 {title:"Philosophical and proverb essays",topics:"Interpret abstract ideas and sayings; connect individual, societal, ethical and governance dimensions."},
 {title:"Issue-based essays",topics:"Education, employment, women's empowerment, social justice, rural development, environment, technology and democracy."},
 {title:"Bihar evidence bank",topics:"Bihar's social development, migration, agriculture, heritage, local governance and relevant contemporary cases."},
 {title:"Exam writing and review",topics:"Past-paper themes, idea maps, 700–800-word practice essays, three-essay time management and a self-evaluation rubric."}],
 sample:[{day:"Day 1",target:"Decode the question and identify the central argument",task:"Build 3 outlines from past-paper themes"},{day:"Day 2",target:"Introductions and thesis statements",task:"Write 3 alternative openings"},{day:"Day 3",target:"Ten-dimensional idea map",task:"Create one full argument map"},{day:"Day 4",target:"Bihar examples and evidence",task:"Build a theme-linked evidence sheet"},{day:"Day 5",target:"Paragraphs, transitions and conclusion",task:"Write a coherent essay section"},{day:"Day 6",target:"Timed essay",task:"Write one complete practice essay"},{day:"Day 7",target:"Revision and self-evaluation",task:"Use the rubric; rewrite the weakest section"}]
 },
 "72nd-mains/gs-1":{
 headline:"GS Paper I — History, Current Affairs & Statistics",paper:"GS Paper I · 300 marks · 3 hours",position:"72nd BPSC Mains",
 summary:"Prepare the actual GS I syllabus with integrated notes, Bihar-specific history, nationally relevant current affairs, data interpretation and PYQ-based answer frameworks.",
 modules:[
 {title:"Modern Indian history & Bihar",topics:"1857 and Kunwar Singh; rise of nationalism; Santhal and Birsa movements; Champaran; Non-Cooperation, Civil Disobedience and Quit India; J.P. Narayan."},
 {title:"Indian culture & Bihar heritage",topics:"Mauryan and Pala art, Patna Qalam, education in Bihar, contributions of Gandhi, Tagore and Nehru."},
 {title:"Current events",topics:"National and international developments, governance, social issues, Bihar relevance and evidence-backed analytical answers."},
 {title:"Statistical analysis",topics:"Tables, percentages, ratios, graphs and diagrams; interpreting trends, comparing figures and identifying limitations."},
 {title:"Mains answer writing",topics:"Short notes, analytical responses, maps and timelines, question-demand analysis and timed sectional practice."}],
 sample:[{day:"Day 1",target:"Revolt of 1857 and Bihar's role",task:"Timeline + short-note answer"},{day:"Day 2",target:"Nationalism and legislative reforms",task:"Cause–effect mind map + analytical answer"},{day:"Day 3",target:"Santhal, Birsa and Champaran",task:"Compare movements and write a timed answer"},{day:"Day 4",target:"Mauryan and Pala art; Patna Qalam",task:"Visual comparison and recall test"},{day:"Day 5",target:"National and international current developments",task:"Integrate context and examples into one answer"},{day:"Day 6",target:"Statistics, graphs and diagrams",task:"Solve a data-interpretation exercise"},{day:"Day 7",target:"Cumulative review",task:"Sectional practice and gap analysis"}]
 },
 "72nd-mains/gs-2":{
 headline:"GS Paper II — Polity, Economy, Geography & S&T",paper:"GS Paper II · 300 marks · 3 hours",position:"72nd BPSC Mains",
 summary:"Link constitutional concepts, public policy, Bihar's economy and geography, and applied science to the analytical demands of GS II.",
 modules:[
 {title:"Indian polity & Bihar governance",topics:"Constitution, Parliament, State Legislature, Governor, judiciary, constitutional bodies, local self-government and Panchayati Raj."},
 {title:"Indian and Bihar economy",topics:"Growth, planning, fiscal policy, employment, agriculture, industry, poverty, Bihar Budget and Economic Survey with dated data."},
 {title:"Geography of India and Bihar",topics:"Physical and economic geography, population, resources, agriculture, Ganga and major rivers, floods and regional development."},
 {title:"Science and technology",topics:"Applied science in agriculture, health, information technology, energy, environment, disaster management and Bihar development."},
 {title:"Analytical answer writing",topics:"Policy–problem–solution frameworks, maps, diagrams, data, Bihar case examples and timed GS II sectional tests."}],
 sample:[{day:"Day 1",target:"Constitution and federal relations",task:"Concept map + PYQ-style outline"},{day:"Day 2",target:"Governor, Legislature and Panchayati Raj",task:"Comparison table + governance answer"},{day:"Day 3",target:"Bihar Budget and Economic Survey",task:"Dated evidence bank + economic analysis"},{day:"Day 4",target:"Agriculture, employment and development",task:"Problem–cause–solution framework"},{day:"Day 5",target:"Bihar river systems and floods",task:"Map-based answer + mitigation measures"},{day:"Day 6",target:"Technology in development",task:"Case-based applied S&T answer"},{day:"Day 7",target:"Cumulative GS II review",task:"Timed sectional practice and correction"}]
 },
 "73rd-prelims/daily-guided":{
 headline:"73rd BPSC Prelims — Daily Guided Programme",paper:"Prelims · Objective General Studies",position:"73rd BPSC Prelims",
 summary:"A syllabus-led daily plan for GS, Bihar special, current affairs and previous-question patterns, designed to turn study into recall and objective accuracy.",
 modules:[
 {title:"History & national movement",topics:"Ancient, medieval and modern India; Bihar history; freedom movement and Bihar's contributions."},
 {title:"Geography & Bihar special",topics:"India and Bihar physical, social and economic geography, river systems, natural resources, agriculture and maps."},
 {title:"Polity & economy",topics:"Constitution, government institutions, local administration, planning, Indian and Bihar economy, budgets and surveys."},
 {title:"General science & mental ability",topics:"Everyday physics, chemistry and biology; applied science; numerical and reasoning practice at relevant exam level."},
 {title:"Current affairs & PYQ patterns",topics:"Bihar, national and international updates, schemes, reports, awards and important events linked with static concepts."},
 {title:"Tests and revision",topics:"Concept quizzes, topic tests, cumulative mixed practice, mistake logs, elimination and mock examination practice."}],
 sample:[{day:"Day 1",target:"Modern history: 1857 + Bihar",task:"Integrated note, recall map, MCQs"},{day:"Day 2",target:"Polity: Constitution and Preamble",task:"Concept traps plus previous-question themes"},{day:"Day 3",target:"Geography: Bihar rivers and floods",task:"Map revision plus MCQs; recall Day 1"},{day:"Day 4",target:"Economy: Budget basics + Bihar",task:"Static/current linkage plus questions"},{day:"Day 5",target:"General science: everyday applications",task:"Concept test and error review"},{day:"Day 6",target:"Bihar + national current affairs",task:"Weekly current-affairs quiz"},{day:"Day 7",target:"Mixed revision",task:"Timed cumulative test; revise weak areas"}]
 },
 "73rd-mains/daily-guided":{
 headline:"73rd BPSC Mains — Daily Guided Programme",paper:"GS I · GS II · Essay foundation",position:"73rd BPSC Mains",
 summary:"Start descriptive answer-writing before Prelims, with manageable daily tasks that convert GS knowledge into relevant, organised and evidence-based arguments.",
 modules:[
 {title:"GS I foundation",topics:"Modern India and Bihar; culture; national and international current affairs; statistical graphs and diagrams."},
 {title:"GS II foundation",topics:"Indian and Bihar polity, economy, geography, applied science and technology; Bihar Budget and Economic Survey."},
 {title:"Essay skill",topics:"Decode themes, form a thesis, use dimensions, construct arguments and maintain logical flow."},
 {title:"Integrated evidence & notes",topics:"Static/current/PYQ linkage, Bihar examples, dated data, mind maps, timelines and diagrams that can be applied across papers."},
 {title:"Progressive writing practice",topics:"Short notes, outlines, timed answers, essay sections, sectional exercises and a structured self-review checklist."}],
 sample:[{day:"Day 1",target:"GS I: Champaran and modern Bihar",task:"Outline and one short-note answer"},{day:"Day 2",target:"GS II: local governance",task:"Link the concept to a Bihar example"},{day:"Day 3",target:"Essay: education and opportunity",task:"Create a multi-dimensional outline"},{day:"Day 4",target:"GS I: current events and data",task:"Interpret a graph and write a conclusion"},{day:"Day 5",target:"GS II: Bihar economy",task:"Build a dated evidence note and answer"},{day:"Day 6",target:"Mixed writing and revision",task:"Timed GS answer and essay paragraph"},{day:"Day 7",target:"Self-review",task:"Assess answers using a rubric; recall key ideas"}]
 }
};
export function programmeContent(course:Course){const result=data[course.track+"/"+course.slug];if(!result)throw new Error("Missing programme content: "+course.track+"/"+course.slug);return result}
