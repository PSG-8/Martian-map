const {chromium}=require('playwright');const fs=require('fs');(async()=>{const b=await chromium.launch();const L=process.argv.slice(2);
await Promise.all(L.map(async a=>{const [n,w,h,d]=a.split(',');const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+(d||2)});const p=await c.newPage();
await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Inter:wght@700&family=Outfit:wght@600;700&display=block" rel="stylesheet"></head><body style="margin:0">${fs.readFileSync(n+'.svg','utf8')}</body></html>`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:n+'.png'});}));await b.close()})()
