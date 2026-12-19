const ids=["1rdW5XyOQsW7dHdAo5vGywOFXc8mbo6K_", "1ERdNGqiyyyZaDfI7jSRCxZRBkHFxrLAJ", "1IwXq1x6lfZPPBi8K-RpRhkjJhESBEkpg", "1eRAuzQFpiegVlQL86bAWiNVFZcSRpRt8", "1FVUXfk6AN8u-Abg1GFJ_vMRjEpbg4Mhi", "1RU0Cm1GYZPlEzWnSZwTJLudfpIlBiCdC", "1vDWyl031cOhVWZmWCBdsEUnkIGn40UuX", "1Sxju3OsPBjqwyWcPl-Jmns8fvXie9upx", "1Ld4gk1t20LDN6g5boGL0QPuSAlw0Mh_5", "1nMlHAyF9hccxyw9NjL3sOv1Xw-Rlb8m4", "15dSnvg9GKKE2ZyAwkjGk5mnWDp-DaKg4", "1K6bHLDFIAcV0wPAFRm37OIjme4TR4gEl", "11UpvmGmucLM-7HhtTXuzKK9GhV64xgKf", "1qmINVzOg4EjQfyCuPv9mj_4dC1TNr0zi", "1ZKLLoravdk77kHyN4nMFeuv8NSozZV-D", "1JfgBR43K8Sn6SSjP10zKSZaxwRTJG5Xf", "1I9PczIMgfxz4NT9URX-avy4vF3fDOpN5", "1-Qzn3E7FWEMNLEiI6W14Xixso-4xtaev", "1VaSdpGb5eRDHgt6Z3tJ9Mzezbkn60hc1", "1RIgqv9BhdddAIRkpHajNBDfz2p_1h23K"];
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

const groups=[
 ['Wedding films',[3,4,7,9,10]],['Wedding reels',[5,8,11]],['Real estate · Builder floor reels',[12,13,14,15,16,17,18,19]],['Corporate events',[6]],['Behind the scenes',[0,1,2]],
 ...['Ankit & Nidhi','Avneet & Harleen','Gurmeet & Jaspal','Kanwills','Karanjeet'].map((s,j)=>[(j===3?'Fashion':'Wedding')+' · '+s,Array.from({length:10},(_,i)=>'p'+(j*10+i))])]
const modal=$('dialog'),screenBox=$('#screen'),stage=$('#stage')
let paused=false,drag=0,down=null,offset=0,target=0,lean=0,hover=false
function media(n,hero,title){
 const film=typeof n==='number',b=document.createElement('button')
 b.className=hero?'frame':'tile'+(film?' film':'')+(!hero&&[3,4,6,7,9,10].includes(n)?' wide':'')
 b.setAttribute('aria-label','Open '+title)
 b.innerHTML=film?'<video muted autoplay playsinline loop src="v'+n+'.mp4"></video>':'<img draggable="false" alt="'+title+'" src="'+n+'.webp">'
 b.onclick=()=>{
 if(hero&&drag>5)return
 const m=b.firstChild.cloneNode()
 if(film){m.controls=true;m.muted=true;$('#full').href='https://drive.google.com/file/d/'+ids[n]+'/view'}
 $('#full').hidden=!film;screenBox.replaceChildren(m);modal.showModal()
 }
 return b
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.onclose=()=>screenBox.replaceChildren()
groups.forEach(([title,list],i)=>{
 const g=document.createElement('div');g.className='group';g.id='collection'+i
 g.innerHTML='<h3>'+title+'</h3><div class="grid"></div>'
 list.forEach(n=>g.lastChild.append(media(n,false,title)))
 $('#gallery').append(g)
 if(i<6||i===8)$('#menu').insertAdjacentHTML('beforeend','<a href="#'+g.id+'">'+(['Films','Reels','Real estate','Events','BTS','Weddings','','','Fashion'][i])+'</a>')
})
const strip=['p14',8,'p20',0,'p44',6,'p39',3,'p40',2,'p27',15,'p48',1,'p11',7,'p33',5,'p4',12]
const cards=strip.map(n=>{const b=media(n,true,groups.find(g=>g[1].includes(n))[0]);stage.append(b);return b})
let w,h,step,prev=performance.now(),elapsed=reduced?5000:0
function size(){
 const mobile=innerWidth<700
 w=innerWidth*(mobile?.56:.205)
 h=Math.min(stage.clientHeight*.91,w*1.65)
 step=w*1.045
 cards.forEach(b=>{b.style.width=w+'px';b.style.height=h+'px'})
}
size()
new ResizeObserver(size).observe(stage)
stage.onpointerdown=e=>{down=e.clientX;drag=0}
stage.onpointermove=e=>{
 target=(e.clientX/innerWidth-.5)*.45
 if(down!==null){drag+=Math.abs(e.clientX-down);offset+=(down-e.clientX)/step;down=e.clientX}
}
window.onpointerup=window.onpointercancel=()=>down=null
stage.onmouseenter=()=>hover=true
stage.onmouseleave=()=>{hover=false;target=0}
const clamp=x=>Math.min(1,Math.max(0,x))
function draw(t){
 const dt=Math.max(0,Math.min(100,t-prev));prev=t
 if(!paused&&!reduced&&!modal.open){
 elapsed+=dt
 if(down===null&&elapsed>3850)offset+=dt/(hover?4800:2100)
 lean+=((elapsed>2700?target:0)-lean)*.08
 }
 const len=cards.length,scroll=reduced?0:clamp(scrollY/innerHeight)
 cards.forEach((b,i)=>{
 const d=((i-offset-lean+len/2)%len+len)%len-len/2
 const a=Math.abs(d)
 b.hidden=a>3.6
 if(b.hidden)return
 // Alternate sides from the centre, then lock into the camera plane.
 const slot=i<len/2?i:i-len
 const order=slot===0?0:2*Math.abs(slot)-(slot<0?1:0)
 const sign=slot<0?-1:1
 const p=elapsed>=3150?1:clamp((elapsed-order*145)/1900)
 const fly=(1-p)**3.7, arc=Math.sin(p*Math.PI)*(1-p)
 const lift=b.matches(':hover')&&!reduced&&p===1?1:0
 const focus=1-Math.min(1,a)
 const x=step*d*(1-.027*a)
 const y=(stage.clientHeight-h)/2
 const tx=x*(1-fly)-(order===0?-1:sign)*innerWidth*.76*fly+sign*arc*w*.75
 const ty=y+([0,1,4,5].includes(order)?-1:1)*innerHeight*.93*fly-arc*h*(order%2?1.1:.42)-scroll*h*.25*focus
 const z=620*fly-arc*700-55*Math.min(a,3)+scroll*170*focus
 const roll=sign*(fly*110-arc*68)+scroll*d*7
 b.style.opacity=clamp(p*6)
 b.style.zIndex=String(Math.round(100+z)+200)
 b.style.transform='translate3d('+(tx-w/2)+'px,'+ty+'px,'+z+'px) rotateZ('+roll+'deg) rotateY('+(sign*fly*125-d*4)+'deg) rotateX('+(arc*65-scroll*17)+'deg) scale('+(1+.035*focus+.016*lift)+')'
 })
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
$('#replay').hidden=reduced
$('#replay').onclick=()=>{
 if(paused)$('#pause').click()
 offset=lean=elapsed=0
 all('h1,.role,nav a').forEach(el=>el.dispatchEvent(new Event('entrance')))
}

$('#pause').onclick=()=>{
 paused=!paused
 all('main video').forEach(v=>paused?v.pause():v.play().catch(()=>{}))
 $('#pause').textContent=paused?'▶  Play':'Ⅱ  Pause'
}
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(!e.isIntersecting)return
 const el=e.target;reveal.unobserve(el)
 e.target.animate([{opacity:0,transform:'perspective(900px) translateY(65px) rotateX(-14deg)',clipPath:'inset(0 0 45% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],{duration:1050,delay:el.matches('.tile')?[...el.parentElement.children].indexOf(el)%4*80:0,easing:'cubic-bezier(.2,.8,.2,1)'})
}))
if(!reduced){
 all('figure,article,.tile,h2,h3,footer').forEach(el=>reveal.observe(el))
 all('h1,h2,h3,nav a,.role,label,#menu a,.line,.contact,.bar a,footer a:last-child').forEach(el=>{
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[]
 while(walker.nextNode())nodes.push(walker.currentNode)
 nodes.forEach(n=>n.replaceWith(...[...n.data].map(c=>{const s=document.createElement('span');s.className='letter';s.textContent=c;return s})))
 const letters=[...el.querySelectorAll('.letter')]
 function wave(open,x){
 letters.forEach((s,i)=>s.animate(open?[{opacity:0,transform:'perspective(500px) translateY(.6em) rotateX(-94deg)'},{opacity:1,transform:'none'}]:[{transform:'none'},{transform:'translateY(-.17em) rotate(-5deg)',color:'rgb(174 66 64)'},{transform:'none'}],{duration:open?970:460,delay:open?850+i*39:Math.abs(i-x)*25,fill:'backwards',easing:'cubic-bezier(.22,.75,.25,1)'}))}
 if(el.matches('h1,.role,nav a')){wave(true);el.addEventListener('entrance',()=>wave(true))}
 el.onpointerenter=e=>wave(false,letters.length*(e.clientX-el.getBoundingClientRect().left)/el.offsetWidth)
 })
 window.addEventListener('scroll',()=>{$('figure img').style.transform='scale(1.14) translateY('+Math.max(-5,Math.min(5,$('figure').getBoundingClientRect().top/75))+'%)'})
}
all('main video').forEach(v=>{v.muted=true;v.play().catch(()=>{})})



