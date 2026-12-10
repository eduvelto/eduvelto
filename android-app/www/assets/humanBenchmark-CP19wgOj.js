const u="eduvelto_benchmark_v1";function o(){return{reaction:null,number:null,chimp:null,aim:null}}function d(){try{if(typeof window>"u")return o();const n=window.localStorage.getItem(u);if(!n)return o();const e=JSON.parse(n);return{...o(),...e}}catch{return o()}}function l(n){try{if(typeof window>"u")return;window.localStorage.setItem(u,JSON.stringify(n))}catch{}}const i=1500,m=2500,s=210;function M(n=Math.random){return i+n()*m}function _(n,e){return e==="bn"?n<s?"🔥 প্রো গেমারের প্রতিক্রিয়া!":"👍 ভালো! মানুষের গড় ২৫০ মিলিসেকেন্ড।":n<s?"🔥 Pro Gamer Reflexes!":"👍 Good! Average human is 250ms."}const S=3;function T(n){return 1800+n*250}function A(n,e=Math.random){let r="";for(let t=0;t<n;t++)r+=Math.floor(e()*10);return r}const b=4,f=20;function I(n,e=Math.random){return Array.from({length:f},(r,t)=>t).sort(()=>e()-.5).slice(0,n)}const h=15;function R(n,e=h){return Math.round(n/e)}function N(n,e){const r=n.reaction??"--",t=n.number??"--",a=n.chimp??"--",c=n.aim??"--";return e==="bn"?`🧠 Eduvelto হিউম্যান বেঞ্চমার্কে আমার ফলাফল:
⚡ প্রতিক্রিয়া: ${r} মিলিসেকেন্ড
🔢 সংখ্যার স্মৃতি: ${t} অঙ্ক
🐒 চিম্প টেস্ট: ${a}টি সংখ্যা
🎯 লক্ষ্যভেদের গতি: ${c} মিলিসেকেন্ড
বিনামূল্যে আপনার মস্তিষ্ক পরীক্ষা করুন: eduvelto.com/games/human-benchmark`:`🧠 My Human Benchmark Stats on Eduvelto:
⚡ Reaction: ${r} ms
🔢 Number Memory: ${t} digits
🐒 Chimp Test: ${a} numbers
🎯 Aim Speed: ${c} ms
Test your brain free: https://eduvelto.com/games/human-benchmark`}export{h as A,u as B,b as C,S as N,f as a,M as b,A as c,I as d,o as e,R as f,N as g,d as l,T as n,_ as r,l as s};
