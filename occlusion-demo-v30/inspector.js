'use strict';
(()=>{
const el=id=>document.getElementById(id),tr=(zh,english)=>document.documentElement.lang==='en'?english:zh;
const palette=['#ffc471','#c2aeff','#83beff'],fixed=n=>n.toFixed(3);
const trace=el('paths').getContext('2d');
let frame=30,opt=DECISIONS[frame].pre;
function draw(r){
 const c=trace,X=x=>70+38*x,Y=y=>355-28*y;
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,520,445);
 function line(points,col,size=1,dash=[]){
 c.beginPath();c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);
 for(const [x,y] of points)c.lineTo(X(x),Y(y));c.strokeStyle=col;c.lineWidth=size;c.stroke();c.setLineDash([])}
 function dot(x,y,s,col){c.beginPath();c.arc(X(x),Y(y),s,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function label(x,y,t,hue,align='left',sz=15){c.fillStyle=hue;c.font='500 '+sz+'px system-ui,sans-serif';c.textAlign=align;c.fillText(t,X(x),Y(y))}
 for(let i=0;i<=10;i++)line([[i,-1.7],[i,11.75]],'#214143')
 for(let i=-1;i<=11;i++)line([[0,i],[10,i]],'#214143')
 for(let [x,y,a,b] of RUNS.find(e=>key(e)==='2852_turn_cross').walls){
 c.fillStyle='#4c6765';c.fillRect(X(x),Y(b),38*(a-x),28*(b-y))}
 line([[0,0],[9.2,0]],'#8ca9a1',2,[5,7]);
 const x=r.watch[1],st=x-1.30;
 line([[x,-.72],[x,3.12]],'#de964d',1.8,[4,5]);line([[st,-.59],[st,.59]],'#f1efda',2.4);
 label(x+.34,-1.27,tr('预计横穿点','Crossing'),'#ffd099');
 label(st-.11,-1.26,tr('停车线','Stop line'),'#e8f3e9','right');
 const names=[tr('继续走','Continue'),tr('停步','Stop'),tr('折返','Return')];
 const lx=r.last[1],ly=r.last[2];dot(lx,ly,8,'#274d62');dot(lx,ly,5,'#66bcff');
 label(lx-1.02,ly+.03,tr('末次观测','Last seen')+'  '+r.last[0].toFixed(2)+' s','#b3dfff','right');
 el('modekeys').innerHTML='';
 r.modes.forEach(([n,path],j)=>{
 let [x0,y0]=path[0],end=path.at(-1),clr=palette[j];
 line([[lx,ly],path[0]],clr+'94',1.5,[3,5]);
 line(path,clr,3.4);dot(x0,y0,4.3,clr);dot(...end,5,clr);dot(...end,2.5,'#102e31');
 const ty=j===0?Math.max(2.05,y0+.35):j===1?5.35:Math.min(11.55,end[1]);
 line([end,[6.21,ty],[6.52,ty]],clr+'90',1);
 label(6.68,ty-.14,names[j],clr,'left',16);
 el('modekeys').innerHTML+='<span style="--c:'+clr+'">'+names[j]+'　'+n+'</span>';
 });
 const proj=r.xpaths[opt];
 line([[r.x,0],...proj.map(x=>[x,0])],'#5cf0c5',5);
 for(const k of [4,9,14,19])dot(proj[k],0,3.6,'#ecfff7');
 dot(r.x,0,15,'#5af4d632');dot(r.x,0,10,'#61e5c0');dot(r.x,0,5,'#0b4b48');
 label(5,-2.65,tr('青线　候选运动轨迹','Teal · Robot projection')+'    '+fixed(r.v[opt])+' m/s','#89f4d2','center',16)
}
function paint(){
 const r=DECISIONS[frame],i=opt,j=r.chosen,v=r.v[i],gap=r.watch[4],d=r.dist[i],risk=r.risk[i],safe=risk<=r.threshold,ok=r.allowed[i],green='#08745e',red='#b44426';
 el('moment').value=frame;el('stamp').textContent=r.t.toFixed(2)+' s';
 document.querySelectorAll('[data-f]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.f===frame));
 for(const [k,b] of Array.from(el('speeds').children).entries()){
  let who=k===j?tr('实际指令','Selected'):k===r.pre?tr('约束前','Initial'):'m/s';
  b.innerHTML=fixed(r.v[k])+'<span>'+who+'</span>';b.setAttribute('aria-pressed',i===k);b.classList.toggle('fail',!r.allowed[k]||r.risk[k]>r.threshold)
 }
 let status=!safe?tr('风险超限','Risk too high'):!ok?tr('停车距离不足','Insufficient room'):i===j?tr('实际采用','Selected'):tr('通过两项检查','Both checks passed');
 el('verdict').innerHTML='<strong>'+fixed(v)+' m/s　<em style="color:'+(!safe||!ok?red:green)+'">'+status+'</em></strong><span>'+tr('实测车速 ','Measured speed ')+fixed(r.speed)+' m/s</span>';
 function gauge(label,n,cut,scale,suffix,foot,pass){
  return '<div class="meterrow"><span>'+label+'</span><b>'+fixed(n)+suffix+'</b></div><div class="scale31"><div style="width:'+100*n/scale+'%;background:'+(pass?green:red)+'"></div><i style="left:'+100*cut/scale+'%"></i></div><div class="gaugeLabels"><span>'+foot+'</span><span>'+tr('界线 ','Limit ')+fixed(cut)+suffix+'</span></div>'
 }
 el('meters').innerHTML=gauge(tr('模型风险分数','Model risk score'),risk,r.threshold,.15,'',tr('未校准，不等于碰撞概率','Uncalibrated score'),safe)+gauge(tr('预计停车距离','Stopping distance'),d,gap,Math.max(.78,gap*1.08),' m',(gap>=d?tr('剩余 ','Spare '):tr('超出 ','Over by '))+fixed(Math.abs(gap-d))+' m',ok);
 const why=frame===30?tr('原指令通过了风险检查，但预计会越过停车线 0.071 米。制动约束把指令降到 0.600 m/s，预计还剩 0.119 米。','The initial speed passed the risk check but overshot the stop line by 0.071 m in the estimate. The chosen speed leaves 0.119 m.'):frame===28?tr('此时 0.850 m/s 的风险分数已超过阈值，规划器主动减速。附加制动约束尚未改变指令。','At 0.850 m/s the risk score exceeds the threshold. The planner slows before the braking filter intervenes.'):tr('此帧制动约束没有改变规划器的指令。点选另一档速度，比较风险和停车余量如何变化。','No override in this frame. Select a speed to compare risk and stopping margin.');
 el('reason').textContent=why;draw(r)
}
function move(k){frame=k;opt=DECISIONS[k].pre;paint()}
for(let i=0;i<7;i++){const b=document.createElement('button');b.onclick=()=>{opt=i;paint()};el('speeds').append(b)}
el('restore').onclick=()=>{opt=DECISIONS[frame].chosen;paint()};
el('moment').oninput=e=>move(+e.target.value);
document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>move(+b.dataset.f));
el('lang').addEventListener('click',paint);
el('jumpBack').onclick=()=>{vid.pause();vid.currentTime=Math.ceil(DECISIONS[frame].t*30)/30+.002;sync()};
el('labLink').onclick=()=>{vid.pause();move(30)};
paint();
})();
document.querySelectorAll('[data-trial]').forEach(a=>a.addEventListener('click',()=>{
 const b=a.dataset.trial;openCase('2951_'+b,0);
 seek(b==='return_cross'?group.find(r=>r.result.method==='Full').result.elapsed_s:b==='withdraw'?limit:3.9)
}));
