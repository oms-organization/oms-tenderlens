export const requirements = [
  ['trade','Trade licence / registration',/trade licen[cs]e|business registration|certificate of incorporation|ট্রেড লাইসেন্স|নিবন্ধন সনদ/iu],
  ['tax','Tax identification / TIN',/\bTIN\b|tax identification|টিআইএন|টিন সনদ/iu],
  ['vat','VAT / BIN registration',/\bVAT\b|\bBIN\b|ভ্যাট|বিআইএন/iu],
  ['taxReturn','Tax return or proof of filing',/tax return|tax clearance|proof of submission receipt|\bPSR\b|কর রিটার্ন/iu],
  ['references','Relevant client references',/references? (?:from|for|of|to)|comparable assignments|similar assignments|ক্লায়েন্ট রেফারেন্স/iu],
  ['experience','Experience / completion evidence',/\b\d+\s*\+?\s*years?[’']?\s*(?:of\s+)?experience|work completion certificate|experience certificate|অভিজ্ঞতা|সমাপ্তির সনদ/iu],
  ['bank','Business bank evidence',/bank account|bank statement|bank solvency|ব্যাংক হিসাব|ব্যাংক স্টেটমেন্ট/iu],
  ['proposal','Technical or financial proposal',/technical proposal|financial proposal|pitch deck|business plan|কারিগরি প্রস্তাব|আর্থিক প্রস্তাব/iu],
  ['identity','Founder or team identity',/\bNID\b|national identity|passport|proof of identity|জাতীয় পরিচয়পত্র|পাসপোর্ট/iu],
  ['security','Security / safeguarding documentation',/security plan|safeguarding|data protection|privacy policy|নিরাপত্তা পরিকল্পনা/iu],
].map(([id,label,re])=>({id,label,re}));
const training={
 tender:['procurement tender bidder contract quotation delivery services vendor','request for proposal deliverables work plan financial technical experience bid','software development service maintenance website upgrade consultancy agreement','supply installation completion certificate eligibility proposal client'],
 grant:['startup grant funding application entrepreneurship seed founder equity','innovation capital mentoring pitch prototype development financing startup','business support non dilutive milestone application grant funding','entrepreneurship idea pre seed investment funding'],
 challenge:['hackathon competition prize registration build judging challenge','developers demo video submission participant winners prototype','contest award teams innovation coding challenge','technology competition finalist pitch jury']
};
const tokenize=s=>(String(s).toLowerCase().match(/[\p{L}\p{N}]{2,}/gu)||[]);
export function classify(text){
 const words=tokenize(text),vocab=new Set(Object.values(training).flatMap(a=>a.flatMap(tokenize))),useful=words.filter(w=>vocab.has(w));
 if(useful.length<3)return {category:'Unclassified',confidence:null,method:'Local lexical model; insufficient matching terms'};
 const scores=Object.entries(training).map(([cat,docs])=>{const ts=docs.flatMap(tokenize),freq=new Map();ts.forEach(t=>freq.set(t,(freq.get(t)||0)+1));return {cat,score:useful.reduce((s,t)=>s+Math.log(((freq.get(t)||0)+1)/(ts.length+vocab.size)),0)}});
 scores.sort((a,b)=>b.score-a.score);const den=scores.reduce((s,x)=>s+Math.exp(x.score-scores[0].score),0),p=1/den;
 return {category:p<.62?'Unclassified':scores[0].cat[0].toUpperCase()+scores[0].cat.slice(1),confidence:Math.round(p*100),method:p<.62?'Local lexical model; ambiguous category':'Local multinomial Naive Bayes; small handcrafted training library, not calibrated'};
}
const rows=text=>String(text).replace(/\r/g,'').split('\n').flatMap((line,i)=>line.split(/(?<=[.!?।])\s+(?=[\p{Lu}\p{L}])/u).filter(s=>s.trim()).map(quote=>({line:i+1,quote:quote.trim().slice(0,1500)})));
const qualifier=/\b(?:must|shall|required|mandatory|eligib(?:le|ility)|at least|minimum|submit|provide)\b|আবশ্যক|দাখিল|জমা দিতে|যোগ্য/iu;
const waiver=/\b(?:not required|optional|not mandatory|if applicable|may be requested|if selected|preferred|desirable|not necessary)\b|ঐচ্ছিক|প্রযোজ্য ক্ষেত্রে/iu;
export function sourceUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname.length>2&&!u.username&&!u.password?u.href:null}catch{return null}}
export function analyze({title='',source='',text=''}) {
 const notice=String(text).slice(0,30000),ls=rows(notice);
 const matches=requirements.flatMap(req=>{const found=ls.filter(x=>req.re.test(x.quote));if(!found.length)return [];const strict=found.some(x=>qualifier.test(x.quote)&&!waiver.test(x.quote)),conditional=found.some(x=>waiver.test(x.quote));return [{id:req.id,label:req.label,level:strict&&!conditional?'Candidate required':'Needs interpretation',evidence:found.slice(0,3)}]});
 const deadlines=ls.filter(x=>/\b(?:deadline|closing date|submit by|before|submission due|due date)\b|সময়সীমা|শেষ তারিখ|জমাদানের শেষ/iu.test(x.quote)).slice(0,3);
 const fees=ls.filter(x=>/\b(?:fee|no fee|free to enter|no purchase|payment|budget)\b|ফি|বাজেট|অনুদান/iu.test(x.quote)).slice(0,3);
 return {version:1,title:String(title).trim().slice(0,160)||'Untitled notice',source:sourceUrl(source),classification:classify(notice),matches,deadlines,fees,noticeLength:notice.length,limitations:'Candidate extraction only. Review original dated notice and all amendments. No source is fetched or independently authenticated.'};
}
export function readiness(report,profile={}){
 const missing=[],review=[],supported=[];
 if(!report.source)review.push('Add a valid HTTPS source link.');
 if(!report.deadlines?.length)review.push('Confirm submission deadline from the official notice.');
 if(!report.matches?.length)review.push('No requirement detected; manually read the complete notice.');
 for(const item of report.matches||[]){const v=profile[item.id]||'unknown';if(item.level==='Needs interpretation'){review.push(item.label+' — wording needs review');continue}if(v==='missing')missing.push(item.label);else if(v==='available')supported.push(item.label);else review.push(item.label+' — evidence not confirmed')}
 return {label:missing.length?'BLOCKER IDENTIFIED':review.length?'NEEDS REVIEW':'CHECKLIST MATCHED',missing,review,supported,disclaimer:'A matched checklist is not eligibility, award or compliance approval. Verify evidence and organizer requirements before applying.'};
}
export function reportText(data,profile){
 const r=readiness(data,profile);
 return ['OMS TenderLens • Evidence-first review',data.title,'Source: '+(data.source||'not provided'),'Category suggestion: '+data.classification.category,'Readiness: '+r.label,'Evidence candidates:',...data.matches.map(x=>x.label+' ['+x.level+'] ('+(profile[x.id]||'unknown')+')\n'+x.evidence.map(v=>'Line '+v.line+': '+v.quote).join('\n')),'Deadline clues:',...data.deadlines.map(x=>'Line '+x.line+': '+x.quote),'Fee/budget clues:',...data.fees.map(x=>x.quote),'Missing:',...r.missing,'Review:',...r.review,r.disclaimer,data.limitations].join('\n')
}
