import * as THREE from 'three';
import {bead, material, shared} from './finish';
import {makeLabel} from './Identity';

export const rng=(seed:number)=>()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
};

const profile=[
  [.79,-2.596],[.827,-2.585],[.865,-2.555],[.938,-2.477],
  [.968,-2.435],[.986,-2.391],[.997,-2.343],[1,-2.3],
  [1,2.134],[.998,2.178],[.993,2.206],[.98,2.24],[.965,2.265],
  [.937,2.301],[.882,2.365],[.852,2.405],[.839,2.437],[.835,2.489],[.833,2.532],
];

export function buildCan(){
  const root=new THREE.Group();
  const label=new THREE.CanvasTexture(makeLabel());
  label.flipY=false;
  label.anisotropy=8;
  shared.uPrint.value=label;
  const metal=material(1), paint=material(0),aluminum=material(2),stamped=material(3),groove=material(4);
  const part=(geo:THREE.BufferGeometry,mat:THREE.Material,parent=root)=>{
    const obj=new THREE.Mesh(geo,mat);
    parent.add(obj);
    return obj;
  };
  const lathe=(outline:number[][],mat:THREE.Material)=>{
    const g=new THREE.LatheGeometry(outline.map(([r,h])=>new THREE.Vector2(r,h)),320);
    return part(g,mat);
  };
  const seam=(r:number,t:number,y:number,mat=metal)=>{
    const obj=part(new THREE.TorusGeometry(r,t,20,256),mat);
    obj.rotation.x=Math.PI/2;obj.position.y=y;
  };
  const disc=(radius:number,thick:number,y:number,mat:THREE.Material)=>{
    const obj=part(new THREE.CylinderGeometry(radius,radius,thick,220),mat);
    obj.position.y=y;return obj;
  };
  lathe(profile,paint);
  lathe([[.67,-2.57],[.673,-2.605],[.686,-2.628],[.71,-2.645],[.765,-2.645],[.797,-2.637],[.814,-2.612],[.835,-2.575],[.871,-2.55]],metal);
  seam(.752,.019,-2.635);
  lathe([[.684,-2.615],[.652,-2.566],[.52,-2.531],[.36,-2.5],[0,-2.48]].reverse(),stamped);
  disc(.68,.025,-2.57,groove);
  lathe([[.822,2.481],[.848,2.519],[.873,2.542],[.878,2.573],[.874,2.605],
    [.86,2.625],[.836,2.636],[.809,2.637],[.79,2.629],[.777,2.608],
    [.77,2.573],[.752,2.49],[.732,2.456],[.719,2.451],[.714,2.471]],metal);
  seam(.844,.016,2.531,groove);
  seam(.856,.013,2.542);
  seam(.868,.009,2.566);
  seam(.804,.012,2.628);
  disc(.748,.036,2.446,groove);
  disc(.704,.029,2.479,aluminum);
  seam(.701,.017,2.48);
  seam(.681,.005,2.494,groove);
  seam(.676,.004,2.496,stamped);
  seam(.642,.002,2.494,metal);

  // Alur sobekan pada tutup, penahan dan tuas bercelah dengan bibir gulung.
  const top=new THREE.Group();
  top.position.y=2.494;
  top.rotation.x=-Math.PI/2;
  root.add(top);
  const score=new THREE.Shape();
  score.moveTo(0,-.048);
  score.bezierCurveTo(-.34,-.042,-.47,-.28,-.3,-.466);
  score.bezierCurveTo(-.13,-.657,.13,-.657,.3,-.466);
  score.bezierCurveTo(.47,-.28,.34,-.042,0,-.048);
  function outline(shape:THREE.Path,z:number,width:number,mat:THREE.Material,scale=1){
    const pts=shape.getPoints(28).map(v=>new THREE.Vector3(v.x*scale,v.y*scale,z));
    const curve=new THREE.CatmullRomCurve3(pts.slice(0,-1),true);
    return part(new THREE.TubeGeometry(curve,176,width,8,true),mat,top);
  }
  outline(score,.001,.008,groove);
  outline(score,.004,.004,metal,.97);
  const tongue=part(new THREE.ShapeGeometry(score,60),material(2.3),top);
  tongue.scale.set(.932,.932,1);tongue.position.z=.003;
  outline(score,.004,.004,groove,.926);
  for(const side of [-1,1]){
    const wing=new THREE.Path();
    wing.moveTo(side*.356,.048);
    wing.bezierCurveTo(side*.352,.195,side*.249,.407,side*.252,.438);
    wing.quadraticCurveTo(side*.52,.34,side*.515,.073);
    wing.quadraticCurveTo(side*.51,-.015,side*.356,.048);
    outline(wing,.003,.013,stamped);
  }
  const tab=new THREE.Shape();
  tab.moveTo(-.106,-.179);tab.lineTo(.106,-.179);
  tab.quadraticCurveTo(.159,-.169,.18,-.095);
  tab.lineTo(.204,.277);
  tab.bezierCurveTo(.223,.493,.141,.541,0,.541);
  tab.bezierCurveTo(-.141,.541,-.223,.493,-.204,.277);
  tab.lineTo(-.18,-.095);
  tab.quadraticCurveTo(-.159,-.169,-.106,-.179);
  const hole=new THREE.Path();
  hole.moveTo(-.129,.268);
  hole.bezierCurveTo(-.126,.17,.126,.17,.129,.268);
  hole.bezierCurveTo(.166,.49,-.166,.49,-.129,.268);
  tab.holes.push(hole);
  const opening=new THREE.Path();
  opening.absellipse(0,.045,.097,.087,0,2*Math.PI,true,0);
  tab.holes.push(opening);
  const pull=part(new THREE.ExtrudeGeometry(tab,{bevelThickness:.016,bevelSize:.015,bevelSegments:6,depth:.015,curveSegments:44}),stamped,top);
  pull.position.z=.033;
  outline(tab,.052,.01,metal,.984);
  outline(hole,.05,.011,metal,1.015);
  const inset=new THREE.Path();
  inset.moveTo(-.119,-.092);inset.lineTo(-.126,.099);
  inset.quadraticCurveTo(0,.219,.126,.099);
  inset.lineTo(.119,-.092);inset.quadraticCurveTo(0,-.128,-.119,-.092);
  outline(inset,.049,.006,groove);
  outline(inset,.05,.006,metal,.91);
  const pin=disc(.073,.052,2.531,stamped);pin.position.z=-.042;
  const rivet=part(new THREE.SphereGeometry(.075,56,28),metal,top);
  rivet.scale.z=.26;rivet.position.set(0,.042,.061);

  // Distribusi tetap untuk butiran kondensasi. Ukuran bervariasi dan tidak saling tumpang tindih.
  const random=rng(77543), beads:{a:number;y:number;r:number}[]=[];
  const matrix=new THREE.Object3D();
  for(let i=0;i<2900;i++){
    const a=(random()-.5)*6.28,y=-2.33+random()*4.765;
    const r=(.004+.035*random()**4)*(i<95?1.62:i>1250?.46:.95);
    if(Math.abs(a)<1.1 && ((y>.1&&y<1.04)||Math.abs(y+1.56)<.19) && (r>.011||random()<.65))continue;
    if(beads.some(b=>Math.abs(b.y-y)<b.r+r && (a-b.a)**2+(y-b.y)**2<((b.r+r)*1.11)**2))continue;
    beads.push({a,y,r});
  }
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),bead(),beads.length);
  beads.forEach(({a,y,r},i)=>{
    const index=profile.findIndex(b=>b[1]>y);
    const [x0,y0]=profile[index-1], [x1,y1]=profile[index];
    const radius=x0+(y-y0)*(x1-x0)/(y1-y0)-r*.20;
    matrix.position.set(radius*Math.sin(a),y,radius*Math.cos(a));
    matrix.rotation.set(0,a,0);
    matrix.scale.set(r,r*(1.02+random()**4*.55),r*.93);
    matrix.updateMatrix();drops.setMatrixAt(i,matrix.matrix);
  });
  root.add(drops);
  const spritz=new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,16),bead(2),85);
  const lidRandom=rng(63287);
  for(let i=0;i<spritz.count;i++){
    const angle=lidRandom()*Math.PI*2;
    const r=.31+.343*lidRandom();
    const x=Math.cos(angle)*r, z=Math.sin(angle)*r;
    const size=.002+.017*lidRandom()**4;
    matrix.rotation.set(0,0,0);
    matrix.scale.set(size,size*.72,size*(1+lidRandom()*.32));
    matrix.position.set(x,2.493,z);
    if(Math.abs(x)<.24 && z<.22)matrix.position.y=2.4;
    matrix.updateMatrix();spritz.setMatrixAt(i,matrix.matrix);
  }
  root.add(spritz);
  return root;
}
