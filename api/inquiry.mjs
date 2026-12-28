// Web3Forms's free plan expects public form keys and browser-side submissions.
// Only release the form key after the operator has confirmed the settings and enabled intake.
const SITES=new Set(['https://xi-gold.vercel.app','https://xi-onehappy1.vercel.app','https://yeongdeungpo-xi-1800.knobbychip128.chatgpt.site']);
function originFor(req){const origin=req.headers.get('origin');if(!origin)return new URL(req.url).origin;return SITES.has(origin)||origin===new URL(req.url).origin||origin==='https://'+process.env.VERCEL_URL?origin:null;}
function reply(data,status,origin){return Response.json(data,{status,headers:{'Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type'}:{})}});}
export function GET(req){
 const origin=originFor(req);
 if(!origin)return reply({ready:false},403,null);
 const accessKey=process.env.WEB3FORMS_ACCESS_KEY?.trim();
 if(process.env.INQUIRY_ENABLED!=='true'||!accessKey)return reply({ready:false},200,origin);
 return reply({ready:true,accessKey},200,origin);
}
export function OPTIONS(req){const origin=originFor(req);return origin?new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Accept, Content-Type','Vary':'Origin'}}):reply({ready:false},403,null);}
export function POST(){return reply({ok:false,message:'온라인 문의는 홈페이지 신청 양식에서 진행해 주세요.'},405,null);}
