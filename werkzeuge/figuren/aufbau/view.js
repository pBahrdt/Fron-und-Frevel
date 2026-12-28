// node view.js datei:augenfaktor ... ausgabe.jpg
const {chromium}=require('/home/claude/.npm-global/lib/node_modules/playwright'),http=require('http'),fs=require('fs');const a=process.argv.slice(2),out=a.pop();
(async()=>{const s=http.createServer((q,r)=>fs.readFile('.'+q.url.split('?')[0],(e,d)=>{r.writeHead(e?404:200,{'content-type':q.url.includes('html')?'text/html':'application/octet-stream'});r.end(d)}));await new Promise(r=>s.listen(0,r));const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log(e));p.on('console',m=>console.log(m.text()));await p.goto('http://localhost:'+s.address().port+'/view.html');
const ims=[];for(const f of a){const[n,w]=f.split(':');await p.evaluate(([n,w])=>load(n,1,w),['/'+n,+(w||1)]);for(const[W,H,e,t,fo]of [[520,640,[0,1.64,.95],[0,1.62,0],.34],[520,640,[.62,1.65,.72],[0,1.62,0],.34],[420,640,[.9,1.35,3.2],[0,.9,0],.62]].concat(a.length>1?[]:[[420,640,[-2.2,1.35,-2.4],[0,.9,0],.62]]))ims.push(await p.evaluate(([W,H,e,t,f])=>{draw(W,H,e,t,f);return c.toDataURL('image/jpeg',.92)},[W,H,e,t,fo]));}
const per=a.length>1?3:4;fs.writeFileSync('/tmp/ims.json',JSON.stringify([ims,per]));await b.close();s.close();require('child_process').execSync(`python3 -c "
import json,base64,io;from PIL import Image
i,p=json.load(open('/tmp/ims.json'));i=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))) for x in i]
w=sum(x.width for x in i[:p]);o=Image.new('RGB',(w,640*(len(i)//p)))
x=0
for k,m in enumerate(i):
    if k%p==0:x=0
    o.paste(m,(x,640*(k//p)));x+=m.width
o.save('${out}',quality=90)"`);})();
