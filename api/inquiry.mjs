// SMTP delivery remains disabled until the operator configures the Naver app password
// and explicitly enables online intake. No customer information is forwarded elsewhere.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
const TYPES = new Set(['방문예약','견적문의','방문예약 및 견적문의']);
const INTERESTS = new Set(['18~19평 소형 (33%할인)','27~28평 중형 (33%할인)','31~33평 중대형 (33%할인)','37~38평 대형/묶음 (33%할인)','근린생활시설 상가','지하 분양창고 (10%할인)','상담 후 결정']);
const SITES = new Set(['https://xi-gold.vercel.app','https://xi-onehappy1.vercel.app','https://yeongdeungpo-xi-1800.knobbychip128.chatgpt.site']);
const paused = '온라인 접수 준비 중입니다. 대표번호 1800-9786으로 문의해 주세요.';
const rate = new Map(), used = new Map();
const WINDOW = 10 * 60 * 1000;
let globalRate = {count:0, until:0};
const ready = () => process.env.INQUIRY_ENABLED === 'true' && Boolean(process.env.NAVER_SMTP_APP_PASSWORD?.trim()) && /^[a-zA-Z0-9._-]+@naver\.com$/i.test(process.env.INQUIRY_EMAIL || '');
function allowedOrigin(req, allowAbsent = false) {
  const x = req.headers.get('origin');
  if (!x && allowAbsent) return new URL(req.url).origin;
  return x && (SITES.has(x) || x === new URL(req.url).origin || x === 'https://' + process.env.VERCEL_URL) ? x : null;
}
function headers(origin) {
  return {'Cache-Control':'no-store','Vary':'Origin',...(origin ? {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Accept'}:{})};
}
function reply(data,status,origin){return Response.json(data,{status,headers:headers(origin)});}
const value=(d,k)=>typeof d?.[k]==='string' ? d[k].trim():'';
function cleanup(now) {
  for (const [k,v] of rate) if (v.until <= now) rate.delete(k);
  for (const [k,v] of used) if (v <= now) used.delete(k);
}
function tooMany(req) {
  const ip=req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-forwarded-for');
  const now=Date.now();
  cleanup(now);
  if (globalRate.until <= now) globalRate={count:0,until:now+WINDOW};
  if (globalRate.count>=25 || rate.size>=5000 || used.size>=5000) return true;
  if (!ip) return true;
  const k=createHash('sha256').update(ip.split(',')[0].trim()).digest('hex');
  const r=rate.get(k) || {count:0,until:now+WINDOW};
  if(r.count>=4)return true;
  r.count++; rate.set(k,r); globalRate.count++; return false;
}
function mac(origin,payload) {
  return createHmac('sha256',process.env.NAVER_SMTP_APP_PASSWORD).update('xi-inquiry-token-v1\n'+origin+'\n'+payload).digest('hex');
}
function makeToken(origin) {
  const payload=Date.now()+'.'+randomBytes(16).toString('hex');
  return payload+'.'+mac(origin,payload);
}
function consumeToken(origin,token) {
  if(!/^\d{13}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token))return false;
  const [time,nonce,sig]=token.split('.');
  const now=Date.now(), created=Number(time);
  if(created>now || now-created<1000 || now-created>7200000 || used.has(nonce))return false;
  if(!timingSafeEqual(Buffer.from(sig,'hex'),Buffer.from(mac(origin,time+'.'+nonce),'hex')))return false;
  used.set(nonce,created+7200000);return true;
}
function kstDate() {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  return ['year','month','day'].map(t=>parts.find(x=>x.type===t).value).join('-');
}
function goodDate(s){
  if(!s)return true;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<kstDate())return false;
  const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
export function OPTIONS(req) {
  const origin=allowedOrigin(req);
  return origin ? new Response(null,{status:204,headers:headers(origin)}) : reply({ok:false},403,null);
}
export function GET(req) {
  const origin=allowedOrigin(req,true);
  if(!origin)return reply({ready:false},403,null);
  if(!ready())return reply({ready:false,message:paused},200,origin);
  return reply({ready:true,token:makeToken(origin)},200,origin);
}
export async function POST(req) {
  const origin=allowedOrigin(req);
  if(!origin)return reply({ok:false,message:'허용된 홈페이지에서 신청해 주세요.'},403,null);
  if(!ready())return reply({ok:false,message:paused},503,origin);
  if(!req.headers.get('content-type')?.includes('application/json'))return reply({ok:false,message:'잘못된 요청입니다.'},415,origin);
  const limit=8192;
  if(Number(req.headers.get('content-length')||0)>limit)return reply({ok:false,message:'입력 내용이 너무 깁니다.'},413,origin);
  let d;
  try{
    const reader=req.body.getReader();const chunks=[];let length=0;
    while(true){const {done,value:chunk}=await reader.read();if(done)break;length+=chunk.length;if(length>limit){await reader.cancel();return reply({ok:false,message:'입력 내용이 너무 깁니다.'},413,origin);}chunks.push(Buffer.from(chunk));}
    d=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  }catch{return reply({ok:false,message:'잘못된 요청입니다.'},400,origin);}
  const name=value(d,'성함'), phone=value(d,'연락처'), kind=value(d,'문의유형'), interest=value(d,'관심유형'), date=value(d,'희망방문일');
  if(value(d,'_honey') || !name || name.length>40 || /[\r\n\x00-\x1f\x7f]/.test(name) || !/^[0-9+() -]+$/.test(phone) || phone.replace(/\D/g,'').length<8 || phone.replace(/\D/g,'').length>12 || !TYPES.has(kind) || !INTERESTS.has(interest) || value(d,'개인정보동의')!=='동의' || !goodDate(date))return reply({ok:false,message:'성함, 연락처, 문의 유형, 희망 방문일 및 개인정보 동의를 확인해 주세요.'},400,origin);
  if(tooMany(req))return reply({ok:false,message:'잠시 뒤 다시 시도하거나 전화 상담해 주세요.'},429,origin);
  if(!consumeToken(origin,value(d,'_token')))return reply({ok:false,message:'신청 시간 또는 보안 확인이 만료되었습니다. 다시 신청해 주세요.'},400,origin);
  const recipient=process.env.INQUIRY_EMAIL;
  const test=name==='시스템 연결 테스트 (실제 문의 아님)'&&phone==='010-0000-0000';
  try{
    const {default:nodemailer}=await import('nodemailer');
    const transport=nodemailer.createTransport({
      host:'smtp.naver.com',port:587,secure:false,requireTLS:true,
      auth:{user:recipient.split('@')[0],pass:process.env.NAVER_SMTP_APP_PASSWORD.trim()},
      tls:{minVersion:'TLSv1.2',servername:'smtp.naver.com',rejectUnauthorized:true},
      connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000,
      logger:false,debug:false,disableFileAccess:true,disableUrlAccess:true
    });
    const message=await transport.sendMail({
      from:{name:'영등포 자이타워 문의',address:recipient},to:recipient,
      subject:(test?'[시스템 테스트 · 실제 문의 아님] ':'')+'[영등포 자이타워] '+kind,
      text:['영등포 자이타워 홈페이지에서 신청된 문의입니다.', '문의 유형: '+kind,'성함 / 업체명: '+name,'연락처: '+phone,'관심 면적·유형: '+interest,'희망 방문일: '+(date||'미정'),'개인정보 수집·이용 동의: 동의'].join('\n'),
      disableFileAccess:true,disableUrlAccess:true
    });
    if(!message.accepted?.length)throw new Error('not accepted');
    return reply({ok:true},200,origin);
  }catch{
    // Do not record credentials, recipient details, or customer information.
    return reply({ok:false,message:'메일 전송을 확인하지 못했습니다. 대표번호 1800-9786으로 문의해 주세요.'},502,origin);
  }
}
