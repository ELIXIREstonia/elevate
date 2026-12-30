// Serve a static build like an ordinary host. This listener stays inside the test container.
import { createServer } from 'node:http';
import sirv from 'sirv';

const prefix = process.env.SITE_BASE || '/';
const serve = sirv('dist', { single:false, dev:true });
createServer((request, response)=>{
  if (!request.url.startsWith(prefix)) { response.writeHead(404).end(); return; }
  request.url = request.url.slice(prefix.length-1);
  serve(request,response);
}).listen(4321,'127.0.0.1');
