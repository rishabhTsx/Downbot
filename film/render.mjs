import {Buffer} from 'node:buffer'
import {createCanvas,GlobalFonts,Path2D,loadImage} from '@napi-rs/canvas'
import process from 'node:process'
import console from 'node:console'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
for(let [family,weights] of [['inter',[400,500,600]],['plus-jakarta-sans',[600,700]]])for(let w of weights){
 const path='node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+w+'-normal.woff'
 if(!GlobalFonts.registerFromPath(path,(family==='inter'?'I':'J')+w))throw Error(path)
}
const W=1920,H=1080,canvas=createCanvas(W,H)
let g=canvas.getContext('2d'),t
const forest='#1b382b',sage='#e5ede3',ink='#1a1a18',muted='#5b655c',paper='#faf8f5',line='#dce0d7',mint='#a9d1b4',white='#ffffff'
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,p)=>a+(b-a)*p
const lin=(a,b,v=t)=>clamp((v-a)/(b-a)),ease=(a,b,v=t)=>{let p=lin(a,b,v);return p*p*p*(10+p*(-15+6*p))},out=(a,b,v=t)=>1-Math.pow(1-lin(a,b,v),4)
function pop(a,b,v=t){let p=lin(a,b,v)-1;return 1+2.6*p*p*p+1.6*p*p}
function layer(x,y,s,angle,alpha,fn){if(alpha<=0||s<=0)return;g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);g.globalAlpha*=clamp(alpha);fn();g.restore()}
function paint(fill,stroke,w=1,p){if(fill){g.fillStyle=fill;p?g.fill(p):g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;p?g.stroke(p):g.stroke()}}
function box(x,y,w,h,r,c,l,b){g.beginPath();g.roundRect(x,y,w,h,r);paint(c,l,b)}
function circle(x,y,r,c,l,b){g.beginPath();g.arc(x,y,r,0,Math.PI*2);paint(c,l,b)}
function path(d,c,l,b){paint(c,l,b,new Path2D(d))}
function stroke(d,c=forest,w=2){path(d,null,c,w)}
function gradient(x,y,u,v,...colors){let c=g.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>c.addColorStop(i/(colors.length-1),a));return c}
function shadow(blur,dy,fn,opacity=.14){g.save();g.shadowColor=(t<5.92?'rgba(8,18,38,':'rgba(19,47,31,')+opacity+')';g.shadowBlur=blur;g.shadowOffsetY=dy;fn();g.restore()}
function font(z,f='I400',spacing=0){g.font=f.slice(1)+' '+z+'px '+f;g.letterSpacing=spacing+'px'}
function txt(s,x,y,z,c=ink,f='I400',ls=0,align='left'){font(z,f,ls);g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y)}
function measure(s,z,f,ls){font(z,f,ls);return g.measureText(s).width}
function mid(s,x,y,z,c=ink,f='I400',ls=0){txt(s,x,y,z,c,f,ls,'center')}
function mark(x,y,w,bg=forest,fg=paper,d=0){layer(x,y,w/40,0,1,()=>{
 box(0,0,40,40,12,bg);stroke('M12 12h16v13H17l-5 4V12Z',fg,2);g.translate(0,d);stroke('M16 18l4 4 4-4',fg,2)
})}
function brand(x,y,s=1,c=forest,fg=paper){layer(x,y,s,0,1,()=>{mark(0,0,40,c,fg);txt('downbot',52,29,25,c,'J700',-1.2)})}
function sparkle(x,y,size,col=forest){
 layer(x,y,size/24,0,1,()=>{stroke('M10 3C11.9 11 12 11.6 20 13.5C12 15.4 11.9 16 10 24C8.1 16 8 15.4 0 13.5C8 11.6 8.1 11 10 3Z M20 1v6 M17 4h6 M3 1v3 M1.5 2.5h3',col,1.7)})
}
function plus(x,y,r=8,c=forest,w=2){stroke('M'+(x-r)+' '+y+'h'+2*r+' M'+x+' '+(y-r)+'v'+2*r,c,w)}
function pointer(x,y,a=1,click=0,s=1){
 let p=lin(click,click+.42)
 layer(x,y,s*(1-.22*Math.sin(Math.PI*lin(click-.09,click+.13))),-.2,a,()=>{
 if(p>0&&p<1)layer(0,0,1,0,1-p,()=>circle(0,0,12+55*out(0,1,p),null,t<6?'#4385ed':'#76a181',3.2))
 shadow(7,4,()=>path('M0 0L4 41Q5 45 8 42L16 32L24 50Q25 52 28 51L34 48Q36 47 35 44L26 27L40 27Q44 27 41 24Z',ink,white,3.2),.25)
 })
}
const [bg,chromeIcon,explorerIcon,edgeIcon,codeIcon,notionIcon]=await Promise.all(
 ['wallpaper.jpg','chrome.png','explorer0.png','edge.png','vscode0.png','notion0.png'].map(n=>loadImage('assets/'+n)))
GlobalFonts.registerFromPath('C:/Windows/Fonts/segoeui.ttf','S400')
GlobalFonts.registerFromPath('C:/Windows/Fonts/arial.ttf','A400')
const gray='#474b51',charcoal='#202124',tabTint='#dee6f3'
const wallFrame=createCanvas(2400,1350)
wallFrame.getContext('2d').drawImage(bg,0,120,3840,2160,0,0,2400,1350)
function wallpaper(){
 // Keep the Windows wallpaper in its native 16:9 composition.
 const r=ease(1.3,2.25)-ease(2.31,2.92)
 const zoom=1+.27*r
 g.drawImage(wallFrame,960-960*zoom,1080-1080*zoom,1920*zoom,1080*zoom)
}
function taskbar(){
 const closeup=1-ease(2.33,2.99),rise=ease(1.15,1.81),s=1+2.3*closeup
 const cy=1080-34*s+(1-rise)*260
 const cx=960
 layer(cx,cy,s,0,1,()=>{
  box(-1310,-34,2650,70,0,gradient(0,-34,0,36,'#f1f6ffe8','#dae5f8fc'))
  box(-1300,-34,2600,1,0,'#ffffffbb')
  const hover=ease(1.81,2.05)-ease(2.34,2.62)
  // Windows Start, Search, Task View, File Explorer and pinned applications.
  for(let j=0;j<4;j++)box(-269+18*(j%2),-17+18*Math.floor(j/2),16.6,16.6,.7,gradient(-269,-16,-235,18,'#29a6fc','#0067dc'))
  circle(-192,-3,11.6,white,'#2674c7',3.2);stroke('M-200.5 6l-8 8','#173d74',4.8)
  box(-143,-15,25,23,3,gradient(-143,-15,-120,8,'#c9cfd8','#747b87'))
  box(-135,-9,26,23,3,gradient(-135,-9,-110,14,'#555b63','#15171b'))
  const icon=(im,x,dim=35,crop=0)=>g.drawImage(im,crop,crop,im.width-2*crop,im.height-2*crop,x-dim/2,-dim/2,dim,dim)
  icon(explorerIcon,-63,33)
  layer(0,0,1,0,hover,()=>box(-28,-28,56,56,7,'#ffffffdb','#ffffff',.7))
  layer(0,0,1-.16*Math.sin(Math.PI*lin(2.2,2.39)),0,1,()=>icon(chromeIcon,0,36,190))
  if(t>2.33)box(-10,26,20*out(2.33,2.7),4,2,'#0067c0')
  icon(codeIcon,63,34);icon(edgeIcon,126,36,190);icon(notionIcon,189,34)
  box(234,-14,36,28,3,'#292d33','#5f6572',1.2);stroke('M241 -6l6 6-6 6 M250 6h8',white,2.1)
  const tip=ease(1.97,2.12)-ease(2.28,2.38)
  layer(0,-60+4*(1-tip),1,0,tip,()=>{
   shadow(6,2,()=>box(-62,-18,124,36,6,'#fbfbfc','#dee0e4',.6))
   mid('Google Chrome',0,5,14,charcoal,'S400')
  })
  if(closeup<.6){g.save();g.translate(90,0)
   stroke('M665 3l7 -7 7 7 M724 1q6 -6 12 0 M721 -3q9 -10 18 0 M718 -7q12 -13 24 0','#27292f',2)
   circle(730,5,2,'#27292f')
   path('M751 -3h5l6 -6v18l-6 -6h-5Z','#27292f');stroke('M766 -5q5 5 0 10 M770 -8q8 8 0 16','#27292f',1.6)
   txt('10:24 AM',842,-2,15,'#222328','S400',0,'right')
   txt('12/27/2026',842,17,14,'#222328','S400',0,'right');g.restore()
  }
 })
 const q=ease(1.49,2.12)
 pointer(mix(1500,cx+1,q),mix(480,cy+3,q)-90*Math.sin(q*Math.PI),rise*(1-ease(2.31,2.5)),2.3,1.36)
}
function start(){
 if(t<1.82){
  const r=ease(1.14,1.81)
  layer(0,-1080*r,1,0,1,()=>{
   box(0,0,1920,1080,0,'#fff')
   title(-.06,1.99)
  })
 }
}

function title(start,end,dark=false){
 const enter=out(start,start+.67),expand=ease(start+.16,start+.88),leave=ease(end-.53,end),c=dark?paper:forest
 let s=4.2+1.05*(1-enter)+.15*lin(start,end)
 let w=measure('downbot',25,'J700',-1.2)
 layer(960,534+70*(1-enter)-210*leave,s*(1-.24*leave),0,(1-leave)*(.3+.7*enter),()=>{
 let x=-20-(12+w)*expand/2
 mark(x,-20,40,dark?mint:forest,dark?forest:paper,2.7*Math.sin((t-start)*10)*Math.exp(-2*(t-start)))
 g.save();g.globalAlpha*=ease(.05,.5,expand);box(x+45,-23,(w+18)*expand,56,0);g.clip();txt('downbot',x+52-35*(1-expand),9,25,c,'J700',-1.2);g.restore()
 })
}


const titles=['Kyoto haiku','Ordering tea','Weekend in Kyoto']
const prompts=['Plan a weekend in Kyoto.','How do I order tea in Japanese?','Write a haiku about Kyoto.']
function composer(x,y,w,value,focus,press=0){
 shadow(14,5,()=>box(x,y,w,66,16,white,focus?forest:'#cdd3c8',1),.08)
 txt(value||'Message Downbot...',x+21,y+38,15,value?ink:'#7b8178')
 if(focus&&(!value||t<7.95))box(x+21+measure(value,15,'I400',0),y+23,1.2,20,0,forest)
 layer(x+w-33,y+33,1-press*.14,0,value?1:.4,()=>{box(-22,-22,44,44,12,forest);stroke('M0 7V-7M-6 -1L0 -7L6 -1',white,1.7)})
 mid('Press Enter to send, Shift + Enter for a new line. Downbot can make mistakes.',x+w/2,y+88,11,muted)
}
function history(which,wide){
 box(0,100,288,720,0,white);box(287,100,1,720,0,line)
 brand(20,120)
 box(12,176,263,44,8,null,line)
 plus(111,198,6,forest,1.6);txt('New chat',126,203,14,forest,'I500')
 txt('CONVERSATIONS',24,256,10,forest,'I600',1.8)
 titles.forEach((name,j)=>{
 let y=268+48*j
 if(j===which||j===2&&which===0&&t>22.35)box(12,y,263,44,8,j===which?sage:'#f3f7f1')
 layer(24,y+15,.64,0,.75,()=>stroke('M20 3H4Q2 3 2 5V22L7 18H20Q22 18 22 16V5Q22 3 20 3Z'))
 txt(which===-1?['Design notes','Reading list','Ideas for Sunday'][j]:name,51,y+27,14,j===which?forest:ink,j===which?'I500':'I400')
 })
 g.save();g.translate(0,-61*wide);box(0,750,288,1,0,line);circle(36,785,16,sage);mid('M',36,790,14,forest,'J600');txt('Mia',65,790,14,ink,'I500')
 stroke('M247 779h-6v13h6 M248 785h9m-4 -4 4 4-4 4',muted,1.4);g.restore()
}
function chat(saved,wide){
 const k=saved?(t<22.83?0:2):-1
 box(0,100,1440,720,0,paper)
 history(k,wide);txt(k<0?'New chat':titles[k],320,138,16,ink,'J600');box(288,163,1152,1,0,line)
 if(!saved){
 g.save();g.translate(0,70*ease(5.75,6.48)-61*wide);box(836,318,56,56,16,sage);sparkle(852,334,24)
 mid('What’s on your mind?',864,422,30,ink,'J600',-1)
 mid('Ask anything. Your conversation will be saved on the',864,459,14,muted)
 mid('left so you can come back to it.',864,487,14,muted);g.restore()
 }else{
 let i=k===0?2:0
 layer(520,222+(1-out(22.83,23.22))*(k===2?35:0),1,0,k===2?out(22.83,23.22):1,()=>{
 let w=measure(prompts[i],15,'I400',0)+40
 box(688-w,0,w,56,[16,16,6,16],sage);txt(prompts[i],708-w,34,15)
 circle(16,120,16,sage);sparkle(8,112,16)
 if(i===0){txt('A weekend in Kyoto',48,125,24,ink,'J600',-.65)
 txt('Saturday',48,173,16,ink,'I600');txt('Explore Fushimi Inari\u2019s red gates.',48,204,15)
 txt('Sunday',48,255,16,ink,'I600');txt('Visit the Arashiyama bamboo grove.',48,286,15)}
 else ['Rain on temple tiles','A bell rolls across the hills','Tea warms both my hands.'].forEach((s,j)=>txt(s,48,125+28*j,15))
 })
 }
 const input=saved?'':prompts[0].slice(0,Math.floor(lin(6.32,7.79)*prompts[0].length))
 composer(480,707-61*wide,768,input,!saved,Math.sin(Math.PI*lin(8.03,8.23)))
}
function googleG(x,y,size){
 layer(x,y,size/24,0,1,()=>{
  path('M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09z','#4285f4')
  path('M12 23c2.97 0 5.46-.98 7.29-2.66l-3.57-2.76c-.98.66-2.23 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z','#34a853')
  path('M5.84 14.1a6.61 6.61 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88Z','#fbbc05')
  path('M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9C6.71 7.3 9.14 5.37 12 5.37Z','#ea4335')
 })
}
function googlePage(newTab){
 box(0,100,1440,720,0,white)
 txt('Gmail',1215,143,14,charcoal,'A400')
 txt('Images',1270,143,14,charcoal,'A400')
 for(let k=0;k<9;k++)circle(1345+(k%3)*6,131+Math.floor(k/3)*6,1.85,gray)
 circle(1401,137,18,'#7357b2');mid('M',1401,143,17,white,'A400')
 layer(550,newTab?404:291,1,0,1,()=>{
  const b='#4285f4',r='#ea4335',y='#fbbc05',v='#34a853'
  googleG(-3,-1,89)
  circle(117,57,24,null,r,12);circle(182,57,24,null,y,12)
  circle(246,57,23,null,b,12)
  stroke('M269 35V87C269 117 234 120 224 102',b,12)
  box(279,3,12,82,0,v)
  g.save();g.translate(326,57);g.rotate(-.4);g.beginPath();g.arc(0,0,23,.68,Math.PI*2-.08);paint(null,r,11.6);stroke('M-21 0H22',r,11);g.restore()
 })
 shadow(8,2,()=>box(366,438,708,57,29,white,'#dadce0',1),.12)
 circle(398,465,7.5,null,'#5f6368',2);stroke('M404 471l5 5','#5f6368',2)
 if(newTab)txt('Search Google or type a URL',424,472,17,'#5f6368','A400')
 box(982,454,9,17,5,'#4285f4')
 stroke('M977 465a9.5 9.5 0 0 0 19 0','#34a853',3);stroke('M986.5 475v5','#ea4335',3)
 box(1020,458,24,18,5,null,'#4285f4',3);box(1026,454,12,5,2,'#ea4335');circle(1032,467,4,'#4285f4');circle(1042,476,3.5,'#34a853')
 if(!newTab){
  for(let j=0;j<2;j++){
   box(548+j*178,535,166,41,5,'#f8f9fa')
   mid(j?'I’m Feeling Lucky':'Google Search',631+j*178,561,16,'#303134','A400')
  }
 }else{
  circle(720,565,28,'#e9eef7');plus(720,565,9,gray,2);mid('Add shortcut',720,623,14,charcoal,'A400')
 }
}
function chrome(saved){
 const p=saved?1:out(3.24,3.58),open=saved?1:out(4.46,4.87)
 const wide=saved?1:ease(5.43,5.91)
 const height=820-61*wide
 box(0,0,1440,height,0,white)
 box(0,0,1440,49,0,tabTint)
 box(7,8,33,33,10,'#f1f5fc');stroke('M19 23l5 5 5-5',charcoal,1.8)
 function tab(x,caption,active,site){
  layer(x,0,1,0,1,()=>{
   if(active)path('M-10 49Q0 49 0 39V22Q0 7 15 7H230Q245 7 245 22V39Q245 49 255 49Z',white)
   if(site)mark(15,19,18);else if(active||caption==='Google')googleG(14,18,20)
   txt(caption,43,33,site?12.5:14,charcoal,'S400')
   stroke('M217 24l8 8m0 -8-8 8',gray,1.6)
  })
 }
 tab(47,'Google',!p,false)
 if(p)layer(294,0,p,0,p,()=>tab(0,open?'Downbot | Your space to think':'New Tab',true,!!open))
 const x=316+248*p
 if(!p&&t>3.08)circle(x,26,17,'#ccd5e5')
 plus(x,26,7.5,charcoal,1.9)
 // Native Windows caption buttons, in standard order and neutral colors.
 if(!saved&&t>=5.27&&t<5.55)box(1328,0,56,42,0,'#c8d1e0')
 stroke('M1294 20.5h13',charcoal,1.2)
 if(wide<.45)box(1350,14,12,12,0,null,charcoal,1.3)
 else{box(1352,13,10,10,0,null,charcoal,1.2);box(1349,16,10,10,0,tabTint,charcoal,1.2)}
 stroke('M1406 14L1418 26M1418 14L1406 26',charcoal,1.45)
 stroke('M29 68l-7 7 7 7 M22 75h15',open?charcoal:'#a3a7ab',2)
 stroke('M68 68l7 7-7 7M60 75h15','#a3a7ab',2)
 stroke('M114 72a8 8 0 1 0 0 7 M114 66v6h-6',gray,2)
 const input=!open&&p
 const query='downbot'.slice(0,Math.floor(lin(3.51,4.13)*7))
 const address=open?'localhost:5173':input?query:'google.com'
 box(134,56,1176,38,20,'#edf2fa')
 box(0,99,1440,1,0,'#d3d8de')
 if(open)layer(0,(1-open)*36,1,0,open,()=>chat(saved,wide))
 else googlePage(p)
 if(input)shadow(14,4,()=>box(130,54,1184,query?134:42,21,white,'#dee2e8',1),.16)
 if(input){
  googleG(145,65,20)
  if(query){
   box(138,98,1168,42,7,'#e9effb');box(138,100,4,38,2,'#1967d2')
   mark(147,109,20)
   txt('Downbot | Your space to think',182,125,16,charcoal,'A400')
   txt('–  localhost:5173',412,125,16,'#1967d2','A400')
   circle(156,160,6.5,null,gray,1.8);stroke('M161 165l4 4',gray,1.8)
   txt(query+'  –  Google Search',182,166,16,gray,'A400')
  }
  box(182+measure(query,17,'A400',0),65,1.3,21,0,'#202124')
 }else{
  circle(154,75,14,white)
  stroke('M148 71h12 M148 79h12',gray,1.5);circle(152,71,2,white,gray,1.5);circle(157,79,2,white,gray,1.5)
  stroke('M1286 65l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',gray,1.7)
 }
 txt(address,182,81,17,charcoal,'A400')
 stroke('M1331 68h6a3.5 3.5 0 1 1 7 0h5v6a3.5 3.5 0 1 1 0 7v3h-18V79a3.5 3.5 0 0 0 0-7Z',gray,1.6)
 box(1363,64,1,22,0,'#d0d5de')
 circle(1385,75,14,'#7357b2');mid('M',1385,80,14,white,'A400')
 for(let i=0;i<3;i++)circle(1420,68+i*7,1.85,charcoal)
}
function browser(saved=false){
 const enter=saved?1:pop(2.31,3.04),p=ease(2.87,3.51)-ease(4.49,5.16),z=ease(5.73,6.48),h=ease(22.7,23.68)
 const wide=saved?1:ease(5.43,5.91)
 const height=820-61*wide
 const scale=saved?mix(2.28,2.30,h):mix(1.137,4/3,wide)+p*1.45+z*(.84+.04*lin(6.35,8.23))
 const x=saved?mix(424,817,h):(720*(scale-p*1.45)*(1-p)+871*p)/scale+144*z
 const y=saved?mix(259,408,h):(height/2*(scale-p*1.45)*(1-p)+415*p)/scale+z*(506-height/2)
 const fy=saved?540:506+34*z+330*Math.max(0,1-enter)
 const s=scale*(enter>1?1+.34*(enter-1):enter)
 layer(960-x*s,fy-y*s,s,0,lin(2.31,2.46),()=>{
  const r=11*(1-wide)
  if(wide<1)shadow(48,18,()=>box(0,0,1440,height,r,white,'#00000030',1),.28)
  box(0,0,1440,height,r);g.clip();chrome(saved)
 })
 let ax,ay,alpha,click
 if(saved){
  const k=ease(21.77,22.65)
  ax=mix(332,165,k);ay=mix(415,389,k);alpha=ease(21.6,21.95)*(1-ease(22.94,23.34));click=22.83
 }else if(t<6){
  const k=ease(2.63,3.17),j=ease(3.68,4.35),v=ease(4.54,5.34)
  ax=mix(720-404*k+25*j,1356,v)
  ay=mix(760-734*k+92*j,20,v)+84*Math.sin(Math.PI*v)
  alpha=ease(2.51,2.73)*(1-ease(5.51,5.88))
  click=t<3.9?3.24:t<5?4.46:5.43
 }else{
  const k=ease(7.25,8.04)
  ax=mix(1045,1217,k);ay=mix(865,681,k)-26*Math.sin(Math.PI*k);alpha=ease(7.25,7.8)*(1-ease(8.17,8.37));click=8.14
 }
 pointer(960+(ax-x)*s,fy+(ay-y)*s,alpha,click,1.13)
}

const starts=[8.16,12.35,16.85]
const palette=[
 ['#f8f7ed','#e4eee2','#c6d7c6','#9ebba8','#688c77','#305642',forest],
 ['#e5efe4','#f9f7eb','#d7e1c9','#b7c9a7','#7e9c79','#466b50','#193e2a'],
 ['#10241d','#335346','#496759','#38594a','#26483b','#163728','#0f281f']
]
function landscape(i,u){
 let a=palette[i],q=out(0,1.15,u),m=i===2
 box(-1,-1,1922,1082,0,gradient(0,80,0,950,a[0],a[1]))
 if(m)for(let j=0;j<43;j++){
 let x=34+(j*j*407+37*j)%1860,y=30+(j*j*69+67*j)%650
 if(x<680&&y<420&&y>80)continue;layer(x,y,.75+Math.sin(t*2+j)*.25,0,.48,()=>j%6?circle(0,0,1.9,paper):plus(0,0,6,paper,2.5))
 }
 const mx=i===1?267:m?463:493
 layer(mx,755-110*q-9*u-(m?48:0),1,0,1,()=>{
 let r=m?120:164
 circle(0,0,r,gradient(0,-r,0,r,m?'#fffef0':i===0?'#d2dfc3':'#fdfcf2',m?'#d2e6cc':'#f5f6e5'))
 for(let j=0;j<2;j++)circle(0,0,r+15+j*14,null,m?'#faf8f525':'#a5b69c56',1.4)
 })
 let drift=Math.sin(.55*u)
 layer(-40+35*drift,(1-q)*74,1,0,1,()=>path('M-200 687 Q90 585 280 720 Q420 790 708 583 Q850 485 1000 605 T1610 688 L2200 530V1310H-200Z',a[2]))
 layer(-20+65*drift,(1-q)*102,1,0,1,()=>path('M-200 805 Q103 608 450 801 T1350 653 T2300 696 V1300 H-200Z',a[3]))
 if(i!==1){
 for(let j=0;j<3;j++)layer(155+u*31+j*41,518-29*j+Math.sin(j)*68,.73+j*.2,-.18,.75,()=>stroke('M-16 -5 Q-4 -6 0 3 Q6 -5 17 -4',m?mint:'#57765d',3))
 }
 layer(-40+45*drift,120*(1-out(.1,1.25,u)),1,0,1,()=>path('M-150 789Q140 970 519 776C863 615 918 850 1285 864Q1730 884 2240 594V1350H-150Z',a[4]))
 let f=out(.08,1.1,u)
 if(i===0)layer(375,883+(1-f)*328,1+.016*u,0,f,()=>{
 // Torii
 for(let x of [-101,101])layer(x,0,1,x*.00058,1,()=>{
 box(-11,-245,22,254,2,forest)
 box(-15,-250,30,13,2,forest)
 box(-14,-45,28,48,2,'#112a1e')
 })
 path('M-169 -281 Q-113 -259 0 -261 Q113 -259 169 -281 L160 -257 Q80 -240 0 -242 Q-80 -240 -160 -257Z',forest)
 path('M-146 -254 Q0 -231 146 -254L141 -239Q0 -220 -141 -239Z','#375b43')
 box(-133,-203,266,14,1,forest);box(-11,-239,22,47,1,forest)
 box(-15,-237,30,38,1,'#35553f',forest,3)
 })
 if(i===1)layer(380,883+(1-f)*266,1+.016*u,0,f,()=>{
 g.beginPath();g.ellipse(0,0,194,17,0,0,2*Math.PI);paint('#1433254d')
 box(-64,-34,128,32,9,forest)
 path('M-147 -167 Q-145 -16 0 -16 Q145 -16 147 -167Z',gradient(-126,0,120,0,'#284c36','#598061','#244830'))
 g.beginPath();g.ellipse(0,-167,147,30,0,0,2*Math.PI);paint('#eef2d7')
 g.beginPath();g.ellipse(0,-162,133,22,0,0,2*Math.PI);paint('#88aa60')
 stroke('M-123 -110Q-3 -59 123 -110 M-114 -95Q-3 -46 114 -95','#bbceaa',2.6)
 for(let j=-1;j<=1;j++)layer(j*43,-201+12*Math.sin(3*u+j),1,0,.64,()=>{
 let a=22*Math.sin(2.5*u+j*2)
 stroke('M0 0C'+a+' -39 '+(-a)+' -51 4 -97','#91ad92',5)
 })
 })
 if(i===2)layer(383,874+(1-f)*285,1+.015*u,0,f,()=>{
 for(let k=0;k<4;k++)layer(0,-81*k,1-k*.108,0,1,()=>{
 box(-69,-72,138,81,1,a[6]);for(let j=-2;j<=2;j++)box(24*j-5,-39,10,25,1,'#b7d5ae')
 path('M-144 -65Q-81 -56 0 -127Q81 -56 144 -65L133 -52Q68 -40 0 -42Q-68 -40 -133 -52Z',a[6])
 stroke('M-144 -65Q-81 -56 0 -127Q81 -56 144 -65','#83a187',2)
 });box(-3,-400,6,84,2,a[6]);for(let j=0;j<5;j++)circle(0,-353-j*10,7-j,a[6])
 })
 layer(-40+24*drift,200*(1-out(.02,.95,u)),1,0,1,()=>{
 path('M-180 806 Q156 768 300 853 C570 974 800 725 1110 898 Q1510 1067 2200 738V1300H-180Z',a[5])
 path('M-180 1040 Q398 763 800 946 T1530 968 T2200 849V1350H-180Z',a[6])
 for(let j=0;j<5;j++)stroke('M-120 '+(1118+j*32)+'Q390 '+(784+j*20)+' 823 '+(990+j*18)+'T1600 995T2150 902','#d7ead525',1.5)
 })
}
function example(i,u){
 const m=i===2,c=m?'#edf5eb':forest,head=['Plan.','Learn.','Create.'][i]
 landscape(i,u)
 brand(124,108,1.55,c,m?forest:paper)
 const e=out(.18,.95,u)
 layer(116,379+70*(1-e),1,0,e,()=>txt(head,0,0,154,c,'J600',-8))
 const open=out(.07,.85,u),py=544+(1-open)*260+9*Math.sin(1.4*u),ph=572
 layer(1269+120*(1-open),py,.93+.07*open+.012*lin(0,4,u),.04*(1-open),open,()=>{
 let col=m?'#181d1a':'#fafcf7',fg=m?'#ecf2e9':ink,soft=m?'#2a3a30':sage,edge=m?'#47594b':'#c8d4c6'
 for(let j=2;j>=1;j--){
 let w=970-56*j
 shadow(18,7,()=>box(-w/2,-ph/2-j*25*open,w,ph-40,39,m?(j===1?'#33483b':'#506457'):j===1?'#edf1e9':'#d7dfd2',edge,1.5))
 }
 shadow(64,31,()=>box(-485,-ph/2,970,ph,40,col,edge,1.3),.2)
 let prompt=prompts[i],w=measure(prompt,34,'I400',-.65)+80
 layer(427,-184,1,0,out(.27,.61,u),()=>{
 box(-w,-47,w,94,[28,28,8,28],soft)
 txt(prompt,-w+40,12,34,fg,'I400',-.65)
 })
 let bounce=pop(.49,1.08,u)
 layer(-392,-39,bounce,.5*(1-bounce),1,()=>{circle(0,0,37,soft);sparkle(-18,-18,36,m?mint:forest)})
 function line(s,y,delay,z=35,f='I400',col=fg,ls=-.8){
 let k=out(delay,delay+.54,u)
 layer(-319,y+24*(1-k),1,0,k,()=>txt(s,0,0,z,col,f,ls))
 }
 if(i===0){
 line('Saturday',-25,.68,40,'J700',forest,-1.4)
 line('Explore Fushimi Inari\u2019s red gates.',36,.92)
 line('Sunday',133,1.19,40,'J700',forest,-1.4)
 line('Visit the Arashiyama bamboo grove.',193,1.39)
 }else if(i===1){
 line('Ocha o kudasai.',-15,.67,56,'J600',forest,-2.3)
 line('“Tea, please.”',59,.98,40)
 box(-318,108,645*ease(.8,1.66,u),2,0,lineColor())
 line('Ocha means tea.',185,1.3,34,'I500',muted)
 }else{
 line('Rain on temple tiles',-18,.71,47,'J600',fg,-1.15)
 line('A bell rolls across the hills',76,1.14,47,'J600',fg,-1.15)
 line('Tea warms both my hands.',170,1.56,47,'J600',fg,-1.15)
 }
 function lineColor(){return '#dce0d7'}
 })
}
function sequence(){
 let leave=ease(21.29,22.03)
 layer(-1920*leave,0,1,0,1,()=>{
 for(let i=0;i<3;i++){
 let u=t-starts[i],progress=ease(0,.77,u)
 if(u<0||i<2&&t>=starts[i+1]+.77)continue
 g.save();box(0,0,1920,1080,0);g.clip();if(progress<1){g.beginPath();g.arc(i===0?1700:330,i===0?700:690,2060*progress,0,2*Math.PI);g.clip()}
 example(i,u);g.restore()
 }
 })
}
function signoff(){
 let p=ease(25.03,25.84)
 circle(960,540,1130*p,forest)
 if(t>25.31){
 let q=out(25.31,26.1)
 layer(0,-50*ease(25.74,26.56),1,0,q,()=>title(25.32,29,true))
 let f=out(25.97,26.8)
 layer(960,680+(1-f)*42,1,0,f,()=>mid('Your space to think.',0,0,49,sage,'J600',-1.85))
 }
}


function render(time){
 t=time
 g.resetTransform();g.lineCap=g.lineJoin='round'
 if(t<6.57){
  if(t>1.14){wallpaper();taskbar()}
  if(t<1.82)start()
 }
 if(t>2.31&&t<8.95)browser()
 if(t>=21.28&&t<25.98)browser(true)
 if(t>8.15&&t<22.05&&typeof sequence==='function')sequence()
 if(t>25&&typeof signoff==='function')signoff()
}
let [cmd,...args]=process.argv.slice(2)
if(cmd==='video'){
 let begin=Number(args[0]||0),end=Number(args[1]||1680)
 let proc=spawn(ffmpeg.path,['-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','1920x1080','-framerate','60','-i','pipe:0','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','veryfast','-crf','15','-threads','3','-an',args[2]||'visual.mp4'],{stdio:['pipe','inherit','inherit']})
 let done=once(proc,'exit'),start=Date.now()
 for(let i=begin;i<end;i++){
 render(i/60)
 if(!proc.stdin.write(Buffer.from(canvas.data())))await once(proc.stdin,'drain')
 if(i%60===59)console.log(i+1,Math.round((Date.now()-start)/100)/10,'seconds')
 }
 proc.stdin.end();console.log(await done)
}else if(cmd==='sheet'){
 let cols=3,sh=createCanvas(540*cols,304*Math.ceil(args.length/cols)),ctx=sh.getContext('2d')
 for(let [i,v] of args.entries()){render(+v);ctx.drawImage(canvas,i%cols*540,Math.floor(i/cols)*304,540,304)}
 fs.writeFileSync('sheet.jpg',sh.toBuffer('image/jpeg',93))
}else for(let v of args){render(+v);fs.writeFileSync('still'+v+'.png',canvas.toBuffer('image/png'))}




