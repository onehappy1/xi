// Validate a native, consented submission, then continue to FormSubmit with CAPTCHA intact.
import { randomBytes } from 'node:crypto';
const SITES=new Set(['https://xi-gold.vercel.app','https://xi-onehappy1.vercel.app','https://yeongdeungpo-xi-1800.knobbychip128.chatgpt.site']);
const KINDS=new Set(['방문예약','견적문의','방문예약 및 견적문의']);
const TYPES=new Set(['18~19평 소형 (33%할인)','27~28평 중형 (33%할인)','31~33평 중대형 (33%할인)','37~38평 대형/묶음 (33%할인)','근린생활시설 상가','지하 분양창고 (10%할인)','상담 후 결정']);
const KEYS=new Set(['_honey','_template','_subject','문의유형','성함','연락처','관심유형','희망방문일','문의내용','개인정보동의','국외처리동의']);
function allowed(req,origin){return SITES.has(origin)||origin===new URL(req.url).origin||origin==='https://'+process.env.VERCEL_URL;}
function source(req,post=false){
  const origin=req.headers.get('origin');
  if(origin)return allowed(req,origin)?origin:null;
  if(post){
    try{const ref=new URL(req.headers.get('referer')).origin;return allowed(req,ref)?ref:null;}catch{return null;}
  }
  return new URL(req.url).origin;
}
function recipient(){
  const address=process.env.INQUIRY_EMAIL?.trim();
  return process.env.INQUIRY_ENABLED==='true'&&address&&/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(address)?address:null;
}
function reply(data,status,origin){return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type'}:{})}});}
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page(title,message,status=400){
 return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escapeHtml(title)+'</title><style>body{font-family:system-ui,sans-serif;max-width:520px;margin:72px auto;padding:24px;color:#182940}p{line-height:1.7}a{color:#183655}</style><h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(message)+'</p><p><a href="https://xi-gold.vercel.app/#contact">방문예약 페이지로 돌아가기</a></p><p>전화 상담: <a href="tel:18009786">1800-9786</a></p></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer'}});
}
export function GET(req){
 const origin=source(req);
 if(!origin)return reply({ready:false},403,null);
 return reply({ready:!!recipient()},200,origin);
}
export function OPTIONS(req){const origin=source(req);return origin?new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type','Vary':'Origin'}}):reply({ready:false},403,null);}
export async function POST(req){
 const address=recipient();
 if(!address)return page('온라인 접수가 일시 중단되었습니다.','1800-9786으로 문의해 주세요.',503);
 if(!source(req,true))return page('접수할 수 없습니다.','홈페이지의 신청 양식에서 다시 진행해 주세요.',403);
 if(!/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers.get('content-type')||''))return page('접수 형식 오류','홈페이지 신청 양식을 이용해 주세요.',415);
 const max=8192;
 if(Number(req.headers.get('content-length')||0)>max)return page('문의 내용이 너무 깁니다.','내용을 줄인 후 다시 제출해 주세요.',413);
 let body;
 try{
  const reader=req.body.getReader();let size=0;const chunks=[];
  for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return page('문의 내용이 너무 깁니다.','내용을 줄인 후 다시 제출해 주세요.',413);}chunks.push(Buffer.from(value));}
  body=new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
 }catch{return page('접수 형식 오류','다시 시도해 주세요.');}
 const data=Object.create(null);
 for(const [key,value] of body){if(!KEYS.has(key)||Object.hasOwn(data,key))return page('접수 형식 오류','홈페이지 신청 양식을 이용해 주세요.');data[key]=value.trim();}
 const name=data['성함']||'',phone=data['연락처']||'',kind=data['문의유형'],type=data['관심유형'],date=data['희망방문일']||'',message=data['문의내용']||'';
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const today=['year','month','day'].map(t=>parts.find(p=>p.type===t).value).join('-');
 const digits=phone.replace(/[^0-9]/g,'');
 const dateOK=!date||(/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date&&date>=today);
 if(data._honey||!name||name.length>40||phone.length>15||!(/^[0-9+() -]+$/.test(phone)&&digits.length>=8&&digits.length<=12)||!KINDS.has(kind)||!TYPES.has(type)||!dateOK||message.length>500||data['개인정보동의']!=='동의'||data['국외처리동의']!=='동의')return page('입력 내용을 확인해 주세요.','성함, 연락처, 희망 방문일 및 필수 동의 항목을 확인하고 다시 제출해 주세요.');
 const isTest=name==='시스템 연결 테스트 (실제 문의 아님)'&&phone==='010-0000-0000';
 const fields={'_template':'table','_subject':(isTest?'[시스템 테스트 · 실제 문의 아님] ':'')+'[영등포 자이타워] '+kind,'문의유형':kind,'성함':name,'연락처':phone,'관심유형':type,'희망방문일':date||'미정','문의내용':message||'없음','개인정보동의':'동의','국외처리동의':'동의'};
 const inputs=Object.entries(fields).map(([k,v])=>'<input type="hidden" name="'+escapeHtml(k)+'" value="'+escapeHtml(v)+'">').join('');
 const target='https://formsubmit.co/'+encodeURIComponent(address).replace('%40','@');
 const nonce=randomBytes(18).toString('base64');
 // The address is supplied only to an actual, validated form submission, never public source or GET.
 return new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>영등포 자이타워 — 문의 전송</title><style>body{font-family:system-ui,sans-serif;max-width:520px;margin:72px auto;padding:24px;color:#182940}p{line-height:1.7}button{background:#182940;border:0;border-radius:6px;color:white;padding:14px 22px;font-size:16px;cursor:pointer}</style><h1>문의 전송 중입니다</h1><p>보안 인증 화면이 표시되면 인증을 완료해 주세요. 자동으로 이동하지 않을 경우 아래 버튼을 누르세요.</p><form method="POST" id="forward" action="'+escapeHtml(target)+'">'+inputs+'<button type="submit">메일 전송 계속</button></form><script nonce="'+nonce+'">document.getElementById("forward").submit();</script></html>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-"+nonce+"'; form-action https://formsubmit.co; base-uri 'none'; frame-ancestors 'none'"}});
}
