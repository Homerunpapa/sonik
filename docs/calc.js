// 손익 계산과 항목 파일 검사. 점주 화면, 본사 관리 화면, 배포 전 검사가 함께 쓴다.
(function(root){
const num=v=>typeof v==='number'&&isFinite(v);
// 비용 한 칸(e)을 한 달 금액으로 바꾼다. e={v:적은 값, k:'won'|'pct', n:몇 개월치}
function toWon(e,sales,base){
  if(!e||!num(e.v))return null;
  if(e.k==='pct'){
    const b=base&&base!=='all'?(sales[base]||0):Object.values(sales).reduce((a,x)=>a+(num(x)?x:0),0);
    return Math.round(b*e.v/100);
  }
  return Math.round(e.v/(e.n>1?e.n:1));
}
// groups=[{id,name,personal,items:[{id,name,entry,base}]}] → 합계
function calc(sales,groups){
  const total=Object.values(sales).reduce((a,x)=>a+(num(x)?x:0),0);
  let cost=0,out=0,blank=[];
  const rows=groups.map(g=>{
    let sum=0;
    const items=g.items.map(i=>{const won=toWon(i.entry,sales,i.base);if(won===null)blank.push({id:i.id,name:i.name,personal:!!g.personal});else sum+=won;return{...i,won}});
    if(g.personal)out+=sum;else cost+=sum;
    return{...g,items,sum};
  });
  const profit=total-cost;
  return{total,cost,out,profit,left:profit-out,margin:total?profit/total:null,groups:rows,blank};
}
// 항목 파일이 올바른지 본다. 문제를 우리말 문장으로 돌려준다
function check(c){
  const er=[],ids=new Set();
  const id=(x,w)=>{
    if(typeof x!=='string'||!/^[a-z0-9_]{1,40}$/.test(x))er.push(`${w}: 고유번호(id)는 영어 소문자, 숫자, 밑줄만 쓸 수 있습니다.`);
    else if(x==='all'||ids.has(x))er.push(`${w}: 고유번호 '${x}'가 겹칩니다.`);
    ids.add(x);
  };
  const nm=(x,w)=>{if(typeof x!=='string'||!x.trim())er.push(`${w}: 이름이 비어 있습니다.`)};
  if(!c||typeof c!=='object')return['항목 파일을 읽을 수 없습니다.'];
  nm(c.title,'앱 이름');
  if(!Array.isArray(c.sales)||!c.sales.length)er.push('매출 항목이 하나 이상 있어야 합니다.');
  if(!Array.isArray(c.groups)||!c.groups.length)er.push('비용 구분이 하나 이상 있어야 합니다.');
  if(er.length)return er;
  c.sales.forEach((s,k)=>{id(s.id,`매출 ${k+1}번째`);nm(s.name,`매출 ${k+1}번째`)});
  const sale=new Set(c.sales.map(s=>s.id));
  c.groups.forEach((g,k)=>{
    const w=`구분 '${g.name||k+1}'`;id(g.id,w);nm(g.name,w);
    if(!Array.isArray(g.items))return er.push(`${w}: 항목 목록이 없습니다.`);
    g.items.forEach((i,n)=>{
      const t=`${w}의 '${i.name||n+1+'번째 항목'}'`;id(i.id,t);nm(i.name,t);
      if(i.how!=='won'&&i.how!=='pct')er.push(`${t}: 입력 방식은 금액 또는 매출의 %여야 합니다.`);
      if(i.how==='pct'&&i.base!=='all'&&!sale.has(i.base))er.push(`${t}: 기준 매출을 다시 골라 주세요.`);
      if(i.rate!=null&&!(num(i.rate)&&i.rate>=0&&i.rate<=100))er.push(`${t}: 기본 %는 0에서 100 사이 숫자여야 합니다.`);
      if(i.months!=null&&!(Number.isInteger(i.months)&&i.months>=1&&i.months<=60))er.push(`${t}: 몇 개월치인지는 1에서 60 사이여야 합니다.`);
    });
  });
  if(c.groups.filter(g=>!g.personal).length>5)er.push('매장 비용 구분은 5개까지만 둘 수 있습니다. 색으로 구별하기 어려워집니다.');
  return er;
}
root.Sonik={calc,toWon,check};
if(typeof module!=='undefined')module.exports=root.Sonik;
})(typeof window!=='undefined'?window:globalThis);
