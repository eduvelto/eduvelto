import{u,j as e}from"./index-DKQfDhYd.js";import{r as s}from"./vendor-react-BZv0F3wy.js";import{R as h}from"./RewardedAdButton-BCneCQyc.js";import{c as p,T as x,l as i,i as d,B as c,E as M,d as y,C as b,n as g}from"./toolUi-40A9PVOE.js";import{a as j}from"./docConverters-jBOooTzT.js";import"./vendor-firebase-CQWrLqmn.js";import"./toolPageShell-BCwkztZS.js";import"./aiQuota-XAY3c6gm.js";const w={marginTop:14,color:"#b3261e",fontSize:14};function v(o,l,r="text/plain"){const a=new Blob([l],{type:`${r};charset=utf-8`}),t=URL.createObjectURL(a),n=document.createElement("a");n.href=t,n.download=o,n.click(),setTimeout(()=>URL.revokeObjectURL(t),1e3)}const m=`# স্বাগতম

Eduvelto is a **free** learning platform for Bangladesh.

- পড়াশোনা
- চাকরির প্রস্তুতি
- দরকারি টুলস

[Eduvelto](https://eduvelto.com) দেখুন।

> প্রতিদিন একটু একটু করে পড়ুন।`;function R(){const{t:o,lang:l}=u(),[r,a]=s.useState(m),t=s.useMemo(()=>{try{return{html:j(r).html}}catch(n){return{error:n instanceof Error?n.message:"Could not convert"}}},[r]);return e.jsxs("section",{className:"ev-card",style:p,children:[e.jsx(x,{titleBn:"Markdown থেকে HTML",titleEn:"Markdown to HTML",descBn:"Markdown লেখাকে HTML-এ রূপান্তর করুন — প্রিভিউসহ।",descEn:"Convert Markdown text to HTML — with a live preview.",chipBn:"Markdown-এর ভেতরের HTML লেখা হিসেবে দেখানো হয়, চালানো হয় না",chipEn:"HTML inside Markdown is shown as text, never run"}),e.jsxs("div",{children:[e.jsx("label",{style:i,htmlFor:"m2h-input",children:o({bn:"Markdown লেখা",en:"Markdown text"})}),e.jsx("textarea",{id:"m2h-input",style:{...d,minHeight:160},value:r,onChange:n=>a(n.target.value),placeholder:"# শিরোনাম"})]}),e.jsxs(c,{children:[e.jsx(M,{onLoad:()=>a(m)}),e.jsx(y,{onClear:()=>a(""),disabled:r===""})]}),"error"in t?e.jsx("p",{style:w,role:"alert",children:t.error}):e.jsxs(e.Fragment,{children:[e.jsxs("div",{style:{marginTop:14},children:[e.jsx("p",{style:{fontSize:15,fontWeight:700,margin:"0 0 8px"},children:o({bn:"প্রিভিউ",en:"Preview"})}),e.jsx("div",{style:{border:"1px solid var(--line)",borderRadius:12,padding:"14px 16px",background:"var(--card)"},dangerouslySetInnerHTML:{__html:t.html}})]}),e.jsxs("div",{style:{marginTop:14},children:[e.jsx("label",{style:i,htmlFor:"m2h-output",children:o({bn:"HTML সোর্স",en:"HTML source"})}),e.jsx("textarea",{id:"m2h-output",style:{...d,minHeight:140},value:t.html,readOnly:!0})]}),e.jsxs(c,{children:[e.jsx(b,{text:t.html,labelBn:"HTML কপি করুন",labelEn:"Copy HTML"}),e.jsx(h,{lang:l,durationSeconds:15,onFreeDownload:()=>v("eduvelto-page.html",`<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<title>Eduvelto page</title>
</head>
<body>
${t.html}
</body>
</html>
`,"text/html")})]})]}),e.jsx("p",{style:g,children:o({bn:"শিরোনাম, মোটা/বাঁকা লেখা, লিংক, ছবি, তালিকা, কোড ব্লক, উদ্ধৃতি ও অনুভূমিক রেখা সমর্থিত। Markdown-এর ভেতরে লেখা HTML নিরাপত্তার জন্য লেখা হিসেবে দেখানো হয় — চালানো হয় না।",en:"Headings, bold/italic, links, images, lists, code blocks, quotes and horizontal rules are supported. Raw HTML inside Markdown is shown as text for safety — never executed."})})]})}export{R as MarkdownToHtmlTool};
