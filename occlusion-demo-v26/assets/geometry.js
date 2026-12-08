// Display-only geometry retained from v10. No simulation or planning.
function mat(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.72,...opts});}
const modePalette=['#b4832d','#267b59','#8b4db6','#287fa4','#c26455'];let beliefCloud=null;
const materials={ivory:mat('#f4f2e8'),oak:mat('#cfb38b'),teal:mat('#407f73'),dark:mat('#293e3d'),brass:mat('#ba9867',{metalness:.4}),green:mat('#6d9472'),skin:mat('#d3aa89'),blue:mat('#688e94'),pants:mat('#4d5b5a'),floor:mat('#e7e7dc'),white:mat('#ffffff')};
function mesh(parent,geo,m,x,y,z){let a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a;}
function box(g,x,y,z,w,h,d,m){return mesh(g,new T.BoxGeometry(w,h,d,Math.max(1,Math.ceil(w/.55)),Math.max(1,Math.ceil(h/.55)),Math.max(1,Math.ceil(d/.55))),m,x,y,z);}
function cyl(g,x,y,z,r,h,m,r2=r){return mesh(g,new T.CylinderGeometry(r2,r,h,24),m,x,y,z);}
function ball(g,x,y,z,r,m,s=[1,1,1]){let a=mesh(g,new T.SphereGeometry(r,16,12),m,x,y,z);a.scale.set(...s);return a;}
function plant(x,z){let g=new T.Group();world.add(g);cyl(g,x,.22,z,.20,.44,materials.ivory,.27);for(let i=0;i<7;i++){let a=i*2.4;let leaf=ball(g,x+Math.cos(a)*.15,.65+i*.055,z+Math.sin(a)*.17,.17,materials.green,[.65,1.8,.4]);leaf.rotation.z=Math.cos(a)*.7;} }
function line(points,color,opacity=1){let a=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));a.frustumCulled=false;return a;}
// v26: all added geometry is decorative, not sensor or collision geometry.
Object.assign(materials,{ivory:mat('#f4f1e8',{roughness:.46}),oak:mat('#b88d59',{roughness:.63}),teal:mat('#246759'),dark:mat('#202e2c',{roughness:.46}),brass:mat('#ab8a50',{metalness:.55,roughness:.32}),blue:mat('#397b82'),pants:mat('#364b48'),floor:mat('#dedfd4')});
function roundedPlate(g,x,y,z,w,d,h,r,m){const s=new T.Shape(),a=-w/2,b=-d/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+d-r);s.quadraticCurveTo(a+w,b+d,a+w-r,b+d);s.lineTo(a+r,b+d);s.quadraticCurveTo(a,b+d,a,b+d-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);const o=mesh(g,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:5}),m,x,y+h/2,z);o.rotation.x=Math.PI/2;return o;}
function contactShadow(g,rx,rz,opacity=.10){for(let i=0;i<3;i++){const o=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:'#203b32',transparent:true,opacity:opacity/(i+1),depthWrite:false,side:T.DoubleSide}));o.rotation.x=-Math.PI/2;o.scale.set(rx*(1+i*.2),rz*(1+i*.2),1);o.position.y=.012+i*.001;g.add(o);}}
function makeRobot(){const g=new T.Group();world.add(g);contactShadow(g,.34,.29,.13);roundedPlate(g,0,.17,0,.51,.44,.16,.09,materials.dark);roundedPlate(g,0,.26,0,.49,.43,.04,.08,materials.ivory);
 for(const z of [-.221,.221]){const w=cyl(g,0,.11,z,.105,.045,materials.dark);w.rotation.x=Math.PI/2;const hub=cyl(g,0,.11,z+Math.sign(z)*.024,.054,.006,materials.brass);hub.rotation.x=Math.PI/2;for(let k=0;k<5;k++){const a=k*Math.PI*2/5;ball(g,.034*Math.cos(a),.11+.034*Math.sin(a),z+Math.sign(z)*.029,.009,materials.ivory);}}
 for(const x of [-.18,.18])ball(g,x,.055,0,.052,materials.dark);
 for(const z of [-.17,.17]){cyl(g,-.18,.66,z,.022,.74,materials.brass);box(g,-.18,.66,z,.047,.62,.043,materials.teal);}
 for(const y of [.38,.66,.94]){roundedPlate(g,0,y,0,.48,.43,.045,.045,materials.ivory);roundedPlate(g,0,y+.027,0,.41,.36,.012,.035,materials.dark);for(const z of [-.19,.19])box(g,0,y+.048,z,.40,.03,.018,materials.ivory);}
 roundedPlate(g,0,1.09,0,.46,.40,.13,.07,materials.ivory);box(g,.237,1.10,0,.012,.079,.29,materials.dark);for(const z of [-.075,.075])ball(g,.246,1.1,z,.019,mat('#74ddbc',{emissive:'#4ea985',emissiveIntensity:.25}),[.3,.65,1]);cyl(g,-.03,1.185,0,.063,.047,materials.dark);cyl(g,-.03,1.209,0,.055,.004,materials.teal);
 cyl(g,.02,.992,0,.125,.012,materials.white);cyl(g,.02,1.006,0,.096,.012,materials.ivory);cyl(g,.03,.72,0,.055,.09,materials.teal);return g;}
function makePerson(){const g=new T.Group();world.add(g);contactShadow(g,.23,.19,.075);const torso=cyl(g,0,1.16,0,.19,.45,materials.blue,.16);torso.scale.z=.64;ball(g,0,1.365,0,.155,materials.blue,[1.12,.42,.76]);cyl(g,0,1.435,0,.057,.10,materials.skin);ball(g,0,1.60,0,.145,materials.skin,[.88,1.08,.94]);ball(g,0,1.69,-.025,.142,materials.dark,[.96,.58,.94]);ball(g,0,1.625,.12,.036,materials.skin,[.7,1,.9]);const limbs=[];
 for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.095,.89,0);g.add(leg);cyl(leg,0,-.39,0,.066,.74,materials.pants,.076);roundedPlate(leg,0,-.845,.035,.145,.25,.08,.035,materials.dark);leg.userData.phase=side;limbs.push(leg);const arm=new T.Group();arm.position.set(side*.205,1.32,0);g.add(arm);cyl(arm,side*.018,-.18,0,.052,.35,materials.blue,.066);cyl(arm,side*.024,-.37,.015,.042,.16,materials.skin);ball(arm,side*.024,-.465,.02,.051,materials.skin,[.8,1.1,.7]);arm.userData.phase=-side;limbs.push(arm);}
 g.userData.limbs=limbs;return g;}
function table(x,z){const g=new T.Group();g.position.set(x,0,z);world.add(g);contactShadow(g,.70,.70,.07);cyl(g,0,.76,0,.61,.07,materials.oak);cyl(g,0,.716,0,.55,.025,materials.dark);cyl(g,0,.36,0,.055,.69,materials.brass);cyl(g,0,.035,0,.28,.045,materials.dark);
 for(const dz of [-1,1]){const c=new T.Group();c.position.z=dz*.83;g.add(c);roundedPlate(c,0,.44,0,.42,.42,.075,.055,materials.teal);box(c,0,.71,dz*.19,.42,.42,.065,materials.teal);for(const xx of [-.16,.16])for(const zz of [-.16,.16])cyl(c,xx,.21,zz,.017,.42,materials.brass);}
 for(const xx of [-.23,.23]){cyl(g,xx,.806,0,.135,.013,materials.white);cyl(g,xx,.814,0,.098,.004,materials.ivory);cyl(g,xx,.855,-.25,.039,.10,materials.teal);box(g,xx+.17,.805,.02,.012,.008,.19,materials.brass);}
 cyl(g,0,.88,0,.045,.16,materials.ivory);for(let i=0;i<3;i++)ball(g,Math.sin(i*2)*.04,.99+i*.015,Math.cos(i*2)*.04,.045,materials.green,[.6,1.5,.6]);}
function addRestaurantDetails(){
 for(const x of [1.25,2.5,3.75]){box(world,x,1.265,-6.55,.35,.025,.24,materials.dark);cyl(world,x,1.32,-6.55,.065,.10,materials.ivory);}
 box(world,4.0,1.45,-6.5,.32,.45,.34,materials.dark);box(world,4.17,1.46,-6.5,.015,.22,.22,materials.brass);
 box(world,1.8,1.85,-7.24,1.1,.54,.025,materials.teal);box(world,1.8,1.85,-7.215,.91,.34,.008,materials.oak);
 for(const x of [1.35,3.65]){cyl(world,x,2.52,-6.2,.012,.56,materials.dark);cyl(world,x,2.22,-6.2,.19,.11,materials.brass,.055);cyl(world,x,2.16,-6.2,.14,.015,materials.ivory);}
}
