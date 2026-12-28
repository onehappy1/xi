// Server-only FormSubmit relay. No recipient or customer details exposed in client code or logs.
import { createHash } from 'node:crypto';
const VISIT_TYPES = new Set(['방문예약', '견적문의', '방문예약 및 견적문의']);
const INTERESTS = new Set(['18~19평 소형 (33%할인)','27~28평 중형 (33%할인)','31~33평 중대형 (33%할인)','37~38평 대형/묶음 (33%할인)','근린생활시설 상가','지하 분양창고 (10%할인)','상담 후 결정']);
const knownOrigins = new Set(['https://xi-gold.vercel.app','https://xi-onehappy1.vercel.app','https://yeongdeungpo-xi-1800.knobbychip128.chatgpt.site']);
const recent = new Map();
const WINDOW = 10 * 60 * 1000;
function allowedOrigin(req) {
  const origin = req.headers.get('origin');
  const same = new URL(req.url).origin;
  if (origin && (knownOrigins.has(origin) || origin === same || (process.env.VERCEL_URL && origin === 'https://' + process.env.VERCEL_URL))) return origin;
  return null;
}
function reply(payload, status, origin) {
  return Response.json(payload, { status, headers: { 'Cache-Control': 'no-store', 'Vary': 'Origin', ...(origin ? {'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS','Access-Control-Allow-Headers': 'Content-Type, Accept'} : {}) } });
}
function value(obj, key) {return typeof obj?.[key] === 'string' ? obj[key].trim() : '';}
function kstDate(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function tooMany(req) {
  const ip = req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-forwarded-for');
  if (!ip) return false;
  const now = Date.now();
  for (const [key, r] of recent) if (r.until < now) recent.delete(key);
  if (recent.size > 5000) return true;
  const key = createHash('sha256').update(ip.split(',')[0].trim()).digest('hex');
  const r = recent.get(key);
  if (r?.count >= 5) return true;
  recent.set(key,{count:(r?.count || 0)+1,until:r?.until || now + WINDOW});
  return false;
}
export async function OPTIONS(req) {
  const origin = allowedOrigin(req);
  if (!origin) return reply({ok:false},403,null);
  return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Accept','Vary':'Origin','Cache-Control':'no-store'}});
}
export async function POST(req) {
  const origin = allowedOrigin(req);
  if (!origin) return reply({ok:false,message:'허용된 홈페이지에서 신청해 주세요.'},403,null);
  if (!req.headers.get('content-type')?.includes('application/json')) return reply({ok:false,message:'잘못된 요청입니다.'},415,origin);
  if (Number(req.headers.get('content-length') || 0) > 8192) return reply({ok:false,message:'입력 내용이 너무 깁니다.'},413,origin);
  let d;
  try {const raw=await req.text(); if (raw.length>8192) throw new Error('large'); d=JSON.parse(raw);} catch {return reply({ok:false,message:'잘못된 입력입니다.'},400,origin);}
  const name=value(d,'성함'), phone=value(d,'연락처'), interest=value(d,'관심유형'), kind=value(d,'문의유형'), date=value(d,'희망방문일'), agree=value(d,'개인정보동의'), honey=value(d,'_honey');
  if (honey) return reply({ok:false,message:'온라인 접수를 완료하지 못했습니다.'},400,origin);
  if (!name || name.length>40 || !/^[0-9+() -]+$/.test(phone) || phone.replace(/\D/g,'').length<8 || phone.replace(/\D/g,'').length>12 || !VISIT_TYPES.has(kind) || !INTERESTS.has(interest) || agree!=='동의' || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date<kstDate()))) return reply({ok:false,message:'성함, 연락처, 문의 유형, 희망 방문일 및 개인정보 동의를 확인해 주세요.'},400,origin);
  if (tooMany(req)) return reply({ok:false,message:'문의가 여러 번 접수되었습니다. 잠시 뒤 다시 시도하거나 전화 상담해 주세요.'},429,origin);
  const recipient=process.env.INQUIRY_EMAIL;
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) return reply({ok:false,message:'온라인 문의 준비 중입니다. 대표번호 1800-9786으로 연락해 주세요.'},503,origin);
  try {
    const upstream=await fetch('https://formsubmit.co/ajax/'+encodeURIComponent(recipient), {
      method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json','Origin':origin,'Referer':origin+'/'}, signal:AbortSignal.timeout(12000),
      body:JSON.stringify({'성함 / 업체명':name,'연락처':phone,'문의 유형':kind,'관심 면적·유형':interest,'희망 방문일':date || '미정','개인정보 수집·이용 동의':'동의','_subject':'[영등포자이타워] '+kind,'_template':'table','_captcha':'false','_honey':''})
    });
    const result=await upstream.json().catch(()=>null);
    const msg=String(result?.message||'');
    if (/activat|confirm|verif|not enabled|not verified/i.test(msg)) return reply({ok:false,message:'온라인 문의 이메일 인증 준비 중입니다. 대표번호 1800-9786으로 연락해 주세요.'},503,origin);
    if (upstream.ok && (result?.success===true || result?.success==='true')) return reply({ok:true},200,origin);
    return reply({ok:false,message:'온라인 문의 전송에 실패했습니다. 잠시 후 다시 시도하거나 대표번호 1800-9786으로 문의해 주세요.'},502,origin);
  } catch {
    return reply({ok:false,message:'온라인 전송을 확인하지 못했습니다. 대표번호 1800-9786으로 문의해 주세요.'},502,origin);
  }
}
export function GET() {return reply({ok:false,message:'POST 요청만 허용됩니다.'},405,null);}
