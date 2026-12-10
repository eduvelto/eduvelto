function e(i){if(!Number.isFinite(i)||i<=0)throw new Error(`targetBytes must be a positive number, got ${i}`);return Math.max(1,i-Math.min(2048,Math.floor(i*.02)))}export{e};
