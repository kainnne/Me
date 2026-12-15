(async()=>{
 const html=document.documentElement,root=document.querySelector('#root')
 const pane=document.createElement('div'),v=document.createElement('video'),marks=document.createElement('div')
 pane.id='premiere'
 pane.innerHTML='<div id="meter" role="progressbar" aria-label="片頭載入中" aria-valuemin="0" aria-valuemax="100" hidden>0%</div>'
 const meter=pane.firstChild
 v.id='flight';v.muted=true;v.playsInline=true;v.disablePictureInPicture=true;v.disableRemotePlayback=true
 marks.id='letters';marks.setAttribute('aria-hidden','true')
 document.body.append(v,marks,pane);root.inert=true
 const signal=new AbortController(),options={signal:signal.signal}
 let started=false,done=false,url,guard,animation,ro
 const wait=setTimeout(()=>{if(!started)meter.hidden=false},Math.max(0,600-performance.now()))
 function finish(){
   if(done)return
   performance.mark("flight-end");done=true;clearTimeout(wait);clearTimeout(guard);signal.abort();cancelAnimationFrame(animation);ro?.disconnect()
   html.classList.remove('arriving','plume','written','copy');html.classList.add('landed');root.inert=false
   v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url)
   pane.remove();v.remove();marks.remove()
 }
 function guardLoad(){clearTimeout(guard);guard=setTimeout(finish,12000)}
 function percent(n){meter.textContent=n+'%';meter.setAttribute('aria-valuenow',n)}
 function place(){
   const bird=root.querySelector('.bird img'),word=root.querySelector('.signature')
   if(!bird||!word)return
   const b=bird.getBoundingClientRect(),w=word.getBoundingClientRect()
   const size=b.width*3.43
   Object.assign(v.style,{width:size+'px',height:size*9/16+'px',left:b.left+b.width/2-size*.496+'px',top:b.top+b.height/2-size*.28125+'px'})
   Object.assign(marks.style,{width:w.width+'px',height:w.height+'px',left:w.left+'px',top:w.top+'px'})
 }
 // Cut along the negative spaces of the original K, A, I, N, E and raised 3.
 const shapes=[
 [[0,0],[155,0],[155,39],[106,94],[117,111],[0,111]],
 [[155,0],[205,0],[222,53],[212,95],[218,111],[117,111],[106,94],[155,39]],
 [[205,0],[273,0],[262,47],[242,111],[218,111],[212,95],[222,53]],
 [[273,0],[370,0],[363,24],[349,52],[343,111],[242,111],[262,47]],
 [[404,0],[500,0],[500,111],[343,111],[349,52],[396,48],[400,30],[414,19]],
 [[354,0],[414,0],[414,19],[400,30],[396,48],[349,52],[363,24]]]
 function write(){
   const mobile=root.querySelector('.bird').getBoundingClientRect().bottom<=marks.getBoundingClientRect().top+25
   const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
   const start=[0,175,335,475,690,880]
   shapes.forEach((shape,i)=>{
     const img=new Image();img.src='/word.webp';img.alt=''
     img.style.clipPath='polygon('+shape.map(([x,y])=>x/5+'% '+y/1.11+'%').join(',')+')'
     marks.append(img)
     const dx=mobile?0:(i===5?-7:17),dy=i===5?-17:mobile?-15:9
     img.animate([{opacity:0,transform:reduce?'none':'translate('+dx+'px,'+dy+'px) rotateX(42deg)'},{opacity:1,transform:'none'}],{delay:start[i],duration:670,easing:'cubic-bezier(.18,.77,.19,1)',fill:'both'})
   })
 }
 function play(){
   if(started||done)return
   started=true;clearTimeout(wait);meter.hidden=true
   place();ro=new ResizeObserver(place);ro.observe(root);ro.observe(root.querySelector('.hero-center'))
   window.addEventListener('resize',place,options);window.addEventListener('scroll',place,options)
   v.style.opacity='1'
   const start=performance.now(); performance.mark("flight-start")
   let ink=false,wings=false,copy=false
   const bird=root.querySelector('.bird'),layers=[...bird.querySelectorAll('img')]
   const still=matchMedia('(prefers-reduced-motion: reduce)').matches
   const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
   // Angular motion at the wing joint only. The head, tail and orbit keep their final anchor.
   function beat(t){
     const u=Math.max(0,t-1050)/1000
     const settle=ease((t-3240)/1110)
     const cycle=2*Math.PI*(1.38*u-.068*u*u)
     const strength=still?0:(1-settle)*(1-.33*ease(u/2))
     bird.style.setProperty('--flap',strength*(8*Math.sin(cycle)+1.7*Math.sin(2*cycle))+'deg')
     bird.style.setProperty('--lower',strength*(12*Math.sin(cycle-.39)+2*Math.sin(2*cycle-.3))+'deg')
   }
   function tick(now){
     if(done)return
     const t=now-start
     if(t>=1620&&!ink){ink=true;write()}
     if(t>=900&&!wings){
       wings=true;html.classList.add('plume')
       v.animate([{opacity:1},{opacity:0}],{duration:510,fill:'forwards',easing:'ease-in-out'})
       layers.forEach((img,i)=>img.animate([
         {opacity:0,clipPath:still?'none':'circle(0% at 66% 51%)'},
         {opacity:1,clipPath:still?'none':'circle(85% at 66% 51%)'}
       ],{delay:[155,0,75][i],duration:680,easing:'cubic-bezier(.32,0,.18,1)',fill:'backwards'}))
     }
     if(wings)beat(t)
     if(t>=3230&&!copy){copy=true;html.classList.add('written','copy');marks.style.visibility='hidden'}
     if(t>=4380){finish();return}
     animation=requestAnimationFrame(tick)
   }
   animation=requestAnimationFrame(tick)
 }
 v.addEventListener('playing',play,options);v.addEventListener('error',finish,options)
 guardLoad()
 try{
   const res=await fetch('/flight.mp4',{signal:signal.signal})
   if(!res.ok)throw Error(res.status)
   const total=Number(res.headers.get('content-length')),reader=res.body.getReader(),parts=[]
   let size=0
   for(;;){
     const {value,done:end}=await reader.read()
     if(end)break
     parts.push(value);size+=value.byteLength;guardLoad()
     if(total)percent(Math.min(99,Math.floor(size/total*100)))
   }
   await Promise.all([document.fonts.ready,...Array.from(root.querySelectorAll('.bird img,.signature'),e=>e.decode().catch(()=>{}))])
   if(done)return
   percent(100);url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));v.src=url
   await v.play()
 }catch(e){finish()}
})()
