import {Easing, interpolate} from 'remotion';
export const at=(f:number,range:number[],values:number[])=>interpolate(f,range,values,{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const ramp=(f:number,start:number,end:number)=>Easing.inOut(Easing.cubic)(at(f,[start,end],[0,1]));
export const lift=(f:number,start:number,end:number)=>Easing.bezier(.16,.84,.22,1)(at(f,[start,end],[0,1]));
export const wipe=(f:number)=>at(f,[383,397],[-660,1740]);

export function move(f:number){
  const blast=lift(f,229,263);
  const charge=ramp(f,210,229);
  const fade=ramp(f,240,298);
  const explosion=blast*(1-fade);
  const flash=at(f,[221,229,233,236,254,300],[0,.21,1,.68,.27,0]);
  const sweep=at(f,[0,32,59,60,86,102,103,134,167,192,220,235,278,300,359,385],[.76,-.12,-1.25,-1.17,.4,1.14,-1.55,-.35,.16,.6,-.5,1.4,-.15,-.54,.43,1.44]);
  const light=at(f,[0,18,41,57,60,101,110,135,157,181,240,390],[0,.08,.18,.08,.9,1,.95,.89,.39,1,1,1]);
  const base={sweep,light,flash,explosion,charge};
  if(f<60){
    const t=f/60;
    return {...base,d:3.05+.68*t,pivot:2.28-.39*t,x:.55-.85*t,y:.02,tilt:.05-.19*t,
      roll:.57-.25*t,yaw:-1.45+.8*t,focus:2.16+.75*t,dof:12};
  }
  if(f<103){
    const t=(f-60)/43;
    const s=Easing.bezier(.27,.65,.37,.99)(t);
    const d=2.7+.8*s;
    return {...base,d,pivot:2.52,x:-.25+.41*s,y:.06-.09*s,tilt:.82+.33*s,roll:-.68+.33*s,yaw:1.36-.94*s,
      focus:d-.18+.18*s,dof:34};
  }
  if(f<210){
    const t=ramp(f,134,183);
    const ease=lift(f,133,184);
    const q=at(f,[103,135],[0,1]);
    const yaw=-.69+.32*q-.67*ease+1.22*t-.25*lift(f,181,211);
    const d=2.32+.54*q+10.82*t-.53*lift(f,181,212);
    return {...base,d,pivot:(1.56-.69*q)*(1-ease),x:(-.33+.57*q)*(1-t),y:0,
      tilt:-.16+.11*q+.34*ease-.43*t,
      roll:-.34+.08*q+.64*t-.14*lift(f,181,213),yaw,
      focus:d-.98,dof:25*(1-ease)};
  }
  if(f<300){
    const swing=lift(f,228,256);
    const settle=ramp(f,254,300);
    const landing=ramp(f,279,300);
    const orbit=ramp(f,215,263);
    return {...base,d:13.15-1.53*charge+3.44*blast-1.24*settle+1.23*landing,
      pivot:0,x:.12*explosion*Math.sin(.09*(f-232))+.085*landing,y:.11*explosion-.86*landing,
      tilt:-.14+.35*charge-.54*swing+.215*settle,
      roll:.24+.054*charge-.679*swing+.147*settle,
      yaw:-.07+.32*charge-.54*orbit+.187*settle,
      focus:13,dof:0};
  }
  const hero=lift(f,300,364);
  const end=ramp(f,379,393);
  return {...base,d:15.05+1.24*hero-10.9*end,
    pivot:0,x:.085-.125*hero-.46*end,y:-.86+.155*hero+.83*end,
    tilt:-.115+.045*hero+.13*end,roll:-.238+.155*hero-.34*end,
    yaw:-.103+.165*hero-.9*end,focus:15,dof:0};
}
