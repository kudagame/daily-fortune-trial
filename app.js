(function(){
var D=FD.data,E=FD.engine;
var KEY='fd_trial_v1';
var DEF={v:1,birth:null,hist:[],events:[],offset:0,sub:false,sound:true,shell:'mint',ava:'fox_0',pet:'fox',admin:{unlimited:false,date:null,force:''}};
var S;try{S=JSON.parse(localStorage.getItem(KEY))||null;}catch(e){S=null;}
S=Object.assign({},JSON.parse(JSON.stringify(DEF)),S||{});S.admin=Object.assign({unlimited:false,date:null,force:''},S.admin||{});
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
Snd.on=S.sound;
var $=function(s){return document.querySelector(s);};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function today(){return S.admin.date||iso(new Date());}
var WD=['日','一','二','三','四','五','六'];
function pd(s){var a=s.split('-').map(Number);return new Date(a[0],a[1]-1,a[2]);}
function fmt(s){var d=pd(s);return (d.getMonth()+1)+'/'+d.getDate()+' 週'+WD[d.getDay()];}
/* ---------- 像素小圖示 ---------- */
var BM={
 home:['...x...','..xxx..','.xxxxx.','xxxxxxx','.xx.xx.','.xx.xx.','.xxxxx.'],
 book:['xxxxxx.','xx...x.','xx.x.x.','xx...x.','xx.x.x.','xx...x.','xxxxxx.'],
 cal:['.x...x.','xxxxxxx','x.....x','x.x.x.x','x.....x','x.x.x.x','xxxxxxx'],
 paw:['.x...x.','xxx.xxx','.x...x.','..xxx..','.xxxxx.','.xxxxx.','..x.x..'],
 gear:['..x.x..','.xxxxx.','xxx.xxx','.x...x.','xxx.xxx','.xxxxx.','..x.x..'],
 love:['.xx.xx.','xxxxxxx','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],
 money:['..xxx..','.xxxxx.','xxx.xxx','xx...xx','xxx.xxx','.xxxxx.','..xxx..'],
 trip:['.xxxx..','.xxxxx.','.xxxx..','.x.....','.x.....','.x.....','.x.....'],
 health:['..xxx..','..xxx..','xxxxxxx','xxxxxxx','xxxxxxx','..xxx..','..xxx..'],
 compass:['...x...','.xxxxx.','xx.x.xx','x.xxx.x','xx.x.xx','.xxxxx.','...x...'],
 flame:['...x...','..xx...','..xxx..','.xxxxx.','.xxxxx.','.xxxxx.','..xxx..'],
 shield:['xxxxxxx','xxxxxxx','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],
 clover:['.xx.xx.','xxxxxxx','.xxxxx.','xxxxxxx','.xx.xx.','...x...','...x...'],
 star:['...x...','..xxx..','xxxxxxx','.xxxxx.','..xxx..','.xx.xx.','.x...x.'],
 t_tarot:['.xxxxx.','.x...x.','.x.x.x.','.x...x.','.x.x.x.','.x...x.','.xxxxx.'],
 t_iching:['.......','xxx.xxx','.......','xxxxxxx','.......','xxx.xxx','.......'],
 t_numer:['..x.x..','xxxxxxx','..x.x..','..x.x..','xxxxxxx','..x.x..','.......'],
 t_zodiac:['...x...','..xxx..','xxxxxxx','.xxxxx.','..xxx..','.xx.xx.','.x...x.'],
 t_slip:['..xxx..','..xxx..','..xxx..','.xxxxx.','.x.x.x.','.x.x.x.','.xxxxx.'],
 t_dream:['..xxxx.','.xxx...','xxx....','xxx....','xxx....','.xxx...','..xxxx.'],
 sun:['...x...','.x.x.x.','..xxx..','xxxxxxx','..xxx..','.x.x.x.','...x...'],
 crown:['x..x..x','xx.x.xx','xxxxxxx','xxxxxxx','.xxxxx.','.......','.......']
};
var SYSCOL={tarot:'#9b59d0',iching:'#2f9c86',numer:'#e0932f',zodiac:'#d9a21b',slip:'#d6524a',dream:'#6b8fd6'};
function ico(n,c,sz){var b=BM[n],p='';for(var y=0;y<7;y++)for(var x=0;x<7;x++)if(b[y][x]==='x')p+='M'+x+' '+y+'h1v1h-1z';
 return '<svg class="px" viewBox="0 0 7 7" width="'+(sz||14)+'" height="'+(sz||14)+'" shape-rendering="crispEdges"><path d="'+p+'" fill="'+(c||'#fff')+'"/></svg>';}
/* ---------- 寵物 / 頭像 / 獎勵 ---------- */
var PETS=[{id:'fox',name:'小狐狸',need:0},{id:'cat',name:'小橘貓',need:7},{id:'rabbit',name:'小兔兔',need:15},{id:'raccoon',name:'小浣熊',need:30},{id:'wolf',name:'小灰狼',need:60}];
var AVAS=[{id:'fox_0',name:'小狐狸',need:0},{id:'cat_0',name:'小橘貓',need:3},{id:'rabbit_0',name:'小兔兔',need:7},{id:'raccoon_0',name:'小浣熊',need:15},{id:'wolf_0',name:'小灰狼',need:30},{id:'frostfox_0',name:'雪狐',need:60}];
var MILES=[3,7,15,30,60];
function total(){return S.hist.length+S.offset;}
function spr(id,sc,mode){var n=mode==='happy'?6:8;return '<div class="spr" style="--s:'+sc+';--n:'+n+';background-image:url(a/pets/'+id+'_'+(mode||'idle')+'.png)"></div>';}
function nextMile(){var t=total();for(var i=0;i<MILES.length;i++)if(MILES[i]>t)return MILES[i];return null;}
function rewardsAt(n){var o=[];PETS.forEach(function(p){if(p.need===n)o.push('解說小寵物「'+p.name+'」');});AVAS.forEach(function(a){if(a.need===n)o.push('頭像「'+a.name+'」');});return o;}
/* ---------- 狀態 ---------- */
var view={name:'home'},busy=false,spTimer=null,adminTaps=0,adminT=null,calM=null,calSel=null,evForm=null;
function go(n,p){view=Object.assign({name:n},p||{});render();}
function used(){return S.hist.filter(function(e){return e.date===today();});}
function allowed(){return S.admin.unlimited?999:(S.sub?2:1);}
function leftTxt(){return S.admin.unlimited?'∞':Math.max(0,allowed()-used().length)+'/'+allowed();}
/* ---------- 抽 ---------- */
function startDraw(force){
 if(busy)return; if(!S.birth){go('onboard');return;}
 var n=used().length;
 if(n>=allowed()){Snd.play('nope');go('paywall');return;}
 busy=true;Snd.play('shuffle');
 $('#lcd').innerHTML='<div class="shuf"><i></i><i></i><i></i></div><div style="text-align:center;font-weight:900;color:#7a4ab0">抽選中…</div>';
 setTimeout(function(){doDraw(n,force);busy=false;},1050);
}
function doDraw(idx,force){
 var h=S.hist.slice().sort(function(a,b){return a.ts-b.ts;}),avoid=h.slice(-2).map(function(e){return e.res.system;});
 var sys=force||S.admin.force||null;
 var res=E.draw({birth:S.birth,date:today(),idx:idx,system:sys||undefined,avoid:avoid});
 var before=total();
 var e={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),date:today(),ts:Date.now(),idx:idx,res:res};
 S.hist.push(e);save();Snd.play('chime');
 go('result',{id:e.id,fresh:true});
 checkUnlock(before,total());
}
function checkUnlock(a,b){var ms=MILES.filter(function(m){return m>a&&m<=b;});if(!ms.length)return;
 var rw=[];ms.forEach(function(m){rewardsAt(m).forEach(function(x){rw.push('累積 '+m+' 抽：'+x);});});
 setTimeout(function(){Snd.play('unlock');modal('<div class="mbox"><div style="font-size:18px;color:#e0457f">★ 解鎖新獎勵</div><div style="margin:8px 0;text-align:left">'+rw.map(esc).join('<br>')+'</div><button class="b3 pink" data-act="closemodal">去圖鑑看看</button> <button class="b3 gray" data-act="closemodal0">先不要</button></div>');},900);}
function modal(h){$('#modal').innerHTML='<div class="mo" data-act="mo-bg">'+h+'</div>';}
function closeModal(){$('#modal').innerHTML='';}
/* ---------- 說話 ---------- */
function speak(text){clearInterval(spTimer);var el=$('#bubble');if(!el)return;el.textContent='';var i=0;var pe=$('.prow .spr');
 if(pe){pe.style.setProperty('--n',6);pe.style.backgroundImage='url(a/pets/'+S.pet+'_happy.png)';}
 spTimer=setInterval(function(){i++;el.textContent=text.slice(0,i);if(i%3===0)Snd.play('blip');if(i>=text.length){clearInterval(spTimer);if(pe){pe.style.setProperty('--n',8);pe.style.backgroundImage='url(a/pets/'+S.pet+'_idle.png)';}}},48);}
var INTRO={go:'衝刺日！',hold:'穩穩的一天～',rest:'今天放輕鬆～',shift:'有點小變化喔～'};
/* ---------- 畫面 ---------- */
function bar(){var a=S.ava;$('#lcdbar').innerHTML='<img src="a/heads/'+a+'.png" alt=""><span class="d">'+fmt(today())+(S.admin.date?' ·測試日期':'')+'　第 '+total()+' 抽</span><span class="c">今日 '+leftTxt()+'</span>';}
function navHtml(){var it=[['home','home','首頁'],['history','book','記錄'],['calendar','cal','行事曆'],['collect','paw','圖鑑'],['settings','gear','設定']];
 $('#nav').innerHTML=it.map(function(x){return '<button data-act="nav" data-v="'+x[0]+'" class="'+(view.name===x[0]?'on':'')+'">'+ico(x[1],view.name===x[0]?'#7a4a00':'#7d5fc4',16)+x[2]+'</button>';}).join('');}
function charm(){$('#charmpet').innerHTML=spr(S.pet,1.5);}
function render(){
 clearInterval(spTimer);bar();navHtml();charm();$('#app').setAttribute('data-shell',S.shell);
 var f=V[view.name]||V.home;var html=f();$('#lcd').innerHTML=html;$('#lcd').scrollTop=0;
 if(view.name==='result')setTimeout(function(){var r=S.hist.find(function(e){return e.id===view.id;});if(r)speak(INTRO[r.res.tone]+' '+r.res.head+'。'+r.res.dir);},view.fresh?250:100);
 $('#drawbtn').classList.toggle('pulse',view.name==='home'&&!used().length);
}
function sec(lab,icn,c,body){return '<div class="sec"><div class="lab" style="--c:'+c+'">'+ico(icn,'#fff',14)+lab+'</div><div class="txt">'+body+'</div></div>';}
var TC=[['#ffd1e8','#c79bf0'],['#c9f1e4','#8ccfe8'],['#fff0a8','#f2b8a0'],['#e4d6ff','#9fb6f2'],['#ffe0b8','#f2a0a0'],['#cfe9ff','#b6a2f0']];
function tcard(c,one){var cs=TC[c.i%TC.length];var mot=['star','sun','crown','love','t_dream'][c.i%5];
 return '<div class="tc'+(c.rev?' rev':'')+'"><div class="face" style="--c1:'+cs[0]+';--c2:'+cs[1]+'"><span style="font-size:11px">'+c.roman+'</span>'+ico(mot,'#3a2446',one?44:34)+'<span style="font-size:'+(one?15:12)+'px">'+c.name+'</span></div><div class="nm">'+(c.pos?c.pos+' ':'')+(c.rev?'逆位':'正位')+'</div><div class="pos">'+c.kw+'</div></div>';}
var numArtCache={};
function numArt(n){if(numArtCache[n])return numArtCache[n];var cv=document.createElement('canvas');cv.width=cv.height=48;var x=cv.getContext('2d');
 var bands=['#1d1244','#241552','#2d1a62','#38206f','#44287a','#522f82'];for(var i=0;i<6;i++){x.fillStyle=bands[i];x.fillRect(0,i*8,48,8);}
 var seed=n*7;for(var k=0;k<26;k++){seed=(seed*9301+49297)%233280;var px=seed%48;seed=(seed*9301+49297)%233280;var py=seed%48;x.fillStyle=k%4?'#ffe9b0':'#fff';x.fillRect(px,py,1,1);if(k%6===0){x.fillRect(px-1,py,3,1);x.fillRect(px,py-1,1,3);}}
 var F={1:['.x.','xx.','.x.','.x.','xxx'],2:['xxx','..x','xxx','x..','xxx'],3:['xxx','..x','xxx','..x','xxx'],4:['x.x','x.x','xxx','..x','..x'],5:['xxx','x..','xxx','..x','xxx'],6:['xxx','x..','xxx','x.x','xxx'],7:['xxx','..x','..x','.x.','.x.'],8:['xxx','x.x','xxx','x.x','xxx'],9:['xxx','x.x','xxx','..x','xxx']}[n];
 var ox=6,oy=9,s=12/ 1;/* 3x5 → 每格 4px 放大到 12x20? 用 36x20 */
 var sz=4;ox=18;oy=14;
 for(var pass=0;pass<3;pass++){var col=['#7a4ab0','#f2b83c','#fff2c4'][pass],dx=[2,1,0][pass]*1,dy=[2,1,0][pass]*1;
  F.forEach(function(row,yy){for(var xx=0;xx<3;xx++)if(row[xx]==='x'){x.fillStyle=col;x.fillRect(ox+xx*sz*1+dx,oy+yy*sz+dy,sz,sz);}});}
 return numArtCache[n]=cv.toDataURL();}
function visual(r){var v=r.vis,k=v.kind;
 if(k==='tarot'){if(v.cards.length===1)return '<div class="vrow"><img class="art" src="a/art/tarot.png" alt=""><div class="vbox">'+tcard(v.cards[0],false)+'</div></div>';return '<div class="tcards" style="width:100%">'+v.cards.map(function(c){return tcard(c,false);}).join('')+'</div>';}
 var art=k==='numer'?numArt(v.daily):'a/art/'+({iching:'yijing',zodiac:'astro',slip:'slip',dream:'dream'}[k])+'.png';
 var box='';
 if(k==='iching'){box='<div class="hex">'+v.lines.map(function(l){var yang=(l===7||l===9),mv=(l===6||l===9);return '<i class="'+(yang?'s':'b')+(mv?' mv':'')+'"><b></b>'+(yang?'':'<b></b>')+'</i>';}).join('')+'</div><div class="big" style="font-size:17px">'+esc(v.name)+'</div><div class="sm">'+(v.chg?'有動爻 → 變卦「'+esc(v.chgName)+'」':'無動爻')+'</div>';}
 else if(k==='numer'){box='<div class="sm">生命靈數</div><div class="big">'+v.life+'</div><div class="sm">今日流日數 <b style="color:#ffe27a;font-size:18px">'+v.daily+'</b></div>';}
 else if(k==='zodiac'){box='<div class="sm">你的太陽星座</div><div class="big">'+esc(v.name)+'座</div><div class="sm">'+esc(v.range)+'</div>';}
 else if(k==='slip'){box='<div class="slip"><span>'+esc(v.poem[0])+'</span><span>'+esc(v.poem[1])+'</span></div><div class="sm">第 '+v.no+' 籤</div>';}
 else if(k==='dream'){box='<div class="sm">今日夢象</div><div class="big">'+esc(v.name)+'</div><div class="sm">東方＋西方雙解</div>';}
 return '<div class="vrow"><img class="art" src="'+art+'" alt="">'+'<div class="vbox">'+box+'</div></div>';}
function resultHtml(e,extra){var r=e.res;
 var meaning=r.meaning.map(function(t){return esc(t);}).join('<br>');
 return '<div class="rhead"><span class="chip sys">'+esc(r.title)+'</span><span class="chip t-'+r.tone+'">今日基調：'+r.toneName+'</span><span class="rdate">'+fmt(e.date)+(e.idx>0?' · 第'+(e.idx+1)+'抽':'')+'</span></div>'
 +visual(r)
 +'<div class="prow" data-act="resay">'+spr(S.pet,2)+'<div class="bubble" id="bubble"></div></div>'
 +sec(r.system==='tarot'?'牌面解讀':'今日解讀','star','#7a4ab0','<b>'+esc(r.head)+'</b><br>'+meaning)
 +sec('今日方向','compass','#34968f',esc(r.dir))
 +sec('鬥志一句','flame','#ec8c32',esc(r.spirit))
 +sec('注意預防','shield','#d65252',esc(r.warn))
 +sec('幸運小物','clover','#58aa5a','<span class="sw" style="background:'+r.lucky.hex+'"></span>'+esc(r.lucky.color)+' · '+esc(r.lucky.item)+'<br>幸運數字<span class="lnum" data-hold="'+r.lucky.num+'">'+r.lucky.num+'</span><small>（長按數字可放大）</small>')
 +'<div class="areas">'+[['love','愛情','#e0457f'],['money','財運','#c98a10'],['trip','旅行','#2f86c9'],['health','健康','#3fae7a']].map(function(a){return '<div class="area"><b style="color:'+a[2]+'">'+ico(a[0]==='trip'?'trip':a[0],a[2],14)+a[1]+'</b>'+esc(r.areas[a[0]])+'</div>';}).join('')+'</div>'
 +'<div class="btnrow">'+(extra||'')+'</div>';}
var V={};
V.home=function(){
 var u=used(),last=u[u.length-1],nm=nextMile();
 var h='<h2>'+(last?'今天的運勢 已存進記錄':'今天還沒抽喔')+'</h2>';
 h+='<div class="prow" style="cursor:default">'+spr(S.pet,3)+'<div class="bubble" style="font-size:13px">'+(last?('我們今天抽到「'+esc(last.res.sysName)+'」！'+esc(last.res.head)+'<br>基調是 <b>'+last.res.toneName+'</b>'):'按下中間粉紅色的「抽」 或 搖一搖 手機！<br>每天會隨機抽到一種流派喔')+'</div></div>';
 if(last)h+='<div class="btnrow"><button class="b3 pink" data-act="open" data-id="'+last.id+'">看完整結果</button>'+(u.length<allowed()?'<button class="b3" data-act="draw">再抽一次</button>':'<button class="b3 gray" data-act="draw">再抽一次（付費）</button>')+'</div>';
 h+='<div class="areas">'+[['love','愛情'],['money','財運'],['trip','旅行'],['health','健康']].map(function(a){return '<div class="area"><b>'+ico(a[0],'#8a6aa0',14)+a[1]+'</b>'+(last?esc(last.res.areas[a[0]]):'抽了才看得到')+'</div>';}).join('')+'</div>';
 h+='<div class="card" style="margin-top:10px">'+(nm?'再抽 <b>'+(nm-total())+'</b> 次 就能解鎖：'+esc(rewardsAt(nm).join('、'))+'<div class="bar" style="margin-top:5px"><i style="width:'+Math.min(100,total()/nm*100)+'%"></i></div>':'所有獎勵都解鎖啦！')+'</div>';
 return h;};
V.result=function(){var e=S.hist.find(function(x){return x.id===view.id;});if(!e)return V.home();
 return resultHtml(e,'<button class="b3 mint" data-act="nav" data-v="history">看記錄</button><button class="b3 gray" data-act="tocal" data-d="'+e.date+'">在行事曆看這天</button>');};
V.history=function(){var l=S.hist.slice().sort(function(a,b){return b.ts-a.ts;});
 var h='<h2>抽籤記錄 <span style="font-size:12px;color:#8a6aa0">共 '+l.length+' 筆</span></h2>';
 if(!l.length)return h+'<div class="card">還沒有記錄 去抽第一張吧！</div>';
 return h+l.map(function(e){var r=e.res,art=r.art==='numer'?numArt(r.vis.daily):'a/art/'+({tarot:'tarot',astro:'astro',yijing:'yijing',dream:'dream',slip:'slip'}[r.art]||'tarot')+'.png';
  return '<div class="hist" data-act="open" data-id="'+e.id+'"><img src="'+art+'" alt=""><div class="m">'+fmt(e.date)+' · '+esc(r.sysName)+'<small>'+esc(r.head)+'</small></div><span class="chip t-'+r.tone+'">'+r.toneName+'</span></div>';}).join('');};
V.calendar=function(){
 var t=pd(today());if(!calM)calM={y:t.getFullYear(),m:t.getMonth()};if(!calSel)calSel=today();
 var first=new Date(calM.y,calM.m,1),dim=new Date(calM.y,calM.m+1,0).getDate(),lead=first.getDay();
 var byDate={};S.hist.forEach(function(e){(byDate[e.date]=byDate[e.date]||[]).push(e);});var evd={};S.events.forEach(function(e){evd[e.date]=1;});
 var h='<div class="mnav"><button class="b3 sm" data-act="cal-prev">‹</button><b>'+calM.y+' 年 '+(calM.m+1)+' 月</b><button class="b3 sm" data-act="cal-next">›</button></div><div class="cal">';
 WD.forEach(function(w){h+='<div class="wd">'+w+'</div>';});
 for(var i=0;i<lead;i++)h+='<div></div>';
 for(var d=1;d<=dim;d++){var ds=calM.y+'-'+String(calM.m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');var es=byDate[ds]||[];
  h+='<div class="dc'+(ds===today()?' today':'')+(ds===calSel?' sel':'')+'" data-act="calday" data-d="'+ds+'">'+(evd[ds]?'<i class="ev"></i>':'')+'<span>'+d+'</span><span class="ic">'+es.slice(0,2).map(function(e){return ico('t_'+e.res.system,SYSCOL[e.res.system],12);}).join('')+'</span></div>';}
 h+='</div>';
 var es2=(byDate[calSel]||[]).sort(function(a,b){return a.ts-b.ts;});
 h+='<h3>'+fmt(calSel)+' 的運勢</h3>';
 h+=es2.length?es2.map(function(e){return '<div class="hist" data-act="open" data-id="'+e.id+'">'+'<div style="flex:none">'+ico('t_'+e.res.system,SYSCOL[e.res.system],22)+'</div><div class="m">'+esc(e.res.sysName)+'<small>'+esc(e.res.head)+'</small></div><span class="chip t-'+e.res.tone+'">'+e.res.toneName+'</span></div>';}).join(''):'<div class="card tip">這天沒有抽籤記錄</div>';
 var evs=S.events.filter(function(x){return x.date===calSel;}).sort(function(a,b){return (a.time||'99').localeCompare(b.time||'99');});
 h+='<h3>我的事項</h3>';
 h+=evs.length?evs.map(function(x){return '<div class="card"><b>'+(x.time?esc(x.time)+' ':'')+esc(x.title)+'</b>'+(x.note?'<br><span class="tip">'+esc(x.note)+'</span>':'')+'<div class="btnrow" style="margin:6px 0 0"><button class="b3 sm" data-act="ev-edit" data-id="'+x.id+'">編輯</button><button class="b3 sm red" data-act="ev-del" data-id="'+x.id+'">刪除</button></div></div>';}).join(''):'<div class="card tip">這天沒有事項</div>';
 if(evForm){h+='<div class="card f"><b>'+(evForm.id?'編輯事項':'新增事項')+'</b><label>標題</label><input id="ev-t" maxlength="30" value="'+esc(evForm.title||'')+'" placeholder="例：開會 / 繳費 / 接小孩"><label>時間（可不填）</label><input id="ev-tm" type="time" value="'+esc(evForm.time||'')+'"><label>備註（可不填）</label><textarea id="ev-n" rows="2" maxlength="120">'+esc(evForm.note||'')+'</textarea><div class="btnrow"><button class="b3 pink" data-act="ev-save">儲存</button><button class="b3 gray" data-act="ev-cancel">取消</button></div></div>';}
 else h+='<div class="btnrow"><button class="b3 pink" data-act="ev-new">＋ 新增事項</button></div>';
 return h;};
V.collect=function(){var t=total(),tab=view.tab||'pet';
 var h='<h2>圖鑑 <span style="font-size:12px;color:#8a6aa0">累積 '+t+' 抽</span></h2><div class="tabs"><button class="b3 sm '+(tab==='pet'?'':'gray')+'" data-act="ctab" data-v="pet">解說小寵物</button><button class="b3 sm '+(tab==='ava'?'':'gray')+'" data-act="ctab" data-v="ava">頭像</button></div>';
 h+='<div class="tip" style="margin-bottom:6px">抽到 3 / 7 / 15 / 30 / 60 次會解鎖新夥伴 點選已解鎖的就能換上</div><div class="grid3">';
 if(tab==='pet')h+=PETS.map(function(p){var ok=t>=p.need;return '<div class="it '+(ok?'':'lock')+(S.pet===p.id?' eq':'')+'" data-act="'+(ok?'setpet':'locked')+'" data-id="'+p.id+'" data-need="'+(p.need-t)+'"><div class="gfx">'+spr(p.id,1)+'</div>'+esc(p.name)+'<small>'+(ok?(S.pet===p.id?'使用中':'已解鎖'):'再抽 '+(p.need-t)+' 次')+'</small><small>'+(p.need?'累積 '+p.need+' 抽':'初始夥伴')+'</small></div>';}).join('');
 else h+=AVAS.map(function(a){var ok=t>=a.need;return '<div class="it '+(ok?'':'lock')+(S.ava===a.id?' eq':'')+'" data-act="'+(ok?'setava':'locked')+'" data-id="'+a.id+'" data-need="'+(a.need-t)+'"><div class="gfx"><img src="a/heads/'+a.id+'.png" alt=""></div>'+esc(a.name)+'<small>'+(ok?(S.ava===a.id?'使用中':'已解鎖'):'再抽 '+(a.need-t)+' 次')+'</small><small>'+(a.need?'累積 '+a.need+' 抽':'初始頭像')+'</small></div>';}).join('');
 return h+'</div>';};
V.settings=function(){var b=S.birth;
 return '<h2>設定</h2>'
 +'<div class="card"><b>機身顏色</b><div class="btnrow" style="margin:6px 0 0"><button class="b3 sm mint" data-act="shell" data-v="mint">薄荷</button><button class="b3 sm" style="background:linear-gradient(#e4d6ff,#b79af0)" data-act="shell" data-v="lav">薰衣草</button><button class="b3 sm" data-act="shell" data-v="yel">檸檬黃</button></div></div>'
 +'<div class="card"><div class="kv"><span>音效</span><span class="tg '+(S.sound?'on':'')+'" data-act="sound"><i></i></span></div></div>'
 +'<div class="card"><b>我的生辰（只存在這支手機）</b><br>'+(b?b.y+'/'+b.m+'/'+b.d+(b.h>=0?' '+String(b.h).padStart(2,'0')+':'+String(b.mi).padStart(2,'0'):' 時辰未填')+(b.place?' · '+esc(b.place):''):'尚未輸入')+'<div class="btnrow" style="margin:6px 0 0"><button class="b3 sm" data-act="editbirth">修改</button></div></div>'
 +'<div class="card"><b>月繳方案（試用版模擬）</b><br>'+(S.sub?'目前：已模擬訂閱 每天可抽 2 次':'目前：免費版 每天抽 1 次')+'<div class="btnrow" style="margin:6px 0 0">'+(S.sub?'<button class="b3 sm gray" data-act="unsub">取消模擬訂閱</button>':'<button class="b3 sm pink" data-act="paywall">看方案</button>')+'</div></div>'
 +'<div class="card tip">本程式為娛樂與自我反思用途 結果由程式依生日與日期組合產生 不取代醫療 法律 投資等專業意見。試用版沒有任何真實付款。<br>管理者模式：連點上方小寵物 7 下。</div>';};
V.onboard=function(){var b=S.birth||{};var yo='',mo='',dO='',ho='<option value="-1">不知道</option>',mi='';
 for(var y=2026;y>=1930;y--)yo+='<option value="'+y+'"'+(b.y===y?' selected':'')+'>'+y+'</option>';
 for(var m=1;m<=12;m++)mo+='<option value="'+m+'"'+(b.m===m?' selected':'')+'>'+m+' 月</option>';
 for(var d=1;d<=31;d++)dO+='<option value="'+d+'"'+(b.d===d?' selected':'')+'>'+d+' 日</option>';
 for(var hh=0;hh<24;hh++)ho+='<option value="'+hh+'"'+(b.h===hh?' selected':'')+'>'+String(hh).padStart(2,'0')+' 時</option>';
 for(var mm=0;mm<60;mm+=1)mi+='<option value="'+mm+'"'+(b.mi===mm?' selected':'')+'>'+String(mm).padStart(2,'0')+' 分</option>';
 return '<h2>先告訴我你的生辰</h2><div class="prow" style="cursor:default">'+spr(S.pet,2)+'<div class="bubble" style="font-size:12.5px">只要輸入一次！資料只存在你這支手機裡 不會上傳 我會用它幫你算每天的運勢～</div></div>'
 +'<div class="f"><label>出生年月日（國曆）</label><div class="g3"><select id="b-y">'+(b.y?'':'<option value="">年</option>')+yo+'</select><select id="b-m">'+(b.m?'':'<option value="">月</option>')+mo+'</select><select id="b-d">'+(b.d?'':'<option value="">日</option>')+dO+'</select></div>'
 +'<label>出生時間（不知道可以略過）</label><div class="g3" style="grid-template-columns:1fr 1fr"><select id="b-h">'+ho+'</select><select id="b-mi">'+mi+'</select></div>'
 +'<label>出生地（可不填）</label><input id="b-p" maxlength="20" placeholder="例：新竹" value="'+esc(b.place||'')+'"></div>'
 +'<div id="b-err" style="color:#d65252;font-weight:900;font-size:12px;min-height:16px;margin-top:4px"></div><div class="btnrow"><button class="b3 pink" data-act="saveBirth">開始使用</button>'+(S.birth?'<button class="b3 gray" data-act="nav" data-v="settings">取消</button>':'')+'</div>';};
V.paywall=function(){var full=S.sub;
 var h='<h2>'+(full?'今天的抽數用完囉':'今天的免費一抽用完囉')+'</h2><div class="prow" style="cursor:default">'+spr(S.pet,2,'happy')+'<div class="bubble" style="font-size:13px">'+(full?'月繳會員每天可以抽 2 次 今天都抽完了 明天再來找我吧！':'想多抽一次嗎？月繳會員每天可以多抽 1 次 一天共 2 次喔！')+'</div></div>';
 if(!full)h+='<div class="pay"><span class="sim">試用版模擬 · 不會真的扣款</span><div style="font-weight:900;margin-top:6px">月繳方案</div><div class="pr">NT$49<small> / 月</small></div><div style="font-weight:800;font-size:13px;margin:4px 0">每天多抽一次<br>（免費 1 次 ＋ 會員 1 次）</div><button class="b3 pink" data-act="subscribe">試用版模擬 · 訂閱月繳</button></div><div class="btnrow"><button class="b3 gray" data-act="nav" data-v="home">明天再來</button></div>';
 else h+='<div class="btnrow"><button class="b3 mint" data-act="nav" data-v="home">回首頁</button></div>';
 return h+'<div class="tip">試用版只是模擬付費畫面 沒有任何真實付款</div>';};
V.admin=function(){var A=S.admin;
 var opts='<option value="">隨機</option>'+E.SYSTEMS.map(function(s){return '<option value="'+s+'"'+(A.force===s?' selected':'')+'>'+E.SYSNAME[s]+'</option>';}).join('');
 return '<h2>管理者模式 <span class="sim">試用專用</span></h2>'
 +'<div class="card"><div class="kv"><span>無限抽（不受每日次數限制）</span><span class="tg '+(A.unlimited?'on':'')+'" data-act="adm-unl"><i></i></span></div><div class="kv"><span>模擬已訂閱月繳</span><span class="tg '+(S.sub?'on':'')+'" data-act="adm-sub"><i></i></span></div></div>'
 +'<div class="card f"><b>指定流派</b><select id="adm-force">'+opts+'</select><div class="btnrow"><button class="b3 pink" data-act="adm-draw">立即抽一次</button></div></div>'
 +'<div class="card f"><b>切換日期（測試用）</b><div class="tip">目前：'+today()+(A.date?'（模擬）':'（今天）')+'</div><div class="btnrow"><button class="b3 sm" data-act="adm-d" data-v="-1">前一天</button><button class="b3 sm" data-act="adm-d" data-v="1">後一天</button><button class="b3 sm gray" data-act="adm-d" data-v="0">回到今天</button></div><input id="adm-date" type="date" value="'+today()+'"></div>'
 +'<div class="card"><b>抽數／解鎖測試</b><div class="tip">累積 '+total()+' 抽（含加成 '+S.offset+'）</div><div class="btnrow"><button class="b3 sm" data-act="adm-add" data-v="1">+1</button><button class="b3 sm" data-act="adm-add" data-v="3">+3</button><button class="b3 sm" data-act="adm-add" data-v="10">+10</button><button class="b3 sm" data-act="adm-add" data-v="30">+30</button><button class="b3 sm gray" data-act="adm-add" data-v="0">加成歸零</button></div></div>'
 +'<div class="card"><b>資料</b><div class="btnrow"><button class="b3 sm mint" data-act="adm-demo">產生 14 天示範記錄</button><button class="b3 sm" data-act="adm-reset">重設今天的抽籤</button><button class="b3 sm red" data-act="adm-clear">清除全部記錄</button><button class="b3 sm red" data-act="adm-nobirth">清除生辰（重新輸入）</button></div></div>'
 +'<div class="btnrow"><button class="b3 gray" data-act="nav" data-v="home">離開管理者模式</button></div>';};
/* ---------- 事件 ---------- */
function yesno(yes){Snd.play(yes?'yes':'no');var lines=yes?['順著直覺走吧','現在就可以開始','放心去做','答案是肯定的']:['先緩一緩 再想想','換個方式試試','今天先不要','時機還沒到'];
 var l=lines[Math.floor(Math.random()*lines.length)];modal('<div class="mbox" style="background:#2a1a40;border-color:'+(yes?'#ffd24d':'#8cb4ff')+'"><div class="ynbig" style="color:'+(yes?'#ffd24d':'#8cb4ff')+'">'+(yes?'YES':'NO')+'</div><div style="color:#ffe9b0;margin:6px 0 10px">'+l+'</div>'+spr(S.pet,2,'happy')+'<div><button class="b3" data-act="closemodal0">好</button></div></div>');}
function shake(){var sh=$('#shell');sh.classList.remove('wob');void sh.offsetWidth;sh.classList.add('wob');Snd.play('rattle');
 if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission&&!shake.asked){shake.asked=1;DeviceMotionEvent.requestPermission().catch(function(){});}
 setTimeout(function(){startDraw();},650);}
var lastShake=0,lastAcc=null;
window.addEventListener('devicemotion',function(ev){var a=ev.accelerationIncludingGravity;if(!a)return;var m=Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0);
 if(lastAcc!=null&&Math.abs(m-lastAcc)>28&&Date.now()-lastShake>1800&&view.name==='home'&&!busy){lastShake=Date.now();shake();}lastAcc=m;});
document.addEventListener('click',function(ev){
 var el=ev.target.closest('[data-act]');if(!el)return;var a=el.dataset.act;if(a!=='mo-bg')Snd.play(a==='draw'?'tap':'tap');
 var A=S.admin;
 switch(a){
  case 'draw':startDraw();break;case 'shake':shake();break;case 'yes':yesno(true);break;case 'no':yesno(false);break;
  case 'nav':closeModal();if(el.dataset.v==='calendar'){calM=null;calSel=null;evForm=null;}go(el.dataset.v);break;
  case 'open':go('result',{id:el.dataset.id});break;
  case 'resay':var r=S.hist.find(function(e){return e.id===view.id;});if(r)speak(INTRO[r.res.tone]+' '+r.res.head+'。'+r.res.dir+' '+r.res.spirit);break;
  case 'tocal':var d=pd(el.dataset.d);calM={y:d.getFullYear(),m:d.getMonth()};calSel=el.dataset.d;evForm=null;go('calendar');break;
  case 'closemodal':closeModal();go('collect');break;case 'closemodal0':closeModal();break;
  case 'mo-bg':if(ev.target.classList.contains('mo'))closeModal();break;
  case 'cal-prev':calM.m--;if(calM.m<0){calM.m=11;calM.y--;}render();break;
  case 'cal-next':calM.m++;if(calM.m>11){calM.m=0;calM.y++;}render();break;
  case 'calday':calSel=el.dataset.d;evForm=null;render();break;
  case 'ev-new':evForm={};render();break;case 'ev-cancel':evForm=null;render();break;
  case 'ev-edit':var x=S.events.find(function(q){return q.id===el.dataset.id;});evForm=Object.assign({},x);render();break;
  case 'ev-del':S.events=S.events.filter(function(q){return q.id!==el.dataset.id;});save();render();break;
  case 'ev-save':var t=$('#ev-t').value.trim();if(!t){$('#ev-t').style.borderColor='#d65252';break;}
   var o={id:evForm.id||('e'+Date.now().toString(36)),date:calSel,title:t,time:$('#ev-tm').value,note:$('#ev-n').value.trim()};
   if(evForm.id)S.events=S.events.map(function(q){return q.id===o.id?o:q;});else S.events.push(o);evForm=null;save();Snd.play('pop');render();break;
  case 'ctab':view.tab=el.dataset.v;render();break;
  case 'setpet':S.pet=el.dataset.id;save();Snd.play('pop');render();break;case 'setava':S.ava=el.dataset.id;save();Snd.play('pop');render();break;
  case 'locked':Snd.play('nope');break;
  case 'shell':S.shell=el.dataset.v;save();render();break;
  case 'sound':S.sound=!S.sound;Snd.on=S.sound;save();render();break;
  case 'editbirth':go('onboard');break;
  case 'saveBirth':var y=+$('#b-y').value,m=+$('#b-m').value,dd=+$('#b-d').value;var dt=new Date(y,m-1,dd);
   if(!y||!m||!dd||dt.getMonth()!==m-1){$('#b-err').textContent='請選好正確的出生年月日喔';Snd.play('nope');break;}
   S.birth={y:y,m:m,d:dd,h:+$('#b-h').value,mi:+$('#b-mi').value,place:$('#b-p').value.trim()};save();Snd.play('chime');go('home');break;
  case 'paywall':go('paywall');break;
  case 'subscribe':S.sub=true;save();Snd.play('coin');modal('<div class="mbox"><div style="font-size:17px;color:#e0457f">已模擬訂閱 ★</div><div style="margin:8px 0">試用版模擬 沒有真的扣款<br>今天可以再抽一次！</div><button class="b3 pink" data-act="subdraw">立刻再抽一次</button></div>');break;
  case 'subdraw':closeModal();startDraw();break;
  case 'unsub':S.sub=false;save();render();break;
  case 'adm-unl':A.unlimited=!A.unlimited;save();render();break;case 'adm-sub':S.sub=!S.sub;save();render();break;
  case 'adm-draw':A.force=$('#adm-force').value;save();var n0=used().length;var keep=A.unlimited;A.unlimited=true;startDraw(A.force||undefined);A.unlimited=keep;break;
  case 'adm-d':var v=+el.dataset.v;var base=pd(today());if(v===0)A.date=null;else{base.setDate(base.getDate()+v);A.date=iso(base);}calM=null;calSel=null;save();render();break;
  case 'adm-add':var b0=total();if(el.dataset.v==='0')S.offset=0;else S.offset+=+el.dataset.v;save();render();checkUnlock(b0,total());break;
  case 'adm-demo':demo();break;
  case 'adm-reset':S.hist=S.hist.filter(function(e){return e.date!==today();});save();Snd.play('pop');render();break;
  case 'adm-clear':S.hist=[];save();Snd.play('pop');render();break;
  case 'adm-nobirth':S.birth=null;save();go('onboard');break;
 }
});
document.addEventListener('change',function(ev){var t=ev.target;if(t.id==='adm-force'){S.admin.force=t.value;save();}if(t.id==='adm-date'&&t.value){S.admin.date=t.value===iso(new Date())?null:t.value;calM=null;calSel=null;save();render();}});
function demo(){if(!S.birth)return;var base=pd(iso(new Date()));var h=S.hist;
 for(var i=14;i>=1;i--){var d=new Date(base);d.setDate(d.getDate()-i);var ds=iso(d);if(h.some(function(e){return e.date===ds;}))continue;
  var avoid=h.slice(-2).map(function(e){return e.res.system;});var res=E.draw({birth:S.birth,date:ds,idx:0,avoid:avoid});h.push({id:'d'+ds,date:ds,ts:d.getTime()+43200000,idx:0,res:res});}
 var b0=total();save();Snd.play('chime');render();}
/* 長按幸運數字 */
var lp=null;document.addEventListener('pointerdown',function(ev){var el=ev.target.closest('[data-hold]');if(!el)return;lp=setTimeout(function(){Snd.play('pop');modal('<div class="mbox" style="background:#2a1a40;border-color:#ffd24d"><div style="color:#ffe9b0">今日幸運數字</div><div class="bigno">'+el.dataset.hold+'</div><button class="b3" data-act="closemodal0">好</button></div>');},420);});
['pointerup','pointercancel','pointerleave'].forEach(function(n){document.addEventListener(n,function(){clearTimeout(lp);});});
/* 管理者入口：連點小寵物 7 下 */
$('#charm').addEventListener('click',function(){Snd.play('tap');adminTaps++;clearTimeout(adminT);adminT=setTimeout(function(){adminTaps=0;},1800);
 if(adminTaps>=7){adminTaps=0;Snd.play('unlock');go('admin');}});
window.FDAPP={S:function(){return S;},go:go,startDraw:startDraw,render:render,today:today,total:total,save:save,setState:function(o){Object.assign(S,o);save();render();},E:E};
if(!S.birth)view={name:'onboard'};
render();
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
