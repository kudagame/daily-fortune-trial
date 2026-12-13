/* 音效：全部用 WebAudio 現場合成（跟苦達小遊戲同類的短 pop / chime） */
(function(){
var S=globalThis.Snd={on:true,ctx:null,master:null,log:[]};
function tone(c,o,t,f0,f1,dur,type,vol){var os=c.createOscillator(),g=c.createGain();os.type=type;os.frequency.setValueAtTime(f0,t);if(f1!==f0)os.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);os.connect(g);g.connect(o);os.start(t);os.stop(t+dur+0.03);}
function noise(c,o,t,dur,vol,f,q){var n=Math.max(1,(c.sampleRate*dur)|0),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);var s=c.createBufferSource();s.buffer=b;var bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q||1.5;var g=c.createGain();g.gain.value=vol;s.connect(bp);bp.connect(g);g.connect(o);s.start(t);}
function arp(c,o,t,notes,gap,dur,type,vol){notes.forEach(function(f,i){tone(c,o,t+i*gap,f,f,dur,type,vol);});}
var SYN={
 tap:function(c,o,t){tone(c,o,t,880,1100,0.05,'square',0.12);},
 pop:function(c,o,t){tone(c,o,t,700,180,0.13,'sine',0.35);noise(c,o,t,0.04,0.12,2500,1);},
 shuffle:function(c,o,t){for(var i=0;i<7;i++){noise(c,o,t+i*0.11,0.07,0.16,1800+Math.random()*1500,2);tone(c,o,t+i*0.11,300+i*60,380+i*60,0.05,'square',0.05);}},
 rattle:function(c,o,t){for(var i=0;i<9;i++)noise(c,o,t+i*0.07,0.05,0.22,2200+Math.random()*2200,3);},
 chime:function(c,o,t){arp(c,o,t,[1046.5,1318.5,1568,2093],0.085,0.45,'triangle',0.22);tone(c,o,t,523,523,0.5,'sine',0.12);},
 blip:function(c,o,t){tone(c,o,t,1000+Math.random()*500,1000+Math.random()*500,0.03,'square',0.05);},
 yes:function(c,o,t){arp(c,o,t,[784,1047],0.09,0.16,'square',0.14);},
 no:function(c,o,t){arp(c,o,t,[392,262],0.1,0.2,'square',0.14);},
 unlock:function(c,o,t){arp(c,o,t,[523,659,784,1047,1319,1568],0.09,0.4,'triangle',0.24);noise(c,o,t+0.5,0.25,0.1,5000,1);},
 coin:function(c,o,t){tone(c,o,t,988,988,0.07,'square',0.14);tone(c,o,t+0.07,1319,1319,0.22,'square',0.14);},
 nope:function(c,o,t){tone(c,o,t,200,120,0.18,'sawtooth',0.12);}
};
S.names=Object.keys(SYN);
S.ensure=function(){if(!S.ctx){var AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return null;S.ctx=new AC();S.master=S.ctx.createGain();S.master.gain.value=0.7;S.master.connect(S.ctx.destination);}
 if(S.ctx.state==='suspended')S.ctx.resume();return S.ctx;};
S.play=function(n){if(!S.on)return;var c=S.ensure();if(!c||!SYN[n])return;S.log.push({n:n,t:performance.now()});try{SYN[n](c,S.master,c.currentTime+0.005);}catch(e){}};
/* 離線渲染（做示範影片的音軌用）：cues=[{n,t(秒)}] 回傳 wav base64 */
S.render=async function(cues,dur){var sr=44100,oc=new OfflineAudioContext(1,sr*dur,sr),m=oc.createGain();m.gain.value=0.7;m.connect(oc.destination);
 cues.forEach(function(q){if(SYN[q.n])SYN[q.n](oc,m,q.t);});var buf=await oc.startRendering();var d=buf.getChannelData(0),n=d.length,ab=new ArrayBuffer(44+n*2),v=new DataView(ab);
 function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));}
 ws(0,'RIFF');v.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*2,true);
 for(var i=0;i<n;i++){var x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x*32767,true);}
 var u=new Uint8Array(ab),s='';for(var j=0;j<u.length;j+=8192)s+=String.fromCharCode.apply(null,u.subarray(j,j+8192));return btoa(s);};
})();
