import {pigments} from './ink.js'
// Slim optical masters in the coordinate space of KAINNNE-Sakura.svg.
const faces={
 K:'M611 539L709 283H763L716 405L880 283H957L784 410L881 539H812L741 443L689 481L667 539Z',
 A:'M898 511L1081 283H1129L1204 539H996L1030 495H1135L1092 346L931 539Z',
 I:'M1220 520L1287 283H1342L1269 539H1234Z',
 N:'M1321 539L1360 395L1405 442L1378 539Z M1373 338L1388 283H1446L1592 487L1578 539H1526Z M1560 376L1587 283H1640L1599 430Z',
 Cube:'M1664 230H1791L1772 282L1757 292L1767 302L1749 353H1641L1666 322H1723L1729 305H1665L1694 277H1738L1744 260H1686Z',
 E:'M1775 328L1807 283H2051L2018 328Z M1705 539L1760 386H1988L1955 430H1800L1778 494H1991L1957 539Z'
}
const css=`
[fill="#2339df"]{fill:var(--cobalt,#2339df)}
[fill="#1026a8"]{fill:var(--indigo,#1026a8)}
[fill="#7925ed"]{fill:var(--violet,#7925ed)}
[fill="#ff087d"]{fill:var(--berry,#ff087d)}
[fill="#ff76b5"]{fill:var(--petal,#ff76b5)}

:host{display:block;width:var(--mark-width,176px);line-height:0;pointer-events:none}
svg{width:100%;height:auto;overflow:visible;display:block;filter:saturate(.84) contrast(.96)}
.ink{transform-box:fill-box;transform-origin:50% 50%}
.m1 .ink{animation:print .65s cubic-bezier(.24,.72,.15,1) var(--d) backwards}
@keyframes print{from{clip-path:polygon(-35% -4%,-2% -4%,-36% 104%,-36% 104%)}to{clip-path:polygon(-35% -4%,140% -4%,104% 104%,-36% 104%)}}
.m2 .ink{animation:register .72s cubic-bezier(.2,.7,.16,1) var(--d) backwards}
@keyframes register{from{opacity:0;transform:translateX(var(--shift))}to{opacity:1;transform:translateX(0)}}
.m3 .ink{animation:transfer .8s ease var(--d) backwards}
@keyframes transfer{from{opacity:0;transform:translateY(16%)}to{opacity:1;transform:none}}
.under{fill:var(--under,#273971);opacity:.13}
.m3 .under{animation:proof .92s ease var(--d) backwards}
@keyframes proof{0%{fill:#ed428c;opacity:.58;transform:translateX(-1.6%)}50%{fill:#334cdb;opacity:.4}100%{opacity:.13;transform:none}}
@media(prefers-reduced-motion:reduce){.ink,.under{animation:none!important}}
`
function artwork(id){
 const scale=[0,1,.81,.93][id],gap=[0,100,149,74][id]
 const origin=2051+gap
 const glyphs=['K','A','I','N','Cube','E','A','I']
 const defs=Object.keys(faces).map(k=>'<clipPath id="c'+k+'"><path d="'+faces[k]+'"/></clipPath><g id="p'+k+'" clip-path="url(#c'+k+')">'+pigments[k]+'</g>').join('')
 let body=''
 glyphs.forEach((k,i)=>{
  const offset=['','translate(4 0)','translate(9 0)','translate(15 0)','translate(16 0)','translate(14 0)'][i]
  const move=i<6?offset:'translate('+origin+' 539) scale('+scale+') translate(-898 -539)'
  const order=[[0,1,2,3,6,4,5,6],[4,3,2,1,5,0,1,2],[0,2,3,4,6,5,2,3]][id-1][i]
  const delay=order*68
  body+='<g transform="'+move+'" style="--d:'+delay+'ms;--shift:'+(i<6?'-4%':'4%')+'"><path class="under" d="'+faces[k]+'"/><g class="ink"><use href="#p'+k+'"/></g></g>'
 })
 return '<svg viewBox="601 210 '+(origin+444*scale-590)+' 348" aria-hidden="true"><defs>'+defs+'</defs>'+body+'</svg>'
}
class KainAiMark extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'})}
 connectedCallback(){
  this.idNum=Number(this.getAttribute('variant')||new URLSearchParams(location.search).get('ai'))
  if(![1,2,3].includes(this.idNum))this.idNum=3
  this.setAttribute('variant',this.idNum);this.setAttribute('aria-label','KAIN³E AI');this.setAttribute('role','img')
  this.shadowRoot.innerHTML='<style>'+css+'</style>'+artwork(this.idNum)
  this.svg=this.shadowRoot.querySelector('svg')
  const target=this.closest('a,button')||this.parentElement
  this.abort=new AbortController()
  for(const event of ['pointerenter','replay','focus'])target.addEventListener(event,()=>this.play(),{signal:this.abort.signal})
  if(!document.documentElement.classList.contains('arriving'))this.play()
  else {this.observer=new MutationObserver(()=>{if(document.documentElement.matches('.copy,.landed')){this.play();this.observer.disconnect()}});this.observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']})}
 }
 play(){this.svg.removeAttribute('class');void this.svg.getBoundingClientRect();this.svg.setAttribute('class','m'+this.idNum)}
 disconnectedCallback(){this.abort?.abort();this.observer?.disconnect()}
}
customElements.define('kain-ai-mark',KainAiMark)
