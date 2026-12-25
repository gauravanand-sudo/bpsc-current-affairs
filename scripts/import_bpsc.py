"""Import the owner's supplied 72nd BPSC PDF banks, preserving source wording and keys."""
import json, re, sys, pathlib, subprocess
from collections import Counter
import pdfplumber
ROOT=pathlib.Path(__file__).resolve().parent.parent
UPLOAD=ROOT/'upload'
OUT=ROOT/'data'/'bpsc'
OUT.mkdir(parents=True,exist_ok=True)
FILES=[
("bihar-sep-oct-2026","Bihar_Current_Affairs_September_October_2026",202,"bihar-current-affairs-september-october-2026-mcq-bank.pdf"),
("national-nov-2026","November_2026_Current_Affairs",359,"november-2026-current-affairs-mcq-bank.pdf"),
("national-oct-2026","October_2026_Current_Affairs",113,"october-2026-current-affairs-mcq-bank.pdf"),
("national-sep-2026","September_2026_Current_Affairs",108,"september-2026-current-affairs-mcq-bank.pdf"),
("national-aug-2026","August_2026_Current_Affairs",76,"august-2026-current-affairs-mcq-bank.pdf"),
("surveyNational-mcq","Economic_Survey_2025-26",54,"economic-survey-2025-26-mcq-bank.pdf"),
("surveyBihar-mcq","Bihar_Economic_Survey_2025-26",55,"bihar-economic-survey-2025-26-mcq-bank.pdf"),
("budgetNational-mcq","Union_Budget_2026-27",52,"union-budget-2026-27-mcq-bank.pdf"),
("budgetBihar-mcq","Bihar_Budget_2026-27",45,"bihar-budget-2026-27-mcq-bank.pdf"),
]
def lines(words):
    out=[]
    for w in sorted(words,key=lambda w:(w['top'],w['x0'])):
        if not out or abs(out[-1][0]-w['top'])>2.5: out.append((w['top'],[w]))
        else: out[-1][1].append(w)
    return [(top,sorted(ws,key=lambda w:w['x0'])) for top,ws in out]
def join(ws): return " ".join(w["text"] for w in ws)
def norm(s): return re.sub(r'\s+',' ',s).strip()
def canonical(s): return re.sub(r'[^\w%]+','',s.casefold())
def parse_bank(bid,name,expected,filename):
    path=UPLOAD/f"OneShot_GS_{name}_MCQ_Bank.pdf"
    if not path.exists(): path=ROOT/"public"/"pdfs"/"bpsc"/"72nd-prelims"/filename
    questions=[]; mismatches=[]; no_text=0; no_expl=0; errors=[]
    with pdfplumber.open(path) as pdf:
        for page_idx,page in enumerate(pdf.pages[1:],2):
            ws=page.extract_words(x_tolerance=1,y_tolerance=2)
            all_lines=lines(ws)
            ids=[w for w in ws if 28<=w['x0']<56 and 80<=w['top']<790 and re.fullmatch(r'\d{3}',w['text'])]
            ids.sort(key=lambda w:w['top'])
            if not ids: continue # source directory or other non-question page
            heading=[join(w) for top,w in all_lines if 25<top<72 and w[0]['x0']<50 and not join(w).startswith("Questions") and not join(w).isupper()]
            if name=="Bihar_Current_Affairs_September_October_2026":
                heading=[join(w) for top,w in all_lines if 44<top<73 and w[0]['x0']<50]
            else:
                heading=[join(w) for top,w in all_lines if 27<top<47 and w[0]['x0']<50]
            topic=heading[0] if heading else ""
            for i,idw in enumerate(ids):
                no=int(idw['text']); start=idw['top']-6; end=ids[i+1]['top']-6 if i+1<len(ids) else 806
                block=[(t,w) for t,w in lines([w for w in ws if start<=w['top']<end and w['x0']>=58]) if w]
                try:
                    a0=next(j for j,(t,w) in enumerate(block) if w[0]['text']=='A.')
                    e0=next(j for j,(t,w) in enumerate(block) if w[0]['text']=='E.')
                    ans0=next(j for j,(t,w) in enumerate(block) if w[0]['text']=='Answer')
                    assert 0<a0<e0<ans0, (a0,e0,ans0)
                    stem_rows=[join(w) for t,w in block[:a0]]
                    stem=norm(" ".join(stem_rows))
                    # Keep the printed numbered-statement wording, but make distinct statements readable.
                    # Text is never added or reordered. Only layout whitespace is normalized.
                    stem=re.sub(r'(?<!\w) (?=[1-8]\.\s+[A-Z])','\n',stem) if re.search(r'\b1\.\s+[A-Z]',stem) and re.search(r'\b2\.\s+[A-Z]',stem) else stem
                    options={}; active=[]
                    for t,w in block[a0:e0]:
                        marker=[(k,x['text'][0],x['x0']) for k,x in enumerate(w) if re.fullmatch(r'[A-D]\.',x['text']) and any(abs(x['x0']-v)<3 for v in [64,79,190,317,318,443])]
                        if marker:
                            active=[(letter,x) for k,letter,x in marker]
                            for j,(k,letter,x) in enumerate(marker):
                                assert letter not in options, f"duplicate marker {letter}"
                                options[letter]=[join(w[k+1:marker[j+1][0] if j+1<len(marker) else len(w)])]
                        else:
                            assert active, "option continuation without marker"
                            for j,(letter,x) in enumerate(active):
                                next_x=active[j+1][1]-1 if j+1<len(active) else 1000
                                segment=[v for v in w if x-2<=v['x0']<next_x]
                                if segment: options[letter].append(join(segment))
                    opts=[norm(" ".join(options[x])) for x in "ABCD"]
                    assert len(set(opts))==4 and all(opts), opts
                    skip=join(block[e0][1])
                    assert skip.startswith("E. Skip / Do not attempt"), skip
                    answords=block[ans0][1]
                    answer_end=ans0+1
                    assert len(answords)>=2 and answords[1]['text'] in list("ABCD"), join(answords)
                    answer="ABCD".index(answords[1]['text'])
                    # Bihar uses an inline | Source p. N. Compact layouts right-align source codes.
                    if name=="Bihar_Current_Affairs_September_October_2026":
                        # The older PDF wraps a long answer and its inline source across lines.
                        answer_lines=[join(answords)]
                        while not re.search(r"\|\s*Source\s+pp?\.\s*\d+(?:\s*,\s*\d+)*", " ".join(answer_lines)):
                            assert answer_end<len(block) and not join(block[answer_end][1]).startswith("Recall:"), answer_lines
                            answer_lines.append(join(block[answer_end][1]))
                            answer_end+=1
                        full=norm(" ".join(answer_lines))
                        m=re.fullmatch(r"Answer ([A-D])\s*·\s*(.*?)\s*\|\s*(Source pp?\.\s*\d+(?:\s*,\s*\d+)*)",full)
                        assert m, full
                        ans_text=m.group(2);source=m.group(3)
                    else:
                        # Source label/code begins far right, separated by a typographic gap.
                        # Source tags may be "Source p. 1", "I p. 1", "II p. 4", or "Source B, I".
                        source_ix=next((j for j,w in enumerate(answords[2:],2) if w['x0']>470 and w['text'] in ("Source","I","II")),None)
                        if source_ix is None:
                            # Some answer text may fill the line; preserve residual verbatim for review.
                            source=""
                            ans_text=join(answords[2:]).lstrip("· ").strip()
                        else:
                            source=join(answords[source_ix:])
                            ans_text=join(answords[2:source_ix]).lstrip("· ").strip()
                    if not ans_text: no_text+=1
                    elif canonical(ans_text)!=canonical(opts[answer]):
                        mismatches.append({"n":no,"page":page_idx,"letter":"ABCD"[answer],"key_text":ans_text,"option":opts[answer],"source":source})
                    expl=norm(" ".join(join(w) for t,w in block[answer_end:]))
                    if expl.startswith("Recall:"): expl=expl[7:].strip()
                    if not expl: no_expl+=1
                    assert stem and topic and source, (stem[:40],topic,source)
                    questions.append({"id":f"BPSC-{bid.upper()}-{no:03d}","subject":"bpsc","chapter":bid,"topic":topic,"difficulty":"","question":stem,"statements":[],"options":opts,"answer":answer,"explanations":[expl] if expl else [],"trap":"","takeaway":"","reference":{"label":f"Original OneShot GS PDF · page {page_idx} · {source}","url":f"/pdfs/bpsc/72nd-prelims/{filename}#page={page_idx}"},"verification":{"status":"Answer key transcribed from supplied PDF; no independent fact verification","date":"2026-12-25"},"sourceNumber":no,"pdfPage":page_idx,"originalAnswer":"ABCD"[answer],"sourceCode":source})
                except Exception as exc:
                    errors.append({"n":no,"page":page_idx,"error":repr(exc),"block":[join(w) for t,w in block]})
    summary={"bank":bid,"expected":expected,"parsed":len(questions),"sequential": [q["sourceNumber"] for q in questions]==list(range(1,expected+1)),"topics":dict(Counter(q["topic"] for q in questions)),"answer_text_missing":no_text,"explanation_missing":no_expl,"mismatches":mismatches,"errors":errors}
    return questions,summary
if __name__=="__main__":
    summaries=[]
    for info in FILES:
        qs,s=parse_bank(*info);summaries.append(s)
        assert s["parsed"]==info[2] and s["sequential"] and not s["errors"] and not s["mismatches"], s
        source=UPLOAD/f"OneShot_GS_{info[1]}_MCQ_Bank.pdf"
        if not source.exists(): source=ROOT/"public"/"pdfs"/"bpsc"/"72nd-prelims"/info[3]
        raw=subprocess.check_output(["pdftotext","-raw",str(source),"-"],text=True)
        assert re.findall(r"(?m)^Answer\s+([A-D])\b",raw)==[q["originalAnswer"] for q in qs], info[0]
        (OUT/(info[0]+".json")).write_text(json.dumps(qs,ensure_ascii=False,separators=(",",":"))+"\n")
        print({k:v for k,v in s.items() if k not in ("mismatches","errors","topics")}, "mismatches",len(s["mismatches"]),"errors",len(s["errors"]))
    (OUT/"audit.json").write_text(json.dumps(summaries,ensure_ascii=False,indent=2)+"\n")
