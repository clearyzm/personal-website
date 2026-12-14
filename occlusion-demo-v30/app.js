'use strict';
const $=id=>document.getElementById(id),vid=$('video'),key=r=>r.result.seed+'_'+r.result.behavior,keys=[...new Set(RUNS.map(key))].sort(),fmt=x=>x.toFixed(2);
let en=new URLSearchParams(location.search).get('lang')==='en',current='2852_turn_cross',t=4.5,limit=0,group=[],playing=false,last=0,tab='view';
const L=(zh,english)=>en?english:zh;
const labels={continue:['继续穿行','Cross'],reverse:['折返离开','Turn away'],stop:['停步再走','Pause'],turn_cross:['折返横穿','Return and cross'],pause_dash:['停步快走','Dash'],return_cross:['折返横穿','Return and cross'],hesitate:['二次停顿','Hesitate'],withdraw:['转身离开','Withdraw']};
const names={Full:['原方案','Original'],Brake:['制动约束','Braking'],Look:['制动＋侧看','Braking + look']},methods=['Full','Brake','Look'];
const chapters=[[1.20,'失去观测','保留最近的横穿方向','Lost from view','Remember the approach'],[3.90,'隔断后折返','真实方向已改变，机器人还没看到','Turn behind the screen','The turn is still hidden'],[4.50,'制动约束介入','0.765 → 0.60 m/s','Braking override','0.765 → 0.60 m/s'],[7.35,'再次检出','此时机器人已停下','Detected again','The robot has already stopped'],[8.85,'恢复通行','行人已到通道另一侧','Resume travel','The walker reaches the other side']];
vid.controls=false;$('vtools').hidden=false;
function sync(){
 $('time').textContent=fmt(vid.currentTime)+' / 22.67';$('seek').value=vid.currentTime;
 $('pause').textContent=vid.paused?'▶':'Ⅱ';$('watch').hidden=!(vid.ended||vid.paused&&vid.currentTime===0);
 let k=chapters.findLastIndex(q=>vid.currentTime>=q[0]-.001);
 Array.from($('chapters').children).forEach((b,i)=>b.classList.toggle('on',i===k))
}
function play(){if(vid.paused)vid.play().catch(()=>vid.controls=true);else vid.pause()}
vid.onplay=()=>{stop();sync()};for(const name of ['timeupdate','seeked','ended','pause'])vid.addEventListener(name,sync);
$('watch').onclick=$('pause').onclick=vid.onclick=play;
$('seek').oninput=e=>{vid.currentTime=+e.target.value;sync()};$('rate').onchange=e=>vid.playbackRate=+e.target.value;
$('expand').onclick=async()=>{try{vid.controls=true;if(vid.requestFullscreen)await vid.requestFullscreen();else vid.webkitEnterFullscreen()}catch{vid.controls=true}};
document.onfullscreenchange=()=>vid.controls=!!document.fullscreenElement;vid.onwebkitendfullscreen=()=>vid.controls=false;
function trace(r,i){
 let m=r.result,fs=r.steps,tm=Math.min(t,m.elapsed_s),idx=Math.max(0,fs.findLastIndex(f=>f[0]<=tm+.000001)),f=fs[idx],next=fs[Math.min(fs.length-1,idx+1)],end=t>=m.elapsed_s-.00001;
 const pos=k=>f[k]+(next[k]-f[k])*(tm-f[0])/(next[0]-f[0]||1);
 const c=$('map'+i).getContext('2d'),X=x=>22+40*x,Y=y=>248-35*y;
 c.setTransform(2,0,0,2,0,0);c.fillStyle='#f6f6ee';c.fillRect(0,0,440,444);
 c.fillStyle='#e3e7de';for(let x=0;x<11;x++)c.fillRect(X(x),0,1,362);for(let y=-3;y<=7;y++)c.fillRect(0,Y(y),440,1);
 c.fillStyle='#9fae9d';for(const [x,y,u,v] of r.walls)c.fillRect(X(x),Y(v),40*(u-x),35*(v-y));
 function dot(x,y,col,rad){c.beginPath();c.ellipse(X(x),Y(y),rad*40,rad*35,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
 c.fillStyle='#92bbaa';for(let x=.55;x<9.2;x+=.32)c.fillRect(X(x),Y(0)-1,8,2);
 dot(9.2,0,'#93baaf',.34);dot(9.2,0,'#fff',.22);
 function path(k,color){
 c.beginPath();c.strokeStyle=color;c.lineWidth=3;for(let j=0;j<=idx;j++)c.lineTo(X(fs[j][k]),Y(fs[j][k+1]));c.lineTo(X(pos(k)),Y(pos(k+1)));c.stroke()
 }
 // Ground-plane estimates of the first track, in the same coordinates as the trajectory.
 // No lookup by ground-truth pedestrian ID. Preserve the last estimate across re-identification.
 const hist=RADAR[key(r)+'_'+m.method],q=hist[idx];
 c.save();c.beginPath();c.rect(0,32,440,330);c.clip();
 if($('uncert').checked&&q){
  let [lx,ly,mx,my,xx,xy,yy,age]=q;
  const a=1600*xx,b=-1400*xy,d=1225*yy,l=Math.hypot(a-d,2*b),theta=.5*Math.atan2(2*b,a-d);
  const rx=Math.sqrt(Math.max(0,(a+d+l)*.5)),ry=Math.sqrt(Math.max(0,(a+d-l)*.5));
  for(let p of [2,1]){
   c.beginPath();c.ellipse(X(mx),Y(my),p*rx,p*ry,theta,0,2*Math.PI);
   c.fillStyle=p===1?'#e8a43821':'#eba23612';c.fill();c.strokeStyle=p===1?'#ce842687':'#bc710fd0';c.lineWidth=1.7;c.stroke()
  }
  c.strokeStyle='#b87718';c.lineWidth=1.3;c.setLineDash([3,4]);c.beginPath();c.moveTo(X(lx),Y(ly));c.lineTo(X(mx),Y(my));c.stroke();c.setLineDash([]);
  dot(mx,my,'#bd7719',.12);dot(mx,my,'#fffdf0',.065)
 }
 if($('halo').checked){
  for(const off of [0,.5]){
   const f=(tm/1.75+off)%1,rad=.46+1.05*f;
   c.globalAlpha=(1-f)*Math.min(1,f/.18);
   c.beginPath();c.ellipse(X(pos(1)),Y(pos(2)),rad*40,rad*35,0,0,Math.PI*2);
   c.fillStyle='#00ab9019';c.fill();c.lineWidth=1.8;c.strokeStyle='#00806e';c.stroke()
  }
  c.globalAlpha=1;c.strokeStyle='#00806e';c.lineWidth=1.6;
  c.beginPath();c.ellipse(X(pos(1)),Y(pos(2)),.43*40,.43*35,0,0,Math.PI*2);c.stroke()
 }
 c.restore();
 path(9,'#db7146');path(1,'#007763');
 if(f[8]>0){c.strokeStyle='#b87718';c.lineWidth=1.8;c.setLineDash([4,5]);c.beginPath();c.moveTo(X(f[8]),Y(-1));c.lineTo(X(f[8]),Y(3));c.stroke();c.setLineDash([])}
 for(let j=11;j<25;j+=2)dot(pos(j),pos(j+1),'#a6b5ae',.23);
 dot(pos(9),pos(10),'#cc5122',.25);dot(pos(1),pos(2),'#006655',.34);
 if($('uncert').checked&&q){
   dot(q[0],q[1],'#ffffff',.126);dot(q[0],q[1],'#167cba',.089);
   c.fillStyle='#75430a';c.font='600 13px sans-serif';c.textAlign='right';
   c.fillText('T1  ·  '+L('距上次观测 ','last seen ')+fmt(q[7])+' s'+L('',' ago'),426,24);c.textAlign='left'
 }
 c.fillStyle='#fff';c.fillRect(X(pos(1))-5,Y(pos(2))-3,10,6);
 if(end&&m.collision){c.beginPath();c.arc(X(pos(1)),Y(pos(2)),25,0,2*Math.PI);c.strokeStyle='#b8431c';c.lineWidth=3;c.stroke()}
 c.font='600 14px sans-serif';c.fillStyle='#304f44';c.fillText(end?L('回合结束','Episode ended'):f[7]?L('侧向观察','Side view'):f[6]?L('目标检出 · 评估匹配','Target matched'):L('目标未检出 · 评估匹配','No target match'),15,24);
 c.fillStyle='#fffefa';c.fillRect(0,362,440,82);
 c.font='13px sans-serif';c.fillStyle='#5b7468';c.fillText('0.85',7,386);c.fillText('0',16,432);c.fillStyle='#d9e3de';c.fillRect(42,430,382,1);
 const timeX=j=>42+382*j/limit;
 c.beginPath();c.lineWidth=2.2;c.strokeStyle='#047462';for(const s of fs)c.lineTo(timeX(s[0]),430-62*s[3]);c.stroke();
 c.fillStyle='#975218';c.fillRect(timeX(t),372,1.6,62);
 let state=$('state'+i);state.className=end&&!m.success?'bad':'';
 state.textContent=end?(m.collision?L('碰撞','Overlap'):m.timeout?L('超时','Timeout'):L('到达','Arrived'))+' · '+m.elapsed_s+' s':L('实测 ','Speed ')+fmt(pos(3))+' m/s';
 $('read'+i).textContent=end?L('总等待 ','Wait ')+m.waiting_s.toFixed(3)+' s':L('指令 ','Cmd ')+(f[4]!==f[5]?f[5].toFixed(3)+' → ':'')+f[4].toFixed(3)+' m/s';
 $('gap'+i).textContent=L('全程人机最小间距 ','Min. gap ')+m.min_human_m.toFixed(3)+' m'
}
function paint(){$('clock').textContent=t.toFixed(3)+' s';$('slider').value=t;group.forEach(trace)}
function stop(){playing=false;$('play').textContent=L('▶ 播放','▶ Play')}
function seek(a){stop();t=Math.max(0,Math.min(a,limit));paint()}
function setup(){
 group=RUNS.filter(r=>key(r)===current).sort((a,b)=>methods.indexOf(a.result.method)-methods.indexOf(b.result.method));
 limit=Math.max(...group.map(r=>r.result.elapsed_s));$('slider').max=limit;
 $('cards').innerHTML=group.map((r,i)=>'<article class="card"><h3>'+L(...names[r.result.method])+'<span id="state'+i+'"></span></h3><canvas aria-label="运动轨迹与速度" id="map'+i+'" width="880" height="888"></canvas><div class="read"><strong id="read'+i+'"></strong><span id="gap'+i+'"></span></div></article>').join('');seek(t)
}
function openCase(k,a){vid.pause();current=k;$('cases').value=current;t=a;setup()}
$('turn').onclick=()=>openCase('2852_turn_cross',3.90);
$('halo').onchange=$('uncert').onchange=paint;
$('cases').onchange=e=>openCase(e.target.value,0);
$('fresh').onclick=()=>openCase('2951_return_cross',8.676);$('cross').onclick=()=>openCase('2852_turn_cross',4.50);$('meet').onclick=()=>openCase('2852_turn_cross',8.148);
$('reverse').onclick=()=>openCase('2811_reverse',11.10);$('end').onclick=()=>seek(limit);
$('slider').oninput=e=>seek(+e.target.value);$('next').onclick=()=>seek(Math.min(...group.map(r=>r.steps.find(z=>z[0]>t+.00001)?.[0]??limit)));
let raf;
function step(z){if(!playing)return;t=Math.min(limit,t+Math.max(0,z-last)/1000);last=z;paint();if(t>=limit)stop();else raf=requestAnimationFrame(step)}
$('play').onclick=()=>{if(playing)return stop();vid.pause();cancelAnimationFrame(raf);if(t>=limit)t=0;playing=true;last=performance.now();$('play').textContent=L('Ⅱ 暂停','Ⅱ Pause');raf=requestAnimationFrame(step)};
function stats(){
 const trials={view:['侧看 · 新场景','Side view · fresh'],braking:['制动 · 新场景','Braking · fresh'],legacy:['既有案例复测','Earlier cases']};
 $('tests').replaceChildren(...Object.keys(trials).map(s=>{let btn=document.createElement('button');btn.textContent=L(...trials[s]);btn.className=s===tab?'green':'';btn.onclick=()=>{tab=s;stats()};return btn}));
 $('design').textContent=tab==='view'?L('4 个新种子 × 3 种行为。原方案与「制动＋侧看」按预设计划比较，事后补跑同场景制动组。各组每周期只取一帧。','Four new seeds × three behaviors. One image per cycle. Brake was added as a post-hoc matched comparison.'):tab==='braking'?L('6 个新种子 × 3 种行为。固定相机，比较原方案与增加制动约束后的表现。','Six seeds × three behaviors. Both methods use the same forward camera.'):L('八人餐厅与狭窄通道各 6 组。包含开发案例，只作回归检查。','Six crowd and six corner tests. Includes development cases. For regression checks only.');
 const h=L(['方法','到达','碰撞','近失','超时','平均等待 s','平均结束 s','人机最小间距 m'],['Method','Arrived','Collision','Near miss','Timeout','Mean wait s','Mean end s','Min. gap m']);
 $('thead').innerHTML='<tr>'+h.map(c=>'<th>'+c+'</th>').join('')+'</tr>';
 const pairs=(tab==='view'?methods:methods.slice(0,2)).map(a=>RUNS.map(r=>r.result).filter(r=>r.suite===tab&&r.method===a));
 $('tbody').innerHTML=pairs.map((rr,i)=>{
 let n=rr.length,sum=k=>rr.reduce((s,r)=>s+Number(r[k]),0);
 if(!n)return '';
 return '<tr>'+[L(...names[rr[0].method]),sum('success')+'/'+n,sum('collision'),sum('near_miss'),sum('timeout'),(sum('waiting_s')/n).toFixed(3),(sum('elapsed_s')/n).toFixed(3),Math.min(...rr.map(c=>c.min_human_m)).toFixed(3)].map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 }).join('');
 $('result').textContent=L('点击任意一行查看轨迹。结果顺序与上表一致。','Select any case to replay. Outcomes follow the method order above.');
 let by=[...new Set(pairs[0].map(m=>m.behavior))];
 $('matrix').replaceChildren(...by.map(b=>{
 const div=document.createElement('div');div.innerHTML='<strong>'+L(...labels[b])+'</strong>';
 for(let m of pairs[0].filter(m=>m.behavior===b)){
 const el=document.createElement('button'),k=m.seed+'_'+b;
 el.innerHTML='<b>'+m.seed+'</b>'+pairs.map(rr=>{let z=rr.find(r=>r.seed===m.seed&&r.behavior===b);return !z?'':('<span class="'+(z.success?'':'neg')+'">'+(z.success?L('到达','Arrive'):z.collision?L('碰撞','Overlap'):L('超时','Timeout'))+'</span>')}).join('')+' ↗';
 el.onclick=()=>{openCase(k,m.collision?m.elapsed_s:Math.min(8,m.elapsed_s));$('replay').scrollIntoView()};div.append(el)
 }return div
 }))

}
function language(){
 document.documentElement.lang=en?'en':'zh-CN';
 document.querySelectorAll('[data-en]').forEach(e=>{if(!e.dataset.zh)e.dataset.zh=e.textContent;e.textContent=L(e.dataset.zh,e.dataset.en)});
 $('lang').textContent=en?'中文':'EN';
 $('chapters').replaceChildren(...chapters.map(([q,a,b,c,d])=>{let z=document.createElement('button');z.className='chapter';z.innerHTML='<b>'+fmt(q)+' s</b>'+L(a,c)+'<span>'+L(b,d)+'</span>';z.onclick=()=>{stop();vid.pause();vid.currentTime=Math.ceil(q*30)/30+.002;sync()};return z}));
 $('cases').replaceChildren(...keys.map(id=>{let r=RUNS.find(v=>key(v)===id).result;return new Option(r.seed+' · '+L(...labels[r.behavior]),id)}));$('cases').value=current;
 $('shots').innerHTML=IMAGES.map(([tm,v,img,tests],i)=>'<div><img src="'+img+'" alt="RGB '+tm+' s"><b>'+fmt(tm)+' s</b><span>'+(v?L('侧看 · 畅通 ','Clear ')+tests[0][2]+'/3':L('前向观测','Front view'))+'</span></div>').join('');
 setup();stats();sync()
}
$('lang').onclick=()=>{en=!en;language()};language()
