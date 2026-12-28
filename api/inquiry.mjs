// Online submission is paused until an approved delivery method is configured.
// Never read, store, or forward the submitted customer information while paused.
export function POST() {
  return Response.json({ok:false,message:'온라인 접수 준비 중입니다. 대표번호 1800-9786으로 문의해 주세요.'},{status:503,headers:{'Cache-Control':'no-store'}});
}
export function GET() {
  return Response.json({ok:false,message:'온라인 접수 준비 중입니다.'},{status:503,headers:{'Cache-Control':'no-store'}});
}
