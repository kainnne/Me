export function flight(el:HTMLButtonElement){
 const canvas=el.querySelector('canvas')!,ctx=canvas.getContext('2d')
 if(!ctx)return
 const c=ctx, reduce=matchMedia('(prefers-reduced-motion: reduce)'), wings=el.querySelectorAll('img')
 const {cos,sin,PI}=Math,tau=2*PI
 let id=0,last=0,time=0,visible=false,x=0,y=0,tx=0,ty=0,beat=4,near=false,w=0,h=0,size=0
 const ink=['#ed3e88','#5b56c5','#9872e3','#1a7eab']
 function draw(now:number){
 id=0
 if(document.hidden||!visible||!size)return
 const still=reduce.matches,dt=still?0:Math.min((now-last)/1000,.05)
 if(!still&&dt<.031){id=requestAnimationFrame(draw);return}
 last=now;time+=dt;beat+=dt
 x+=(tx-x)*.14;y+=(ty-y)*.14
 const t=still?0:time, lift=still?0:Math.pow(Math.sin(PI*Math.min(1,beat/2.25)),2),p=still?0:x,q=still?0:y
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.scale(size/640,size/640)
 const angle=t*.31+lift*1.1+p*.38, tilt=.46+q*.4+.12*sin(t*.7)
 function project(a:number,b:number,d:number){
 const u=a*cos(angle)-d*sin(angle),v=d*cos(angle)+a*sin(angle),z=v*cos(tilt)+b*sin(tilt),scale=950/(1050+z)
 return [u*scale,(b*cos(tilt)-v*sin(tilt))*scale,z]
 }
 const corners=Array.from({length:8},(_,i)=>project(i&1?175:-175,i&2?175:-175,i&4?175:-175))
 if(lift>.01){
 c.strokeStyle=ink[1];c.globalAlpha=.77*lift;c.lineWidth=1.7;c.beginPath()
 corners.forEach(([u,v],i)=>{for(const bit of [1,2,4])if(!(i&bit)){const [a,b]=corners[i|bit];c.moveTo(u,v);c.lineTo(a,b)}});c.stroke()
 }
 for(let j=0;j<3;j++){
 c.save();c.rotate(-.48+j*.27+p*.14);c.lineWidth=j===1?1.4:1;c.strokeStyle=ink[j];c.globalAlpha=(1-lift)*.42
 c.beginPath();c.ellipse(0,0,300-j*12,119+j*40+q*17,0,j*2+t*.14,j*2+t*.14+tau*(.66+.11*j));c.stroke();c.restore()
 }
 const count=w<450?16:32
 for(let i=0;i<count;i++){
 let a=t*(.18+i%4*.04)+i*2.39996,j=i%3,r=306-j*16+14*sin(i*35),b=122+j*39+q*17,l=-.48+j*.27+p*.14
 let u=r*cos(a)*cos(l)-b*sin(a)*sin(l),v=r*cos(a)*sin(l)+b*sin(a)*cos(l)
 const dx=u-p*320*w/size,dy=v-q*320*h/size,g=near&&!still?Math.max(0,1-Math.hypot(dx,dy)/118):0
 const [cx,cy]=corners[i%8]
 u=(u+dx*g*1.65)*(1-lift)+cx*lift;v=(v+dy*g*1.65)*(1-lift)+cy*lift
 c.save();c.translate(u,v);c.rotate(a*1.35+i);c.strokeStyle=ink[i%4];c.fillStyle=c.strokeStyle;c.globalAlpha=.72+.25*sin(a);c.lineWidth=1.45
 const s=(.8+.25*sin(a)+g)*(1-lift*.58);c.scale(s,s);c.beginPath()
 if(i%4===0){
 const pts=corners.map(([a,b])=>[a/19,b/19])
 pts.forEach(([a,b],n)=>{for(const k of [1,2,4])if(!(n&k)){c.moveTo(a,b);c.lineTo(pts[n|k][0],pts[n|k][1])}});c.stroke()
 }else if(i%4===1){c.moveTo(-15,6);c.quadraticCurveTo(-9,-11,20,-8);c.quadraticCurveTo(5,8,-15,6);c.moveTo(-20,9);c.lineTo(9,-5);c.stroke()}
 else if(i%4===2){c.moveTo(-8,0);for(let k=0;k<4;k++){c.rotate(PI/2);c.quadraticCurveTo(0,0,-8,0)}c.fill()}
 else{c.arc(0,0,2.6,0,tau);c.fill()}c.restore()
 }
 c.restore()
 wings.forEach((img,i)=>{const flap=still?0:lift*sin(beat*11)*9
 img.style.transform='perspective(800px) translate3d('+(-p*14)+'px,'+(-q*13-lift*23)+'px,0) rotateY('+p*21+'deg) rotateX('+(-q*18)+'deg) rotate('+(p*5+flap*(i-.35))+'deg) scale('+(1-.24*lift)+')'})
 if(!still)id=requestAnimationFrame(draw)
 }
 function play(){cancelAnimationFrame(id);last=0;id=requestAnimationFrame(draw)}
 function move(e:PointerEvent){const rect=el.getBoundingClientRect();near=true;tx=(e.clientX-rect.left)/rect.width*2-1;ty=(e.clientY-rect.top)/rect.height*2-1}
 function reset(){near=false;tx=ty=0}
 function burst(){if(reduce.matches){el.classList.toggle('outline-only');return}beat=0;play()}
 const ro=new ResizeObserver(()=>{w=el.clientWidth;h=el.clientHeight;size=Math.min(w,h);const d=Math.min(devicePixelRatio,w<450?1.25:1.5);canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0);play()})
 const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()})
 ro.observe(el);io.observe(el)
 el.onpointermove=move;el.onpointerleave=reset;el.onpointercancel=reset;el.onclick=burst
 document.addEventListener('visibilitychange',play);reduce.addEventListener('change',play)
 return ()=>{cancelAnimationFrame(id);io.disconnect();ro.disconnect();document.removeEventListener('visibilitychange',play);reduce.removeEventListener('change',play);el.onpointermove=el.onpointerleave=el.onpointercancel=el.onclick=null}
}
