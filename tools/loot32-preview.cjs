// Run from the unpacked test package. Never bind to a LAN address.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const dist=path.join(__dirname,'dist');
const sw=fs.readFileSync(path.join(dist,'sw.js'),'utf8');
const files=new Set(['sw.js',...JSON.parse(sw.match(/const ENTRIES = (.*);/)[1]).map(e=>e.path)]);
const types={js:'application/javascript',css:'text/css',html:'text/html',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp',wav:'audio/wav',json:'application/json',jpg:'image/jpeg'};
http.createServer((req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html';
 if(req.headers.host!=='127.0.0.1:18332'||!files.has(file)||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end();
 const mime=types[file.split('.').pop()]||'application/octet-stream';
 res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
 fs.createReadStream(path.join(dist,file)).on('error',()=>res.destroy()).pipe(res);
}).listen(18332,'127.0.0.1',()=>console.log('V0.32 | http://127.0.0.1:18332/ | Ctrl+C to stop'));
