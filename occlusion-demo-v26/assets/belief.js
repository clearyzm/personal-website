// Observation-only presentation helpers. No world truth or future actor state.
(function(root){
 'use strict';
 function forecast(track,seconds){
  const i=track.future_times.reduce((a,t,j)=>Math.abs(t-seconds)<Math.abs(track.future_times[a]-seconds)?j:a,0);
  const c=track.future_covariance[i],a=c[0][0],b=(c[0][1]+c[1][0])/2,d=c[1][1],gap=Math.hypot(a-d,2*b);
  return {seconds:track.future_times[i],mean:track.future_mean[i],covariance:c,
   rx:2*Math.sqrt(Math.max(0,(a+d+gap)/2)),ry:2*Math.sqrt(Math.max(0,(a+d-gap)/2)),angle:.5*Math.atan2(2*b,a-d)};
 }
 function visiblePoint(robot,yaw,point,map,range,fov){
  const dx=point[0]-robot[0],dy=point[1]-robot[1];
  if(Math.hypot(dx,dy)>range)return false;
  const angle=Math.atan2(Math.sin(Math.atan2(dy,dx)-yaw),Math.cos(Math.atan2(dy,dx)-yaw));
  if(Math.abs(angle)>fov*Math.PI/360)return false;
  for(const r of map){
   let lo=0,hi=1;
   for(let k=0;k<2;k++){
    const delta=point[k]-robot[k];
    if(Math.abs(delta)<1e-10){if(robot[k]<r[k]||robot[k]>r[k+2]){lo=2;break;}}
    else {const a=(r[k]-robot[k])/delta,b=(r[k+2]-robot[k])/delta;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));}
   }
   if(lo<=hi&&hi>=0&&lo<=1)return false;
  }
  return true;
 }
 function publicSnapshot(frame,scene){
  return {time:frame.time,robot:frame.robot,yaw:frame.physics.yaw,map:scene.known_map,
   range:scene.range,fov:scene.fov,tracks:frame.policy.tracks,focus:frame.policy.focus_track,
   path:frame.policy.robot_candidate_selected||[]};
 }
 function recoveryTime(frames,after){
  let waited=false;
  for(let i=0;i<frames.length-2;i++){
   const f=frames[i];if(f.time<=after)continue;
   if(!f.terminal&&f.speed<.05)waited=true;
   if(waited&&frames.slice(i,i+3).every(g=>!g.terminal&&g.policy.target_speed>=.3&&!g.policy.constraint_infeasible))return f.time;
  }
  return null;
 }
 const api={forecast,visiblePoint,publicSnapshot,recoveryTime};
 if(typeof module!=='undefined')module.exports=api;else root.Belief=api;
})(typeof window==='undefined'?{}:window);
