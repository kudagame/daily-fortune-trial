/* 每日一抽 引擎：種子亂數 + 基調優先 */
(function(){
var FD=(globalThis.FD=globalThis.FD||{}); var D=FD.data;
function xmur3(s){var h=1779033703^s.length;for(var i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return function(){h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^=h>>>16)>>>0;};}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rng(str){return mulberry32(xmur3(str)());}
function pick(r,a){return a[Math.floor(r()*a.length)];}
function dsum(n){return String(n).split('').reduce(function(a,b){return a+ +b;},0);}
function reduce(n){while(n>9)n=dsum(n);return n;}
var SYSTEMS=['tarot','iching','numer','zodiac','slip','dream'];
var SYSNAME={tarot:'塔羅',iching:'易經',numer:'生命靈數',zodiac:'星座',slip:'籤詩',dream:'解夢'};
function sunIndex(m,d){var idx=0;for(var i=0;i<12;i++){var z=D.ZOD[i];if(m>z[1]||(m===z[1]&&d>=z[2]))idx=i;}
  /* 魔羯 1/1-1/19 也要算魔羯 */ if(m===1&&d<20)idx=0; if(m===12&&d>=22)idx=0; return idx;}
function sunSign(m,d){ /* 以日期區間判斷 */
  var starts=[[1,20,1],[2,19,2],[3,21,3],[4,20,4],[5,21,5],[6,21,6],[7,23,7],[8,23,8],[9,23,9],[10,23,10],[11,22,11],[12,22,0]];
  var res=0; for(var i=0;i<starts.length;i++){var s=starts[i]; if(m>s[0]||(m===s[0]&&d>=s[1])) res=s[2];} return res; }
function tarotOne(r){var i=Math.floor(r()*22),rev=r()<0.4;var c=D.TAROT[i];return{i:i,rev:rev,name:c[0],roman:c[1],tone:rev?c[5]:c[2],kw:rev?c[6]:c[3],line:rev?c[7]:c[4]};}
var SYS={
 tarot:function(r,ctx){
  var three=r()<0.3, cards;
  if(!three){var c=tarotOne(r);return{tone:c.tone,title:'塔羅 單張',head:c.name+(c.rev?' 逆位':' 正位'),vis:{kind:'tarot',cards:[c]},meaning:[c.line],art:'tarot'};}
  var used={},cs=[];while(cs.length<3){var c2=tarotOne(r);if(used[c2.i])continue;used[c2.i]=1;cs.push(c2);}
  var pos=['過去','現在','未來'];cs.forEach(function(c,k){c.pos=pos[k];});
  return{tone:cs[1].tone,title:'塔羅 三張牌陣',head:cs.map(function(c){return c.name+(c.rev?'逆':'正');}).join(' · '),vis:{kind:'tarot',cards:cs},
   meaning:['過去 '+cs[0].name+'（'+cs[0].kw+'）→ 現在 '+cs[1].name+'（'+cs[1].kw+'）→ 未來 '+cs[2].name+'（'+cs[2].kw+'）','現在的你：'+cs[1].line],art:'tarot'};},
 iching:function(r,ctx){
  var lines=[];for(var k=0;k<6;k++){var s=0;for(var j=0;j<3;j++)s+=r()<0.5?2:3;lines.push(s);} /* 6老陰 7少陽 8少陰 9老陽 */
  function tri(a){var b=a.map(function(v){return(v===7||v===9)?1:0;});for(var t=0;t<8;t++){var L=D.TRILINES[t];if(L[0]===b[0]&&L[1]===b[1]&&L[2]===b[2])return t;}}
  var low=tri(lines.slice(0,3)),up=tri(lines.slice(3,6));var no=D.HEXTAB[low][up];
  var moving=lines.some(function(v){return v===6||v===9;});var chg=null;
  if(moving){var l2=lines.map(function(v){return v===6?7:(v===9?8:v);});chg=D.HEXTAB[tri(l2.slice(0,3))][tri(l2.slice(3,6))];}
  var h=D.YJ[no-1];
  var m=['卦辭：'+h[1],'白話：'+h[2]];
  return{tone:h[3],title:'易經 起卦',head:'第'+no+'卦 '+D.HEXNAME64[no-1],vis:{kind:'iching',lines:lines,no:no,name:D.HEXNAME64[no-1],chg:chg,chgName:chg?D.HEXNAME64[chg-1]:null},meaning:m,tagLines:[1],art:'yijing'};},
 numer:function(r,ctx){
  var b=ctx.birth,life=reduce(dsum(b.y)+dsum(b.m)+dsum(b.d));
  var dd=ctx.date.split('-').map(Number);var daily=reduce(life+dsum(dd[0])+dsum(dd[1])+dsum(dd[2]));
  var L=D.NUM[life],Y=D.NUM[daily];var tone=Y[3];
  return{tone:tone,title:'生命靈數',head:'生命靈數 '+life+' · 今日流日數 '+daily,vis:{kind:'numer',life:life,daily:daily},
   meaning:['你是「'+L[0]+'」型：'+L[1]+' '+D.BRIDGE[tone],'流日數 '+daily+'：'+Y[2]],art:'numer'};},
 zodiac:function(r,ctx){
  var idx=sunSign(ctx.birth.m,ctx.birth.d);var z=D.ZOD[idx];var tone=pick(r,['go','hold','rest','shift']);
  return{tone:tone,title:'星座',head:z[0]+'座',vis:{kind:'zodiac',idx:idx,name:z[0],range:D.ZRANGE[idx]},
   meaning:[z[0]+'座（'+D.ZRANGE[idx]+'）的天賦是「'+z[3]+'」 '+D.BRIDGE[tone]],art:'astro'};},
 slip:function(r,ctx){
  var i=Math.floor(r()*D.SLIP.length),s=D.SLIP[i];
  return{tone:s[0],title:'籤詩',head:'第'+(i+1)+'籤',vis:{kind:'slip',no:i+1,poem:[s[1],s[2]]},meaning:['解曰：'+s[3]],art:'slip'};},
 dream:function(r,ctx){
  var i=Math.floor(r()*D.DREAM.length),d=D.DREAM[i];
  return{tone:d[3],title:'解夢 今日夢象',head:'夢象：'+d[0],vis:{kind:'dream',name:d[0]},meaning:['東方說法：'+d[1],'西方說法：'+d[2]],art:'dream'};}
};
function draw(o){
  var b=o.birth,date=o.date,idx=o.idx||0;
  var r=rng([b.y,b.m,b.d,b.h,b.mi].join('-')+'|'+date+'|'+idx);
  var pool=SYSTEMS.filter(function(s){return !(o.avoid||[]).includes(s);});
  var sys=o.system||pick(r,pool.length?pool:SYSTEMS);
  var rr=rng([b.y,b.m,b.d].join('-')+'|'+date+'|'+idx+'|'+sys);
  var s=SYS[sys](rr,{birth:b,date:date});var T=s.tone;
  var col=pick(rr,D.COLORS);
  var res={system:sys,sysName:SYSNAME[sys],title:s.title,head:s.head,art:s.art,vis:s.vis,tone:T,toneName:D.TONES[T],
   meaning:s.meaning,dir:pick(rr,D.P.dir[T]),spirit:pick(rr,D.P.spirit[T]),warn:pick(rr,D.P.warn[T]),
   lucky:{item:pick(rr,D.ITEMS),color:col[0],hex:col[1],num:1+Math.floor(rr()*99)},
   areas:{love:pick(rr,D.P.area[T].love),money:pick(rr,D.P.area[T].money),trip:pick(rr,D.P.area[T].trip),health:pick(rr,D.P.area[T].health)},
   /* 各欄位使用的基調標籤（檢查用） */
   tags:{meaning:T,dir:T,spirit:T,warn:T,love:T,money:T,trip:T,health:T}};
  return res;
}
FD.engine={draw:draw,SYSTEMS:SYSTEMS,SYSNAME:SYSNAME,rng:rng,reduce:reduce,sunSign:sunSign};
})();
