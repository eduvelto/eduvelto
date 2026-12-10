import{a as h,b}from"./aiQuota-B407tIe6.js";const d=1500,E=10,m=2,w=[{code:"en",name:"English",labelBn:"ইংরেজি",labelEn:"English"},{code:"bn",name:"Bangla",labelBn:"বাংলা",labelEn:"Bangla"},{code:"es",name:"Spanish",labelBn:"স্প্যানিশ",labelEn:"Spanish"},{code:"ar",name:"Arabic",labelBn:"আরবি",labelEn:"Arabic"},{code:"hi",name:"Hindi",labelBn:"হিন্দি",labelEn:"Hindi"},{code:"pt",name:"Portuguese",labelBn:"পর্তুগিজ",labelEn:"Portuguese"},{code:"fr",name:"French",labelBn:"ফরাসি",labelEn:"French"},{code:"de",name:"German",labelBn:"জার্মান",labelEn:"German"},{code:"id",name:"Indonesian",labelBn:"ইন্দোনেশীয়",labelEn:"Indonesian"},{code:"ja",name:"Japanese",labelBn:"জাপানি",labelEn:"Japanese"}];function f(e,n=d){const t=e.replace(/\s+/g," ").trim();if(t==="")return[];if(t.length<=n)return[t];const c=t.split(new RegExp("(?<=[।.!?])\\s+")).filter(Boolean),r=[],i=s=>{s.trim()!==""&&r.push(s.trim())};let o="";for(const s of c){if(s.length>n){i(o),o="";for(let u=0;u<s.length;u+=n)i(s.slice(u,u+n));continue}o===""?o=s:o.length+1+s.length<=n?o+=` ${s}`:(i(o),o=s)}return i(o),r}function A(e,n,t=m,c=d){const r=f(e,c);if(r.length===0)return[];const i=[...new Set(n.toLowerCase().replace(/[?.,!:"'()।]/g," ").split(/\s+/).filter(a=>a.length>=3))];if(i.length===0)return r.slice(0,t);const o=r.map((a,l)=>({c:a,i:l,score:i.filter(p=>a.toLowerCase().includes(p)).length}));o.sort((a,l)=>l.score-a.score||a.i-l.i);const s=o.filter(a=>a.score>0).slice(0,t);return(s.length>0?s:o.slice(0,t)).slice().sort((a,l)=>a.i-l.i).map(a=>a.c)}function y(e,n){return e.kind==="not-configured"?n==="bn"?"লাইভ AI সংযুক্ত নেই — পরে আবার চেষ্টা করুন।":"Live AI is not connected — please try again later.":e.kind==="quota-exhausted"?n==="bn"?h():`${h()}
${b()}`:n==="bn"?e.messageBn:e.messageEn}function $(e,n){return n==="bn"?`নিচের লেখাটির সংক্ষিপ্ত সারাংশ দাও — মূল পয়েন্টগুলো বুলেটে লেখো, নিজে থেকে নতুন তথ্য যোগ কোরো না।

${e}`:`Summarize the text below briefly — list the key points as bullets, and do not add information that is not in the text.

${e}`}function B(e,n){return n==="bn"?`নিচের অংশ-সারাংশগুলো এক করে একটি পরিষ্কার সারাংশ বানাও — মূল পয়েন্ট বুলেটে, বাড়তি তথ্য যোগ কোরো না।

${e}`:`Combine the part-summaries below into one clear summary — key points as bullets, no added information.

${e}`}function T(e,n,t){return t==="bn"?`নিচের লেখার অংশের ভিত্তিতে প্রশ্নের উত্তর দাও। লেখায় উত্তর না থাকলে সোজা বলো যে লেখায় নেই — অনুমান কোরো না।

লেখা:
${e}

প্রশ্ন: ${n}`:`Answer the question using only the text excerpt below. If the answer is not in the text, say so plainly — do not guess.

Text:
${e}

Question: ${n}`}function L(e,n,t){return n==="paraphrase"?`Paraphrase the following ${t} text in different words, keeping the same meaning. Reply with ONLY the paraphrased text, no explanation.

${e}`:`Correct the grammar, spelling and punctuation of the following ${t} text. Reply with ONLY the corrected text, no explanation.

${e}`}function R(e,n){return n==="bn"?`নিচের গণিত/হোমওয়ার্ক সমস্যাটি ধাপে ধাপে সমাধান করো — প্রতিটি ধাপে কী করছো তা সংক্ষেপে লেখো, শেষে চূড়ান্ত উত্তর আলাদা লাইনে দাও। ধাপগুলো যাচাইযোগ্য রাখো।

সমস্যা: ${e}`:`Solve the maths/homework problem below step by step — briefly explain each step, and give the final answer on its own last line. Keep the steps checkable.

Problem: ${e}`}function S(e,n){return`Tailor the resume below to the job description. Reply in two sections, in the same language as the job description. Section 1 starts with the exact line "BULLETS:" followed by 5-7 tailored resume bullet points using only the candidate's real experience — do not invent jobs, degrees or skills. Section 2 starts with the exact line "COVER LETTER:" followed by a short cover letter (under 200 words). Do not add any other text before, between or after the sections.

JOB DESCRIPTION:
${e}

CANDIDATE DETAILS:
${n}`}function k(e){const n=e.search(/COVER LETTER\s*:|কভার লেটার\s*:/i);if(n===-1)return{bullets:"",coverLetter:e.trim()};const t=e.slice(0,n).replace(/^\s*BULLETS\s*:\s*/i,"").trim(),c=e.slice(n).replace(/^(COVER LETTER|কভার লেটার)\s*:\s*/i,"").trim();return{bullets:t,coverLetter:c}}export{E as A,y as a,B as b,f as c,m as d,T as e,w as f,L as g,k as h,R as m,A as p,S as r,$ as s};
