# OneShotGS — UPSC Prelims 2027

## Vision
Study once. Revise repeatedly. Publish permanently. A free, intelligent multi-exam preparation platform for UPSC, BPSC, State PCS, AEDO and BSSC CGL aspirants. UPSC Polity is the only live track initially; do not make thin pages or claim content that has not been created. Conceptual practice, mistake-driven revision, bookmarks and enriched notes. No unrelated sections, coercive login, or live ads.

## Architecture and safety
- Existing Next.js 16 App Router, React 19, TypeScript, Vercel project bpsc365 (oneshotgs.com). No new packages. Original default branch main and backup/pre-upsc-2027-redesign-20261223 preserve legacy coaching source, assets, Supabase integrations, SQL and deployment configuration. Never merge or deploy production without owner approval.
- Development branch development/upsc-2027-editorial. The new src/app route tree replaces the legacy public pages and APIs; legacy components, data and database remain recoverable. Old service worker is retired. Legacy public assets are archived in the backup branch; keep Android association path.
- Routes: /, /traps, /traps/revision, /traps/[subject], /traps/[subject]/[chapter], policy and contact pages. Only populated subject/chapter pages. Robots blocks preview crawlers; canonical URLs and sitemap support later production. No live AdSense.
- User progress data in localStorage key oneshotgs:traps:v1, versioned, no login. Practice answers recorded at submission; examination answers recorded at completion. Bookmarks and last-incorrect question IDs drive revision. Future cross-device sync can implement the same Study shape.
- NEXT_PUBLIC_ONESHOTGS_TELEGRAM_URL: owner-provided https://t.me/...; homepage CTA intentionally deferred: display 'Coming on 5th Jan' (5 January 2027) per owner instruction. Enable only when the owner provides the actual link. Contact can link here; owner must review contact/policy before release.

## Design
Latest owner direction: creative freedom, premium multi-exam product rather than restrictive editorial aesthetic. Retain the original logo and notes launch date, and design a extremely concise homepage: five exam names (UPSC, BPSC, State PCS, AEDO, BSSC CGL), matching UPSC 2027 Prelims Trap Series and enriched-notes panels, and a centered logo-only header (no Revision link). The study desk is retained in the codebase for later use, not rendered on the homepage; notes launch announcement is displayed in its homepage panel (not in top navigation); /notes remains a non-indexed standalone page. Muted logo-derived navy #163762, coral #D45364 and sky blue #579EBC on off-white #F3F5F7 guide the platform, with darker coral for accessible text, consistent quiz controls and readable surface colors. Brand navy/coral, light surfaces, clear hierarchy, no decorative content. Keep production unchanged until explicit approval.
Original editorial palette (superseded by the logo-derived palette above): paper #FAF9F6, ink #171717, burgundy #98382E, rule #BDBAB4. Original OneShot GS logo: existing public/logo4.png, byte-for-byte unchanged, and original app/icon.png restored. Georgia headlines; readable system sans. Editorial masthead, two homepage sections, flat layouts, thin rules, accessible controls; no gradients or animations. Minimal footer. Owner requested an extremely minimal, no-scroll homepage: compact logo masthead, two concise sections, no repeated logo or filler copy; mobile stacks sections. Keep the original logo asset unchanged; responsive image optimization changes only the served size. Mixed revision is available via the Trap Series directory, not the global header. Mixed revision is a dedicated route so the subject directory does not load the full quiz or all questions. Compact chapter chrome; allow naturally long quiz explanations to scroll rather than clip content.

## Exam tracks
src/traps/tracks.ts registers active/planned exams and their subject IDs. The existing UPSC routes stay stable. Only add a track to the live list when it has approved questions; gradually introduce exam-specific tags/syllabi, sharing static concepts where appropriate. The optional StudyDesk component receives only chapter titles, question IDs and hrefs, not answer data; it computes actual attempted, current mistake and saved counts from localStorage, with a transparent next-step recommendation. Deep links to /traps/revision?filter=mistakes and ?filter=bookmarks seed the reusable quiz's selection.

## Bank schema
data/traps/<subject>.json: subject metadata; chapters with id/title/description/topics; questions with globally unique ID, subject/chapter/topic, difficulty, question, statements, four options, zero-based correct answer, aligned statement explanations, trap, takeaway, reference label+URL, verification status/date. Keep the bank separate from UI. catalog.ts registers each subject; add only substantive chapters.
Question options shuffled at test start with answers mapped to original indices. Two marks each; exam optional -2/3 per wrong answer. Practice immediate feedback; exam deferred. All answers available in client data by design, not a high-security exam environment.

## Content workflow
Author original questions after syllabus study, attempt, revise explanations, verify against primary Constitution/statute/judgment sources and current amendments, and record date. Owner approval required before production/public question bank publication. No verbatim coaching text; prefer genuine depth to trivia. Review every option, answer, source, date, and statement explanation. Avoid duplicates.
Preview: 12 source-checked draft Polity questions, 4 each Citizenship, Fundamental Rights, Constitutional immunities. Owner editorial approval pending. Test core logic with node --test tests/trap-engine.test.mjs. Not complete chapters; future coverage: remaining doctrines, diplomatic immunity, Dicey rule of law, landmark judgments, further Polity syllabus. Economy follows Polity, then remaining subjects.
Confirm procedural/legal wording against latest official texts again before production; recheck judgments and time-sensitive items.

## Roadmap
1. Editorial homepage and functional initial Polity engine.
2. Approve and expand chapter-by-chapter. Test entire completed parts rather than premature testing.
3. Refine mistake notebook/bookmark analytics and mixed revision.
4. SEO, policy/consent and AdSense readiness without interfering with questions; add only after approval.
5. Economy, History, Geography, Environment, Science/Technology, Art/Culture, Current Affairs; daily challenges and full mocks later.

## Deployment status
Development preview only; production main is unchanged. First Vercel build READY; smoke-tested navigation, one-question practice, bookmark/mistake persistence after reload, four-question exam delayed feedback and 5.33/8 negative-marked score. Five core automated tests pass. Original logo restored at owner's request; latest preview should be rechecked. Review preview deployment, verify mobile/desktop and scoring/storage, approve source-checked questions and policy drafts before production.
