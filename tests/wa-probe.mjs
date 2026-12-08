// Connectivity probe: does WhatsApp accept a new linking socket? No phone number, no pairing request.
import {mkdtemp} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
const dir=process.argv[2];
const {default:makeWASocket,useMultiFileAuthState,Browsers}=await import(join(dir,'node_modules/@whiskeysockets/baileys/lib/index.js'));
const pino=(await import(join(dir,'node_modules/pino/pino.js'))).default;
const auth=await useMultiFileAuthState(await mkdtemp(join(tmpdir(),'probe-')));
const sock=makeWASocket({auth:auth.state,logger:pino({level:'silent'}),browser:Browsers.windows('Chrome'),syncFullHistory:false,shouldSyncHistoryMessage:()=>false,fireInitQueries:false,markOnlineOnConnect:false});
const done=(r)=>{console.log(JSON.stringify(r));try{sock.end(undefined)}catch{};process.exit(0)};
setTimeout(()=>done({result:'timeout'}),25000);
sock.ev.on('connection.update',u=>{
  if(u.qr)done({result:'ready-for-pairing'});
  if(u.connection==='close'){const e=u.lastDisconnect?.error;done({result:'closed',status:e?.output?.statusCode,message:e?.message,data:e?.data?.reason})}
});
