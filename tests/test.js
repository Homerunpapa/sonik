// 배포 전에 항목 파일과 계산을 검사한다. 하나라도 틀리면 배포를 멈추고 점주 화면은 이전 상태로 남는다
const fs=require('fs'),path=require('path'),assert=require('assert'),S=require('../docs/calc.js');
let c;
try{c=JSON.parse(fs.readFileSync(path.join(__dirname,'../docs/items.json'),'utf8'))}
catch(e){console.log('::error::items.json 형식이 깨졌습니다. 관리 화면에서 다시 복사해 전체를 바꿔 넣어 주세요. '+e.message);process.exit(1)}
const er=S.check(c);
if(er.length){er.forEach(x=>console.log('::error::'+x));process.exit(1)}
// 매출 3,000만(매장 2,000만 + 배달 1,000만)으로 손으로 계산한 값과 비교
const r=S.calc({a:20000000,b:10000000},[
 {id:'g',items:[{id:'x',entry:{v:12000000,k:'won',n:1}},{id:'y',base:'a',entry:{v:1.5,k:'pct'}},{id:'z',entry:{v:1200000,k:'won',n:12}},{id:'n',name:'빈칸',entry:null}]},
 {id:'p',personal:true,items:[{id:'l',entry:{v:1000000,k:'won',n:1}}]}]);
assert.equal(r.cost,12000000+300000+100000);assert.equal(r.profit,17600000);assert.equal(r.left,16600000);assert.equal(r.blank.length,1);
assert.equal(S.toWon({v:10,k:'pct'},{a:20000000,b:10000000},'all'),3000000);
assert.equal(S.calc({},[]).margin,null);
const bad=JSON.parse(JSON.stringify(c));bad.groups[0].items[1].id=bad.groups[0].items[0].id;assert(S.check(bad).length);
console.log('검사 통과: 비용 항목 '+c.groups.reduce((a,g)=>a+g.items.length,0)+'개');
