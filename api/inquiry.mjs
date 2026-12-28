// FormSubmit native delivery uses an opaque confirmed form ID, not the recipient email.
// Temporary activation route accepts only a server-side key and sends fixed dummy data.
import { timingSafeEqual } from 'node:crypto';
const SITES=new Set(['https://xi-gold.vercel.app','https://xi-onehappy1.vercel.app','https://yeongdeungpo-xi-1800.knobbychip128.chatgpt.site']);
function originFor(req){const origin=req.headers.get('origin');if(!origin)return new URL(req.url).origin;return SITES.has(origin)||origin===new URL(req.url).origin||origin==='https://'+process.env.VERCEL_URL?origin:null;}
function reply(data,status,origin){return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type'}:{})}});}
function equalSecret(a,b){if(!a||!b)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
function activation(req,url) {
  if(Date.now()>1798440967457)return reply({ready:false},404,null);
  const key=process.env.FORMSUBMIT_ACTIVATION_KEY;
  const recipient=process.env.INQUIRY_EMAIL?.trim();
  if(!equalSecret(url.searchParams.get('activate'),key)||!recipient||! /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(recipient))return reply({ready:false},404,null);
  // This route submits a fixed fictitious test only. No customer fields or address in visible content.
  const target='https://formsubmit.co/'+encodeURIComponent(recipient).replace('%40','@');
  return new Response('<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>영등포 자이타워 — 메일 연결 테스트</title><style>body{font-family:system-ui,sans-serif;max-width:520px;margin:70px auto;padding:24px;color:#182940}h1{font-size:24px}p{line-height:1.7}button{background:#182940;color:white;border:0;padding:16px 24px;border-radius:6px;font-size:16px;cursor:pointer}</style></head><body><h1>메일 수신 인증</h1><p>실제 고객 문의가 아닌 연결 확인용 시험 메시지를 전송합니다. FormSubmit이 수신 주소로 활성화 메일을 보내면 수신자가 인증해야 합니다.</p><form method="POST" action="'+target+'"><input type="hidden" name="_subject" value="[영등포 자이타워] FormSubmit 연결 테스트 — 실제 문의 아님"><input type="hidden" name="_template" value="table"><input type="hidden" name="성함" value="시스템 연결 테스트 (실제 문의 아님)"><input type="hidden" name="연락처" value="010-0000-0000"><input type="hidden" name="목적" value="FormSubmit 이메일 활성화 요청"><input type="text" name="_honey" tabindex="-1" autocomplete="off" style="display:none"><button type="submit">메일 활성화 요청 보내기</button></form></body></html>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action https://formsubmit.co; base-uri 'none'; frame-ancestors 'none'"}});
}
export function GET(req){
 const url=new URL(req.url);
 if(url.searchParams.has('activate'))return activation(req,url);
 const origin=originFor(req);
 if(!origin)return reply({ready:false},403,null);
 const token=process.env.FORMSUBMIT_TOKEN?.trim();
 if(process.env.INQUIRY_ENABLED!=='true'||!token||! /^[a-zA-Z0-9_-]{12,128}$/.test(token))return reply({ready:false},200,origin);
 return reply({ready:true,action:'https://formsubmit.co/'+token},200,origin);
}
export function OPTIONS(req){const origin=originFor(req);return origin?new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type','Vary':'Origin'}}):reply({ready:false},403,null);}
export function POST(){return reply({ok:false,message:'온라인 문의는 홈페이지 신청 양식에서 진행해 주세요.'},405,null);}

