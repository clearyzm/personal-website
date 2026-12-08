// Canvas compatibility renderer for the SAME Three.js display geometry.
// No browser settings, no simulation, no new actor trajectories.
class CanvasModelRenderer {
 constructor(){this.domElement=document.createElement('canvas');this.context=this.domElement.getContext('2d');this.shadowMap={};this.width=800;this.height=500;this.viewport=[0,0,800,500];this.software=true;this.colors=new WeakMap();}
 setPixelRatio(){} setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w);this.domElement.height=Math.round(h);}
 setScissorTest(){} setScissor(){} setViewport(x,y,w,h){this.viewport=[x,y,w,h];}
 render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const ctx=this.context,[X,Y,W,H]=this.viewport;ctx.save();ctx.beginPath();ctx.rect(X,Y,W,H);ctx.clip();ctx.fillStyle=scene.background?.getStyle()||'#e4e9df';ctx.fillRect(X,Y,W,H);
 const projection=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),faces=[],lines=[],temp=new T.Vector3(),normal=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
 const colorOf=(mat,light)=>{const key=Math.round(light*20);let cache=this.colors.get(mat);if(!cache){cache={};this.colors.set(mat,cache);}if(!cache[key]){const c=mat.color.clone();cache[key]=`rgb(${Math.min(255,Math.round(c.r*255*light))},${Math.min(255,Math.round(c.g*255*light))},${Math.min(255,Math.round(c.b*255*light))})`;}return cache[key];};
 const walk=(obj,shown)=>{shown=shown&&obj.visible;if(!shown)return;if(obj.isMesh||obj.isLine){const g=obj.geometry,attr=g.attributes.position,material=Array.isArray(obj.material)?obj.material[0]:obj.material;if(attr&&material&&material.opacity>.005){const verts=[],worlds=[],matrix=new T.Matrix4().multiplyMatrices(projection,obj.matrixWorld);for(let i=0;i<attr.count;i++){temp.fromBufferAttribute(attr,i).applyMatrix4(obj.matrixWorld);worlds.push(temp.clone());temp.fromBufferAttribute(attr,i).applyMatrix4(matrix);verts.push([X+(temp.x+1)*W/2,Y+(1-temp.y)*H/2,temp.z]);}
 if(obj.isMesh){const ids=g.index?.array,count=ids?ids.length:attr.count;for(let i=0;i<count;i+=3){const ia=ids?ids[i]:i,ib=ids?ids[i+1]:i+1,ic=ids?ids[i+2]:i+2,a=verts[ia],b=verts[ib],c=verts[ic];if(!a||!b||!c||a[2]<-1||b[2]<-1||c[2]<-1||a[2]>1||b[2]>1||c[2]>1)continue;const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(material.side!==T.DoubleSide&&cross>=0)continue;if(Math.abs(cross)<.04)continue;ab.subVectors(worlds[ib],worlds[ia]);ac.subVectors(worlds[ic],worlds[ia]);normal.crossVectors(ab,ac).normalize();const light=obj.material.isMeshBasicMaterial?1:.83+.15*Math.max(-.65,normal.y*.85+normal.z*.3+normal.x*.2);faces.push({a,b,c,z:(a[2]+b[2]+c[2])/3,color:colorOf(material,light),alpha:material.opacity,order:obj.renderOrder});}}
 else{const count=Math.min(attr.count,g.drawRange.count),pts=verts.slice(g.drawRange.start,g.drawRange.start+count);if(pts.length>1)lines.push({pts,color:material.color.getStyle(),alpha:material.opacity,width:material.linewidth||1,background:material.depthTest!==false});}
 }}for(const child of obj.children)walk(child,shown);};walk(scene,true);
 const drawFace=f=>{ctx.globalAlpha=f.alpha;ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(f.a[0],f.a[1]);ctx.lineTo(f.b[0],f.b[1]);ctx.lineTo(f.c[0],f.c[1]);ctx.closePath();ctx.fill();if(f.alpha>.99){ctx.lineWidth=.65;ctx.strokeStyle=f.color;ctx.stroke();}};
 const drawLine=l=>{ctx.globalAlpha=l.alpha;ctx.strokeStyle=l.color;ctx.lineWidth=Math.max(1.1,l.width);ctx.beginPath();let start=true;for(const p of l.pts){if(p[2]<-1||p[2]>1){start=true;continue;}start?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]);start=false;}ctx.stroke();};
 faces.sort((a,b)=>a.order-b.order||b.z-a.z);
 faces.filter(f=>f.order<0).forEach(drawFace);lines.filter(l=>l.background).forEach(drawLine);
 faces.filter(f=>f.order>=0).forEach(drawFace);lines.filter(l=>!l.background).forEach(drawLine);
 ctx.restore();
 }
}
function createDisplayRenderer(){const probe=document.createElement('canvas');let gl=null;try{gl=probe.getContext('webgl2')||probe.getContext('webgl');}catch(e){}if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();return new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}return new CanvasModelRenderer();}
