import { SKILLS as CAT_SKILLS, TRACKS_RAW } from "./catalog.js";
/** The page object the assistant actions call. Set when the page script runs. */
export const App = { page: null };
/* LabPass — gamified tracker for learning ethical hacking legally.
   Vanilla JS, mobile-first, persists to localStorage. */
(function(){
"use strict";
var KEY="labpass.v1";
var SKILLS=CAT_SKILLS;
var TRACKS=JSON.parse(JSON.stringify(TRACKS_RAW));
var LAB={};TRACKS.forEach(function(t){t.labs=t.labs.map(function(a){var l={id:a[0],title:a[1],sub:a[2],xp:a[3],sk:a[4],track:t.id};LAB[l.id]=l;return l;});});
var BADGES=[
  {id:"first",em:"🔓",name:"First Unlock",desc:"Complete any lab",test:function(s){return [Math.min(done(s),1),1];}},
  {id:"penguin",em:"🐧",name:"Penguin Pro",desc:"Finish Linux Basics",test:function(s){return trackProg(s,"linux");}},
  {id:"packet",em:"📡",name:"Packet Whisperer",desc:"Finish Networking",test:function(s){return trackProg(s,"net");}},
  {id:"web",em:"🕷️",name:"Web Warden",desc:"Finish Web Security",test:function(s){return trackProg(s,"web");}},
  {id:"flag",em:"🚩",name:"Flag Hunter",desc:"Finish CTF Arena",test:function(s){return trackProg(s,"ctf");}},
  {id:"streak3",em:"🔥",name:"On Fire",desc:"3-day streak",test:function(s){return [Math.min(streak(s),3),3];}},
  {id:"streak7",em:"⚡",name:"Week Warrior",desc:"7-day streak",test:function(s){return [Math.min(streak(s),7),7];}},
  {id:"focus",em:"⏱️",name:"Deep Focus",desc:"One 45+ min session",test:function(s){var m=s.sessions.reduce(function(a,x){return Math.max(a,x.min)},0);return [Math.min(m,45),45];}},
  {id:"hours",em:"🧠",name:"10-Hour Club",desc:"10 hours logged",test:function(s){return [Math.min(totalMin(s),600),600];}},
  {id:"notes",em:"📝",name:"Note Taker",desc:"5 sessions with notes",test:function(s){return [Math.min(s.sessions.filter(function(x){return x.note}).length,5),5];}},
  {id:"lvl5",em:"🏆",name:"Level 5",desc:"Reach level 5",test:function(s){return [Math.min(level(s.xp).lv,5),5];}},
  {id:"white",em:"🎩",name:"White Hat",desc:"Complete every lab",test:function(s){return [done(s),Object.keys(LAB).length];}}
];
/* ---------- state ---------- */
function dayKey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function daysAgo(n){var d=new Date();d.setDate(d.getDate()-n);return d;}
function demoState(){
  var s={demo:true,xp:0,done:{},sessions:[],days:{},goal:25,timer:{running:false,start:0,acc:0,lab:"w2",note:""},openTrack:"web",filter:"all"};
  ["l1","l2","l3","l4","l5","n1","n2","n3","w1","c1"].forEach(function(id,i){s.done[id]=dayKey(daysAgo(9-i));s.xp+=LAB[id].xp;});
  var demo=[[0,35,"n3","Filtered DNS traffic in Wireshark: dns && ip.addr==10.0.0.5"],[1,50,"w1","Burp proxy set up. Intercepted login POST on my local DVWA."],[2,25,"l5","Wrote a backup script with tar + cron."],[3,40,"n2","/26 = 64 addresses, 62 usable hosts."],[5,30,"c1",""]];
  demo.forEach(function(d){var t=daysAgo(d[0]);t.setHours(19,0,0,0);s.sessions.unshift({at:t.getTime(),min:d[1],lab:d[2],note:d[3]});s.xp+=d[1];});
  s.sessions.sort(function(a,b){return b.at-a.at});
  [1,2,3,5,6,8,9].forEach(function(n){s.days[dayKey(daysAgo(n))]=1;});
  return s;
}
function freshState(){return {demo:false,xp:0,done:{},sessions:[],days:{},goal:25,timer:{running:false,start:0,acc:0,lab:"l1",note:""},openTrack:"linux",filter:"all"};}
var S;
try{S=JSON.parse(localStorage.getItem(KEY));}catch(e){S=null;}
if(!S||!S.timer)S=demoState();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
/* ---------- derived ---------- */
function done(s){return Object.keys(s.done).length;}
function trackProg(s,id){var t=TRACKS.filter(function(x){return x.id===id})[0];return [t.labs.filter(function(l){return s.done[l.id]}).length,t.labs.length];}
function totalMin(s){return s.sessions.reduce(function(a,x){return a+x.min},0);}
function level(xp){var lv=1,need=200,base=0;while(xp>=base+need){base+=need;lv++;need=Math.round(need*1.25/10)*10;}return {lv:lv,cur:xp-base,need:need};}
var TITLES=["Script Kiddo","Terminal Tourist","Packet Sniffer","Bug Spotter","Flag Chaser","Exploit Analyst","Blue-Team Ally","White Hat"];
function streak(s){var n=0,i=s.days[dayKey()]?0:1;for(;;i++){if(s.days[dayKey(daysAgo(i))])n++;else break;}return n;}
function skillScores(s){var raw={},max={};SKILLS.forEach(function(k){raw[k.id]=0;max[k.id]=0;});
  Object.keys(LAB).forEach(function(id){var l=LAB[id];for(var k in l.sk){max[k]+=l.sk[k];if(s.done[id])raw[k]+=l.sk[k];}});
  s.sessions.forEach(function(x){var l=LAB[x.lab];if(!l)return;for(var k in l.sk)raw[k]+=Math.min(x.min/60,1)*l.sk[k]*.3;});
  var out={};SKILLS.forEach(function(k){out[k.id]=Math.min(100,Math.round(raw[k.id]/max[k.id]*100));});return out;}
function earned(s){return BADGES.filter(function(b){var p=b.test(s);return p[0]>=p[1];});}
/* ---------- helpers ---------- */
var $=function(q,r){return (r||document).querySelector(q)};
var esc=function(t){return String(t).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
function ring(size,stroke,pct,color,inner){var r=(size-stroke)/2,c=2*Math.PI*r;
  return '<div class="ring" style="width:'+size+'px;height:'+size+'px"><svg width="'+size+'" height="'+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" stroke="#1a2638" stroke-width="'+stroke+'" fill="none"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" stroke="'+color+'" stroke-width="'+stroke+'" fill="none" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-pct))+'" style="transition:stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1);filter:drop-shadow(0 0 4px '+color+'88)"/></svg><div class="center">'+(inner||"")+'</div></div>';}
function toast(msg){var t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove("show")},2200);}
function confetti(x,y){var app=$("#app"),r=app.getBoundingClientRect(),cols=["#39ff88","#2fd3ff","#a78bfa","#ffb547","#ff5c8a"];
  for(var i=0;i<26;i++){var c=document.createElement("i");c.className="confetti";c.style.left=(x-r.left)+"px";c.style.top=(y-r.top)+"px";c.style.background=cols[i%5];
    var a=Math.random()*Math.PI*2,d=60+Math.random()*90;c.style.setProperty("--dx",Math.cos(a)*d+"px");c.style.setProperty("--dy",(Math.sin(a)*d+60)+"px");app.appendChild(c);setTimeout(c.remove.bind(c),1200);}}
function ago(ts){var d=Math.floor((Date.now()-ts)/864e5);return d<=0?"Today":d===1?"Yesterday":d+" days ago";}
function fmt(ms){var s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+":":"")+String(m).padStart(2,"0")+":"+String(x).padStart(2,"0");}
function elapsed(){var t=S.timer;return t.acc+(t.running?Date.now()-t.start:0);}
function gainXP(n,x,y){var before=level(S.xp).lv;S.xp+=n;var after=level(S.xp).lv;if(after>before){setTimeout(function(){toast("🎉 Level up! You're now LV "+after);},400);confetti(x||220,y||300);}}
function checkBadges(before){var now=earned(S).map(function(b){return b.id});now.forEach(function(id){if(before.indexOf(id)<0){var b=BADGES.filter(function(x){return x.id===id})[0];setTimeout(function(){toast(b.em+" Badge unlocked: "+b.name)},900);}});}
/* ---------- views ---------- */
var tab=(function(h){h=(location.hash||"").replace("#","");return ["home","roadmap","timer","skills","badges"].indexOf(h)>=0?h:"home";})();
var V={};
V.home=function(){
  var L=level(S.xp),st=streak(S),pct=L.cur/L.need,total=Object.keys(LAB).length,dn=done(S);
  var next=null;TRACKS.some(function(t){return t.labs.some(function(l){if(!S.done[l.id]){next=l;return true;}});});
  var week="",names=["S","M","T","W","T","F","S"];
  for(var i=6;i>=0;i--){var d=daysAgo(i),on=S.days[dayKey(d)];week+='<div class="day'+(on?" on":"")+(i===0?" today":"")+'"><i>'+(on?"🔥":"")+'</i><span>'+names[d.getDay()]+'</span></div>';}
  var feed=S.sessions.slice(0,3).map(function(x){var l=LAB[x.lab]||{title:"Lab"};return '<div class="feed-item"><span>⏱️</span><div><div>'+esc(l.title)+'</div><div class="sub" style="font-size:11.5px">'+ago(x.at)+' · '+x.min+' min</div></div><span class="xp">+'+x.min+' XP</span></div>';}).join("")||'<div class="empty">No sessions yet — start one from the Session tab.</div>';
  var t=TRACKS.filter(function(t){return next&&t.id===next.track})[0];
  return '<div style="margin:6px 2px 14px"><div class="sub">'+greet()+'</div><h1>'+TITLES[Math.min(L.lv-1,TITLES.length-1)]+'</h1></div>'+
  '<section class="hero"><div class="hero-top">'+ring(108,10,pct,"#39ff88",'<div><div class="big">'+L.lv+'</div><div class="small">Level</div></div>')+
  '<div style="flex:1"><div class="stat"><span class="v">'+S.xp.toLocaleString()+' <span style="font-size:13px;color:var(--muted)">XP</span></span><span class="l">'+(L.need-L.cur)+' XP to level '+(L.lv+1)+'</span></div><div class="xpbar"><i style="width:'+(pct*100)+'%"></i></div>'+
  '<div style="display:flex;gap:18px;margin-top:12px"><div class="stat streak"><span class="v">🔥 '+st+'</span><span class="l">day streak</span></div><div class="stat"><span class="v">'+dn+'<span style="font-size:13px;color:var(--muted)">/'+total+'</span></span><span class="l">labs done</span></div></div></div></div>'+
  '<div class="week">'+week+'</div></section>'+
  (next?'<div class="section-h"><h2>Up next</h2><a data-go="roadmap">Roadmap →</a></div><div class="card next"><div class="ico" style="background:'+t.color+'22">'+t.icon+'</div><div style="flex:1;min-width:0"><div style="font-weight:650">'+esc(next.title)+'</div><div class="sub">'+esc(t.name)+' · '+esc(t.where)+'</div></div><button class="btn btn-primary btn-sm" data-start="'+next.id+'">Start</button></div>':'<div class="card" style="margin-top:16px;text-align:center">🎩 Every lab complete. Legend.</div>')+
  '<div class="grid2" style="margin-top:10px"><div class="card"><div class="stat"><span class="v" style="color:var(--accent-2)">'+(totalMin(S)/60).toFixed(1)+'h</span><span class="l">time in labs</span></div></div><div class="card"><div class="stat"><span class="v" style="color:var(--violet)">'+earned(S).length+'<span style="font-size:13px;color:var(--muted)">/'+BADGES.length+'</span></span><span class="l">badges earned</span></div></div></div>'+
  '<div class="section-h"><h2>Recent sessions</h2><a data-go="timer">Log one →</a></div><div class="feed">'+feed+'</div>'+
  '<div class="legal"><span>⚖️</span><span><b style="color:var(--text)">Hack legally.</b> Only test machines you own or platforms that give you permission — like the training labs linked in each track.</span></div>';
};
function greet(){var h=new Date().getHours();return (h<12?"Good morning":h<18?"Good afternoon":"Good evening")+", hacker 👾";}
V.roadmap=function(){
  var f=S.filter;
  var chips=[["all","All"],["todo","To do"],["done","Completed"]].map(function(c){return '<button data-filter="'+c[0]+'" class="'+(f===c[0]?"on":"")+'">'+c[1]+'</button>';}).join("");
  var html=TRACKS.map(function(t){var p=trackProg(S,t.id),pct=p[0]/p[1];
    var labs=t.labs.filter(function(l){return f==="all"||(f==="done"?S.done[l.id]:!S.done[l.id]);}).map(function(l){var d=!!S.done[l.id];
      return '<button class="lab'+(d?" done":"")+'" data-lab="'+l.id+'" aria-pressed="'+d+'"><span class="check"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span><span style="min-width:0"><div class="lt">'+esc(l.title)+'</div><div class="ls">'+esc(l.sub)+'</div></span><span class="lx">+'+l.xp+' XP</span></button>';}).join("")||'<div class="empty">Nothing here.</div>';
    return '<div class="card track'+(S.openTrack===t.id?" open":"")+'"><button class="track-h" data-track="'+t.id+'">'+ring(54,6,pct,t.color,'<span style="font-size:20px">'+t.icon+'</span>')+
      '<div class="meta"><h2>'+t.name+'</h2><div class="sub">'+p[0]+' of '+p[1]+' labs · '+Math.round(pct*100)+'%</div><div class="sub" style="font-size:11.5px;color:var(--dim)">Practice on '+esc(t.where)+'</div></div><svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button><div class="labs">'+labs+'</div></div>';}).join("");
  return '<div style="margin:6px 2px 12px"><h1>Lab Roadmap</h1><div class="sub">Tap a lab to check it off and earn XP.</div></div><div class="filter">'+chips+'</div><div class="tracks" style="margin-top:12px">'+html+'</div>';
};
V.timer=function(){
  var t=S.timer,ms=elapsed(),goal=S.goal*60000,pct=Math.min(ms/goal,1),r=110,c=2*Math.PI*r;
  var opts=TRACKS.map(function(tr){return '<optgroup label="'+tr.icon+' '+tr.name+'">'+tr.labs.map(function(l){return '<option value="'+l.id+'"'+(t.lab===l.id?" selected":"")+'>'+esc(l.title)+(S.done[l.id]?" ✓":"")+'</option>';}).join("")+'</optgroup>';}).join("");
  var hist=S.sessions.slice(0,6).map(function(x){var l=LAB[x.lab]||{title:"Lab"};return '<div class="session"><div class="row"><b style="font-size:13.5px">'+esc(l.title)+'</b><span class="pill">'+x.min+' min</span></div><div class="sub" style="font-size:11.5px">'+ago(x.at)+'</div>'+(x.note?'<div class="note">'+esc(x.note)+'</div>':'')+'</div>';}).join("")||'<div class="empty">Your session log will appear here.</div>';
  return '<div style="margin:6px 2px 4px"><h1>Lab Session</h1><div class="sub">Focus timer · 1 minute = 1 XP</div></div>'+
  '<div class="timer-wrap"><div class="timer-ring'+(t.running?" running":"")+'" id="tring"><svg width="240" height="240"><defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#39ff88"/><stop offset="1" stop-color="#2fd3ff"/></linearGradient></defs><circle cx="120" cy="120" r="'+r+'" stroke="#152033" stroke-width="12" fill="none"/><circle id="tarc" cx="120" cy="120" r="'+r+'" stroke="url(#tg)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-pct))+'" style="filter:drop-shadow(0 0 8px rgba(57,255,136,.5))"/></svg>'+
  '<div class="center"><div class="state'+(t.running?" live":"")+'" id="tstate">'+(t.running?"In session":ms?"Paused":"Ready")+'</div><div class="clock" id="tclock">'+fmt(ms)+'</div><div class="sub mono" style="font-size:12px">goal '+S.goal+':00</div></div></div>'+
  '<div class="goal-row">'+[15,25,45,60].map(function(g){return '<button data-goal="'+g+'" class="'+(S.goal===g?"on":"")+'">'+g+'m</button>';}).join("")+'</div>'+
  '<div class="controls">'+(t.running?'<button class="btn btn-ghost" id="tpause">❚❚ Pause</button>':'<button class="btn btn-primary" id="tstart">▶ '+(ms?"Resume":"Start")+'</button>')+'<button class="btn btn-danger" id="tstop"'+(ms?"":" disabled style=\"opacity:.45\"")+'>■ Finish & log</button></div></div>'+
  '<label class="fl" for="tlab">Working on</label><select id="tlab">'+opts+'</select>'+
  '<label class="fl" for="tnote">Session notes</label><textarea id="tnote" placeholder="Commands, findings, questions…  e.g. nmap -sV 192.168.56.101 (my VM)">'+esc(t.note)+'</textarea>'+
  '<div class="section-h"><h2>Session log</h2><span class="pill">'+S.sessions.length+' total</span></div><div class="feed">'+hist+'</div>';
};
function radarSVG(sc){var n=SKILLS.length,cx=165,cy=150,R=105,pts=function(rr){return SKILLS.map(function(k,i){var a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*rr(k),cy+Math.sin(a)*rr(k)];});};
  var g="";[.25,.5,.75,1].forEach(function(f){g+='<polygon points="'+pts(function(){return R*f}).map(function(p){return p.join(",")}).join(" ")+'" fill="'+(f===1?"#0f1824":"none")+'" stroke="#22314a" stroke-width="1"/>';});
  SKILLS.forEach(function(k,i){var a=-Math.PI/2+i*2*Math.PI/n;g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(a)*R)+'" y2="'+(cy+Math.sin(a)*R)+'" stroke="#22314a"/>';
    var lx=cx+Math.cos(a)*(R+22),ly=cy+Math.sin(a)*(R+18);g+='<text x="'+lx+'" y="'+(ly+4)+'" text-anchor="middle">'+k.name+'</text>';});
  var p=pts(function(k){return Math.max(.04,sc[k.id]/100)*R});
  g+='<polygon points="'+p.map(function(q){return q.join(",")}).join(" ")+'" fill="rgba(57,255,136,.18)" stroke="#39ff88" stroke-width="2.2" style="filter:drop-shadow(0 0 6px rgba(57,255,136,.6))"/>';
  p.forEach(function(q,i){g+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="4" fill="'+SKILLS[i].color+'" stroke="#0a0e15" stroke-width="2"/>';});
  return '<svg class="radar" viewBox="0 0 330 300">'+g+'</svg>';}
V.skills=function(){var sc=skillScores(S),sorted=SKILLS.slice().sort(function(a,b){return sc[a.id]-sc[b.id]}),weak=sorted[0],strong=sorted[sorted.length-1];
  var tip=TRACKS.filter(function(t){return t.labs.some(function(l){return !S.done[l.id]&&l.sk[weak.id]});})[0];
  return '<div style="margin:6px 2px 12px"><h1>Skills Radar</h1><div class="sub">Grows as you finish labs and log sessions.</div></div>'+
  '<div class="card radar-card">'+radarSVG(sc)+'<div class="skill-list">'+SKILLS.map(function(k){return '<div class="skill-row"><div class="top"><span>'+k.name+'</span><span class="mono" style="color:'+k.color+'">'+sc[k.id]+'</span></div><div class="bar"><i style="width:'+sc[k.id]+'%;background:'+k.color+';box-shadow:0 0 10px '+k.color+'88"></i></div></div>';}).join("")+'</div></div>'+
  '<div class="grid2" style="margin-top:10px"><div class="card"><div class="sub">Strongest</div><div style="font-weight:700;font-size:17px;color:'+strong.color+'">'+strong.name+'</div></div><div class="card"><div class="sub">Focus next</div><div style="font-weight:700;font-size:17px;color:'+weak.color+'">'+weak.name+'</div></div></div>'+
  (tip?'<div class="card" style="margin-top:10px;display:flex;gap:12px;align-items:center"><span style="font-size:22px">💡</span><div class="tip">Boost <b style="color:var(--text)">'+weak.name+'</b> in the <b style="color:var(--text)">'+tip.name+'</b> track.</div><button class="btn btn-ghost btn-sm" data-go="roadmap" data-open="'+tip.id+'" style="margin-left:auto">Go</button></div>':'');
};
V.badges=function(){var got=earned(S).length;
  return '<div style="margin:6px 2px 12px"><h1>Badges</h1><div class="sub">'+got+' of '+BADGES.length+' unlocked</div></div>'+
  '<div class="xpbar" style="margin-bottom:16px"><i style="width:'+(got/BADGES.length*100)+'%"></i></div>'+
  '<div class="badges">'+BADGES.map(function(b){var p=b.test(S),ok=p[0]>=p[1];return '<button class="badge'+(ok?" got":"")+'" data-badge="'+b.id+'"><div class="em">'+b.em+'</div><div class="bn">'+b.name+'</div><div class="bd">'+b.desc+'</div>'+(ok?'<div class="prog" style="color:var(--accent)">UNLOCKED</div>':'<div class="prog">'+p[0]+'/'+p[1]+'</div>')+'</button>';}).join("")+'</div>'+
  '<div class="section-h"><h2>Data</h2></div><div class="card" style="display:flex;gap:10px;align-items:center"><div class="tip" style="flex:1">Progress is saved on this device only (localStorage). No account, no tracking.</div><button class="btn btn-ghost btn-sm" id="resetDemo">Load demo</button><button class="btn btn-danger btn-sm" id="resetAll">Reset</button></div>'+
  '<div class="footer-note">LabPass · built for learning cybersecurity ethically</div>';
};
/* ---------- render ---------- */
function render(){
  $("#view").innerHTML=V[tab]();
  $("#lvlChip").textContent="LV "+level(S.xp).lv+" · "+S.xp+" XP";
  $("#demoBanner").classList.toggle("hidden",!S.demo);
  document.querySelectorAll(".tabbar button").forEach(function(b){b.classList.toggle("active",b.dataset.tab===tab);b.setAttribute("aria-selected",b.dataset.tab===tab);});
  $(".tab-cta").classList.toggle("live",S.timer.running);
}
function go(t){tab=t;render();$("#view").scrollTop=0;}
document.querySelector(".tabbar").addEventListener("click",function(e){var b=e.target.closest("button[data-tab]");if(b)go(b.dataset.tab);});
$("#lvlChip").addEventListener("click",function(){go("home")});
$("#startFresh").addEventListener("click",function(){if(S.timer.running)return toast("Finish your session first");S=freshState();save();go("home");toast("Clean slate. Your journey starts now 🚀");});
$("#view").addEventListener("click",function(e){
  var el;
  if((el=e.target.closest("[data-go]"))){if(el.dataset.open)S.openTrack=el.dataset.open;save();return go(el.dataset.go);}
  if((el=e.target.closest("[data-track]"))){S.openTrack=S.openTrack===el.dataset.track?"":el.dataset.track;save();return render();}
  if((el=e.target.closest("[data-filter]"))){S.filter=el.dataset.filter;save();return render();}
  if((el=e.target.closest("[data-lab]"))){var id=el.dataset.lab,l=LAB[id],before=earned(S).map(function(b){return b.id});
    if(S.done[id]){delete S.done[id];S.xp=Math.max(0,S.xp-l.xp);toast("Unchecked · −"+l.xp+" XP");}
    else{S.done[id]=dayKey();S.days[dayKey()]=1;gainXP(l.xp,e.clientX,e.clientY);confetti(e.clientX,e.clientY);toast("✅ "+l.title+" · +"+l.xp+" XP");checkBadges(before);}
    save();return render();}
  if((el=e.target.closest("[data-start]"))){if(!S.timer.running&&!elapsed())S.timer.lab=el.dataset.start;save();return go("timer");}
  if((el=e.target.closest("[data-goal]"))){S.goal=+el.dataset.goal;save();return render();}
  if((el=e.target.closest("[data-badge]"))){var b=BADGES.filter(function(x){return x.id===el.dataset.badge})[0],p=b.test(S);return toast(b.em+" "+b.name+(p[0]>=p[1]?" — unlocked!":" — "+p[0]+"/"+p[1]));}
  if(e.target.id==="tstart"){S.timer.running=true;S.timer.start=Date.now();save();render();return toast("Session started. Stay legal, stay curious.");}
  if(e.target.id==="tpause"){S.timer.acc=elapsed();S.timer.running=false;save();return render();}
  if(e.target.id==="tstop"){var ms=elapsed();if(!ms)return;var min=Math.max(1,Math.round(ms/60000)),before2=earned(S).map(function(b){return b.id});
    S.sessions.unshift({at:Date.now(),min:min,lab:S.timer.lab,note:S.timer.note.trim()});S.days[dayKey()]=1;gainXP(min,e.clientX,e.clientY);
    S.timer={running:false,start:0,acc:0,lab:S.timer.lab,note:""};save();render();toast("Logged "+min+" min · +"+min+" XP 🔥");checkBadges(before2);return;}
  if(e.target.id==="resetAll"){if(confirm("Erase all LabPass progress on this device?")){S=freshState();save();go("home");toast("Progress reset");}return;}
  if(e.target.id==="resetDemo"){S=demoState();save();go("home");toast("Demo data loaded");}
});
$("#view").addEventListener("input",function(e){if(e.target.id==="tnote"){S.timer.note=e.target.value;save();}});
$("#view").addEventListener("change",function(e){if(e.target.id==="tlab"){S.timer.lab=e.target.value;save();}});
setInterval(function(){if(tab!=="timer"||!S.timer.running)return;var ms=elapsed(),c=$("#tclock"),a=$("#tarc");if(c)c.textContent=fmt(ms);if(a){var C=2*Math.PI*110;a.setAttribute("stroke-dashoffset",C*(1-Math.min(ms/(S.goal*60000),1)));}
  if(ms>=S.goal*60000&&!S.timer.goalHit){S.timer.goalHit=true;save();toast("🎯 Goal reached! Keep going or log it.");}},500);
/* ---------- page object for the assistant (site-actions.js) ---------- */
var GOALS=[15,25,45,60];
function labView(l){return {id:l.id,title:l.title,subtitle:l.sub,xp:l.xp,done:!!S.done[l.id],completedOn:S.done[l.id]||null};}
function readState(){
  var lv=level(S.xp),sc=skillScores(S);
  return {
    site:"LabPass",
    url:location.origin+location.pathname,
    demoData:!!S.demo,
    today:dayKey(),
    level:lv.lv,title:TITLES[Math.min(lv.lv-1,TITLES.length-1)],xp:S.xp,xpIntoLevel:lv.cur,xpForNextLevel:lv.need,
    streakDays:streak(S),labsDone:done(S),labsTotal:Object.keys(LAB).length,minutesLogged:totalMin(S),
    sessionGoalMinutes:S.goal,goalOptions:GOALS,
    timer:{running:!!S.timer.running,elapsedMinutes:Math.floor(elapsed()/60000),labId:S.timer.lab},
    tracks:TRACKS.map(function(t){var p=trackProg(S,t.id);return {id:t.id,name:t.name,practiceOn:t.where,done:p[0],total:p[1],labs:t.labs.map(labView)};}),
    skills:SKILLS.map(function(k){return {id:k.id,name:k.name,score:sc[k.id]};}),
    badges:BADGES.map(function(b){var p=b.test(S);return {id:b.id,name:b.name,how:b.desc,progress:p[0],needed:p[1],earned:p[0]>=p[1]};}),
    recentSessions:S.sessions.slice(0,5).map(function(x){return {date:dayKey(new Date(x.at)),minutes:x.min,labId:x.lab,lab:LAB[x.lab]?LAB[x.lab].title:null,note:x.note||""};}),
    sessionsLogged:S.sessions.length
  };
}
function refuse(reason,field){return {ok:false,reason:reason,field:field||null};}
function completeLab(id){
  var l=LAB[id];if(!l)return refuse("There is no lab with id "+id+".","labId");
  if(S.done[id])return refuse("\u201c"+l.title+"\u201d is already marked complete.","labId");
  var before=earned(S).map(function(b){return b.id});
  S.done[id]=dayKey();S.days[dayKey()]=1;gainXP(l.xp);save();render();toast("\u2705 "+l.title+" \u00b7 +"+l.xp+" XP");checkBadges(before);
  return {ok:true,completed:labView(l),xpGained:l.xp,state:readState()};
}
function uncompleteLab(id){
  var l=LAB[id];if(!l)return refuse("There is no lab with id "+id+".","labId");
  if(!S.done[id])return refuse("\u201c"+l.title+"\u201d is not marked complete.","labId");
  delete S.done[id];S.xp=Math.max(0,S.xp-l.xp);save();render();toast("Unchecked \u00b7 \u2212"+l.xp+" XP");
  return {ok:true,unchecked:labView(l),xpRemoved:l.xp,state:readState()};
}
function setGoal(min){
  if(GOALS.indexOf(min)<0)return refuse("The session goal can be 15, 25, 45 or 60 minutes.","minutes");
  S.goal=min;save();render();return {ok:true,sessionGoalMinutes:S.goal};
}
function checkSession(a){
  if(!a||!LAB[a.labId])return refuse("Pick a lab from the roadmap for this session.","labId");
  if(!(a.minutes>=1&&a.minutes<=600&&Math.floor(a.minutes)===a.minutes))return refuse("Minutes must be a whole number from 1 to 600.","minutes");
  if(S.timer.running||elapsed())return refuse("A timed session is in progress on the Session tab. Stop or log it there first.","timer");
  return {ok:true,lab:LAB[a.labId].title,minutes:a.minutes,note:(a.note||"").trim(),xp:a.minutes};
}
function logSession(a){
  var c=checkSession(a);if(!c.ok)return c;
  var before=earned(S).map(function(b){return b.id});
  S.sessions.unshift({at:Date.now(),min:a.minutes,lab:a.labId,note:c.note});S.days[dayKey()]=1;gainXP(a.minutes);save();render();
  toast("Logged "+a.minutes+" min \u00b7 +"+a.minutes+" XP \ud83d\udd25");checkBadges(before);
  return {ok:true,logged:{date:dayKey(),minutes:a.minutes,lab:c.lab,note:c.note},xpGained:a.minutes,state:readState()};
}
function openTab(t){if(["home","roadmap","timer","skills","badges"].indexOf(t)<0)return refuse("Unknown tab.","tab");go(t);return {ok:true,tab:t};}
App.page={readState:readState,labIds:function(){return Object.keys(LAB);},completeLab:completeLab,uncompleteLab:uncompleteLab,setGoal:setGoal,checkSession:checkSession,logSession:logSession,openTab:openTab};
render();
})();
