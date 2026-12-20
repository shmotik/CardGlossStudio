"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const catalog={
 gloss:[['holo','Голографик'],['glitch','Глич'],['shards','Битое стекло'],['stars','Крупные звёзды'],['tinyStars','Мелкие звёзды'],['squares','Мелкие квадраты'],['firework','Фейерверк'],['sequins','Пайетки'],['snow','Снежинки'],['gloss','Обычный глянец'],['cat','Кошачий глаз']],
 matte:[['brush','Мазки'],['matte','Обычная матовая'],['grid','Мелкие квадраты'],['bigGrid','Большие квадраты'],['frost','Мороз'],['stripes','Полосы'],['flowers','Цветы'],['leaves','Осенние листья'],['glass','Битое стекло'],['metal','Металл'],['linen','Холст'],['leather','Кожа'],['sugar','Новый сахар'],['oldSugar','Старый сахар']]
};
const state={mode:'normal',cat:'gloss',effect:'holo',side:'front',orient:'portrait',x:-6,y:-12,tx:-6,ty:-12,auto:false,compare:false,edge:'none',stage:'#101523',images:{},names:{},flip:false,motion:false,dirty:true,baseX:-6,baseY:-12,hoverX:0,hoverY:0};
const front=$('#front'),back=$('#back'),stage=$('#stage'),card=$('#card');
/* Build the four rounded corners from short, depth-spanning tangent facets. */
function buildCardCorners(){
 const radius=parseFloat(getComputedStyle(card).getPropertyValue('--card-radius'))||10;
 const pieces=10,step=Math.PI/2/pieces;
 const corners=[[false,false,Math.PI],[true,false,Math.PI*1.5],[true,true,0],[false,true,Math.PI/2]];
 const fragment=document.createDocumentFragment();
 for(const [right,bottom,start] of corners){
  for(let i=0;i<pieces;i++){
   const a=start+i*step,b=a+step;
   const x1=radius*Math.cos(a),y1=radius*Math.sin(a),x2=radius*Math.cos(b),y2=radius*Math.sin(b);
   const x=(x1+x2)/2,y=(y1+y2)/2;
   const facet=document.createElement('span');
   facet.className='card-corner-facet';
   facet.setAttribute('aria-hidden','true');
   facet.style.left=right?'calc(100% - '+(radius-x)+'px)':(radius+x)+'px';
   facet.style.top=bottom?'calc(100% - '+(radius-y)+'px)':(radius+y)+'px';
   facet.style.width=(Math.hypot(x2-x1,y2-y1)+0.05)+'px';
   facet.style.setProperty('--facet-angle',Math.atan2(y2-y1,x2-x1)+'rad');
   fragment.append(facet);
  }
 }
 card.append(fragment);
}
buildCardCorners();

let demo=new Image();demo.onload=()=>state.dirty=true;demo.src='demo.webp';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rnd(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function mk(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
const masks=new Map();
function star(c,x,y,r,n=5,inner=.43){c.beginPath();for(let i=0;i<2*n;i++){let a=i*Math.PI/n-Math.PI/2,rr=i%2?r*inner:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
function mask(kind,w,h){const key=kind+w+'x'+h;if(masks.has(key))return masks.get(key);let c=mk(w,h),g=c.getContext('2d'),r=rnd(138),s=w/600;
 const line=(x,y,x2,y2,ww=1,a=.5)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=ww;g.stroke()};
 const dots=(n,size,alpha)=>{for(let i=0;i<n;i++){let q=(r()*.8+.2)*size*s;g.fillStyle='rgba(255,255,255,'+(r()*alpha)+')';g.fillRect(r()*w,r()*h,q,q)}};
 const grid=(step,ww)=>{for(let x=0;x<w;x+=step*s)line(x,0,x,h,ww*s,.8);for(let y=0;y<h;y+=step*s)line(0,y,w,y,ww*s,.8)};
 const poly=(cx,cy,rad,n)=>{g.beginPath();for(let j=0;j<n;j++){let a=j*Math.PI*2/n+r()*.4,rr=rad*(.5+r()*.6);g.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}g.closePath()};
 g.fillStyle='white';g.strokeStyle='white';
 switch(kind){
 case'holo':for(let x=0;x<w;x+=2.6*s)line(x,0,x,h,(.4+r()*2)*s,.15+r()*.65);dots(3000,1.8,.4);break;
 case'glitch':case'shards':case'glass':{let step=kind==='glass'?75:kind==='glitch'?36:49;for(let y=0;y<h;y+=step*s)for(let x=0;x<w;x+=step*s){let xx=x+r()*step*s,yy=y+r()*step*s;poly(xx,yy,(kind==='glass'?44:14+r()*18)*s,3+Math.floor(r()*3));g.fillStyle='rgba(255,255,255,'+(.15+r()*.83)+')';g.fill();if(kind==='glass'){g.strokeStyle='#fff7';g.stroke()}}break}
 case'stars':case'tinyStars':case'snow':{let step=kind==='stars'?92:kind==='snow'?61:37;for(let y=0;y<h;y+=step*s)for(let x=0;x<w;x+=step*s){let xx=x+r()*step*s,yy=y+r()*step*s,rr=(step*.16+r()*step*.2)*s;g.globalAlpha=.35+r()*.65;if(kind==='snow'){for(let j=0;j<6;j++){let a=j*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);line(xx,yy,xx+dx*rr,yy+dy*rr,1.8*s,1);for(let p of [-1,1])line(xx+dx*rr*.62,yy+dy*rr*.62,xx+Math.cos(a+p*.55)*rr*.63,yy+Math.sin(a+p*.55)*rr*.63,1.4*s,1)}}else{star(g,xx,yy,rr);g.fillStyle='white';g.fill()}}g.globalAlpha=1;break}
 case'squares':for(let y=0;y<h;y+=30*s)for(let x=0;x<w;x+=30*s){g.fillStyle='rgba(255,255,255,'+(.2+r()*.8)+')';g.fillRect(x+4*s,y+4*s,15*s,15*s)}break;
 case'firework':for(let i=0;i<32;i++){let x=r()*w,y=r()*h,rr=(20+r()*75)*s;for(let j=0;j<32;j++){let a=j*Math.PI/16,rad=rr*(.3+r()*.7);line(x+Math.cos(a)*rr*.14,y+Math.sin(a)*rr*.14,x+Math.cos(a)*rad,y+Math.sin(a)*rad,1.2*s,.45+r()*.5)}}break;
 case'sequins':for(let i=0;i<320;i++){let x=r()*w,y=r()*h,rr=(3+r()*8)*s;g.beginPath();g.arc(x,y,rr,0,Math.PI*2);g.fillStyle='rgba(255,255,255,'+(.2+r()*.6)+')';g.fill();g.strokeStyle='#fff';g.lineWidth=.9*s;g.stroke()}break;
 case'grid':grid(23,1.1);dots(14000,1.6,.38);break;case'bigGrid':grid(105,2.4);dots(13000,2,.4);break;
 case'frost':for(let i=0;i<40;i++){let x=r()*w;for(let j=0;j<80;j++){let y=r()*h;line(x+(r()-.5)*12*s,y,x+(r()-.5)*22*s,y-9*s,1.4*s,.3+r()*.5)}}dots(12000,2,.35);break;
 case'stripes':for(let x=0;x<w;x+=33*s){g.fillStyle='#fff7';g.fillRect(x,0,3.8*s,h)}dots(9000,1.5,.4);break;
 case'brush':for(let i=0;i<36;i++){g.beginPath();g.ellipse(w*.1,h*.7,(80+i*20)*s,(190+i*22)*s,-.45,0,Math.PI*2);g.lineWidth=4*s;g.strokeStyle='#fff7';g.stroke()}dots(5000,1.5,.4);break;
 case'flowers':case'leaves':for(let i=0;i<70;i++){let x=r()*w,y=r()*h,rr=(9+r()*12)*s;g.save();g.translate(x,y);g.rotate(r()*6.28);g.strokeStyle='#fffc';g.lineWidth=1.5*s;if(kind==='flowers'){for(let j=0;j<5;j++){g.rotate(Math.PI*2/5);g.beginPath();g.ellipse(rr*.6,0,rr,.45*rr,0,0,6.28);g.stroke()}}else{g.beginPath();g.ellipse(0,0,rr,rr*.37,0,0,6.28);g.stroke();line(-rr,0,rr,0,1.2*s,.8);for(let j=-2;j<3;j++){line(j*rr*.24,0,(j+.6)*rr*.24,-rr*.29,1*s,.8);line(j*rr*.24,0,(j+.6)*rr*.24,rr*.29,1*s,.8)}}g.restore()}break;
 case'metal':for(let i=-h;i<w;i+=3.8*s)line(i,0,i+h*.7,h,.9*s,.25+r()*.6);break;
 case'linen':grid(5.5,.7);dots(12000,2,.4);break;
 case'leather':for(let i=0;i<2200;i++){let x=r()*w,y=r()*h;g.beginPath();g.arc(x,y,(1+r()*3)*s,r()*3,r()*3+3);g.strokeStyle='#fff7';g.lineWidth=.9*s;g.stroke()}break;
 case'sugar':dots(40000,2.2,.9);break;case'oldSugar':dots(26000,3.7,.85);break;case'matte':dots(26000,1.7,.6);break;
 }
 masks.set(key,c);return c;
}
function cover(g,img,w,h){let k=Math.max(w/img.width,h/img.height),iw=img.width*k,ih=img.height*k;g.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih)}
function fallback(g,w,h,variant=0){let grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,variant?'#703b52':'#0d213c');grad.addColorStop(.55,variant?'#2e2345':'#214d61');grad.addColorStop(1,'#0c1527');g.fillStyle=grad;g.fillRect(0,0,w,h);const r=rnd(variant?30:12);for(let i=0;i<190;i++){g.fillStyle='rgba(240,230,177,'+r()*.8+')';g.beginPath();g.arc(r()*w,r()*h,r()*2.2,0,Math.PI*2);g.fill()}let unit=Math.min(w,h);g.translate(w/2,h/2);for(let j=0;j<5;j++){g.strokeStyle='rgba(235,209,148,'+(.7-j*.1)+')';g.lineWidth=1.8;g.beginPath();g.arc(0,0,unit*(.16+j*.05),0,Math.PI*2);g.stroke()}g.strokeStyle='#ebd49b';g.lineWidth=2;for(let i=0;i<8;i++){g.rotate(Math.PI/4);g.beginPath();g.ellipse(0,unit*.1,unit*.055,unit*.22,0,0,Math.PI*2);g.stroke()}g.font='600 '+unit*.066+'px Georgia';g.textAlign='center';g.fillStyle='#fff0c8';g.fillText(variant?'LUNAR':'AURORA',0,unit*.51);g.font=unit*.023+'px sans-serif';g.fillText('CARD GLOSS STUDIO',0,unit*.58);g.translate(-w/2,-h/2);g.strokeStyle='#ead197';g.strokeRect(16,16,w-32,h-32);g.strokeRect(23,23,w-46,h-46)}
const overlay=mk(600,840);
function finish(g,w,h,kind,strength,x,y,light){if(kind==='none'||strength<=0)return;let isMat=catalog.matte.some(v=>v[0]===kind);let sx=.5-y/90,sy=.5+x/75,angle=(x-y)*2,alpha=strength*light;
 g.save();g.globalCompositeOperation='screen';
 if(isMat){g.fillStyle='rgba(190,205,220,'+(.085*strength)+')';g.fillRect(0,0,w,h);g.globalAlpha=alpha*.72;g.drawImage(mask(kind,w,h),0,0);g.globalAlpha=1;let grad=g.createRadialGradient(w*sx,h*sy,0,w*sx,h*sy,w*.75);grad.addColorStop(0,'rgba(255,255,255,'+(.26*alpha)+')');grad.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=grad;g.fillRect(0,0,w,h);
 }else{
 let rainbow=kind!=='gloss'&&kind!=='cat';let cx=w*sx,cy=h*sy;let grad=g.createLinearGradient(cx-w*.64,cy-h*.3,cx+w*.64,cy+h*.3);
 if(rainbow){for(let i=0;i<=7;i++){let hue=(i*52+angle+360)%360;grad.addColorStop(i/7,'hsla('+hue+',100%,58%,'+(i%3===0?.85:.96)+')')}overlay.width=w;overlay.height=h;let o=overlay.getContext('2d');o.fillStyle=grad;o.fillRect(0,0,w,h);o.globalCompositeOperation='destination-in';o.drawImage(mask(kind,w,h),0,0);o.globalCompositeOperation='source-over';g.globalAlpha=alpha*.91;g.drawImage(overlay,0,0);g.globalAlpha=1;if(kind==='holo'){g.globalAlpha=alpha*.25;g.fillStyle=grad;g.fillRect(0,0,w,h);g.globalAlpha=1}}
 let shine=g.createLinearGradient(cx-w*.55,cy-h*.55,cx+w*.55,cy+h*.55);shine.addColorStop(0,'#ffffff00');shine.addColorStop(.39,'#ffffff00');shine.addColorStop(.49,'rgba(255,255,255,'+(alpha*(kind==='cat'?.82:.5))+')');shine.addColorStop(.52,'rgba(255,255,255,'+(alpha*.2)+')');shine.addColorStop(.66,'#ffffff00');shine.addColorStop(1,'#ffffff00');g.fillStyle=shine;g.fillRect(0,0,w,h);
 let spot=g.createRadialGradient(cx,cy,0,cx,cy,w*.57);spot.addColorStop(0,'rgba(255,255,255,'+(alpha*.33)+')');spot.addColorStop(.5,'rgba(255,255,255,'+(alpha*.08)+')');spot.addColorStop(1,'#ffffff00');g.fillStyle=spot;g.fillRect(0,0,w,h)
 }g.restore();
}
const wrapDeg=n=>((n+180)%360+360)%360-180;
const near=(now,wanted)=>now+wrapDeg(wanted-now);
const rad=n=>n*Math.PI/180;
function setView(k){
 state.auto=false;state.motion=false;$('#motion').classList.remove('active');
 state.baseX=near(state.x,state.mode==='flip'?(k==='frame2'?22:-22):-6);state.baseY=near(state.y,k==='back'?168:-12);
 state.hoverX=state.hoverY=0;state.tx=state.baseX;state.ty=state.baseY;state.dirty=true;updateButtons()
}
function renderFace(c,isBack){
 let w=c.width,h=c.height,g=c.getContext('2d');g.clearRect(0,0,w,h);
 let material=$('#material').value,transparent=material==='clear',opacity=1-Number($('#transparency').value)/100;
 let img=state.images[isBack?'back':'front'];g.save();if(transparent)g.globalAlpha=opacity;
 if(img)cover(g,img,w,h);else if(!isBack&&demo.complete&&demo.naturalWidth)cover(g,demo,w,h);else if(!(transparent&&isBack))fallback(g,w,h,isBack?1:0);g.restore();
 if(!isBack&&state.mode==='flip'){let threshold=Number($('#transition').value)/100;let blend=clamp(.5+(Math.sin(rad(state.x))*2.6)*(1+threshold*7),0,1);g.save();g.globalAlpha=blend*(transparent?opacity:1);if(state.images.frame2)cover(g,state.images.frame2,w,h);else fallback(g,w,h,1);g.restore();g.save();g.fillStyle='rgba(255,255,255,.055)';for(let i=0;i<w;i+=5)g.fillRect(i,0,1,h);g.restore()}
 if(!isBack&&$('#layers').checked&&state.images.layer){let depth=+$('#depth').value/100;g.save();g.globalAlpha=+$('#layerOpacity').value/100;g.translate(Math.sin(rad(state.y))*w*.075*depth,-Math.sin(rad(state.x))*h*.075*depth);cover(g,state.images.layer,w,h);g.restore()}
 let kind=state.compare?'none':state.mode==='flip'?($('#flipHolo').checked?'holo':'none'):state.effect;let rx=Math.sin(rad(state.x))*45,ry=Math.sin(rad(state.y))*45;
 if(!isBack||$('#both').checked)finish(g,w,h,kind,+$('#strength').value/100,rx,ry,+$('#light').value/100);
 if(state.edge!=='none'){g.strokeStyle={gold:'#d5b05c',silver:'#d9e3eb',black:'#121318'}[state.edge];g.lineWidth=13;g.strokeRect(5,5,w-10,h-10)}
 if(isBack){let m=$('#magnet').value;if(material==='magnetic'&&m==='none')m='full';if(m!=='none'){g.save();let grad=g.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#41474c');grad.addColorStop(.55,'#1b2024');grad.addColorStop(1,'#515961');g.fillStyle=grad;g.strokeStyle='#7b8084';g.lineWidth=2;g.shadowColor='#0009';g.shadowBlur=8;if(m==='disc'){g.beginPath();g.arc(w/2,h/2,Math.min(w,h)*.15,0,6.283);g.fill();g.stroke()}else{let margin=m==='full'?16:w*.13,hh=m==='full'?h-32:h*.15;g.fillRect(margin,(h-hh)/2,w-margin*2,hh);g.strokeRect(margin,(h-hh)/2,w-margin*2,hh)}g.restore()}}
 else{let d=$('#decor').value;if(d!=='none'){g.save();let gold=g.createLinearGradient(0,0,w,h);gold.addColorStop(0,'#a97b37');gold.addColorStop(.45,'#fff4bf');gold.addColorStop(1,'#9b6828');g.strokeStyle=gold;g.fillStyle=gold;g.lineWidth=8;
 if(d==='foil'){g.strokeRect(20,20,w-40,h-40)}else for(let [x,y,sx,sy] of [[15,15,1,1],[w-15,15,-1,1],[15,h-15,1,-1],[w-15,h-15,-1,-1]]){if(d==='corners'){g.beginPath();g.moveTo(x,y+sy*60);g.lineTo(x,y);g.lineTo(x+sx*60,y);g.lineWidth=14;g.stroke()}else{let r=15;g.beginPath();g.arc(x+sx*15,y+sy*15,r,0,6.283);g.fill();g.fillStyle='#fff';star(g,x+sx*15,y+sy*15,r*.65,4,.28);g.fill();g.fillStyle=gold}}g.restore()}}
}
function draw(){
 let a=wrapDeg(state.x),b=wrapDeg(state.y),rear=Math.cos(rad(a))*Math.cos(rad(b))<0;
 let side=rear?'back':state.mode==='flip'&&Math.sin(rad(a))>0?'frame2':'front';
 if(state.side!==side){state.side=side;updateButtons()}
 renderFace(front,false);renderFace(back,true);
 $('#angle').textContent=Math.round(a)+'° / '+Math.round(b)+'°';
 card.style.transform='rotateX('+state.x+'deg) rotateY('+state.y+'deg)';
 let material=$('#material').value,thick=+$('#thickness').value;
 card.style.setProperty('--half',Math.max(1,thick*.33)+'px');
 card.classList.toggle('transparent',material==='clear');card.classList.toggle('layered',material==='layered'||$('#layers').checked);
 state.dirty=false
}
function updateButtons(){ $$('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===state.mode));$$('[data-orient]').forEach(b=>b.classList.toggle('active',b.dataset.orient===state.orient));$$('[data-cat]').forEach(b=>b.classList.toggle('active',b.dataset.cat===state.cat));$$('[data-edge]').forEach(b=>b.classList.toggle('active',b.dataset.edge===state.edge));$$('[data-side]').forEach(b=>b.classList.toggle('active',b.dataset.side===state.side));$('#auto').classList.toggle('active',state.auto);$('#auto').textContent=state.auto?'Ⅱ Авто':'▶ Авто';$('#compare').classList.toggle('active',state.compare);$('#compare').textContent=state.compare?'Вернуть покрытие':'Без покрытия';$('#current').textContent=state.compare?'Без покрытия':state.mode==='flip'?'Лентикулярная карта':catalog[state.cat].find(x=>x[0]===state.effect)?.[1]||'Без покрытия';}
function buildPatterns(){let el=$('#patterns');el.innerHTML='';for(let [id,name] of catalog[state.cat]){let b=document.createElement('button');b.className='pattern'+(state.effect===id?' active':'');let c=mk(90,90),g=c.getContext('2d');let base=g.createLinearGradient(0,0,90,90);base.addColorStop(0,'#1d344c');base.addColorStop(1,'#526174');g.fillStyle=base;g.fillRect(0,0,90,90);finish(g,90,90,id,1,-9,-9,1);let t=document.createElement('span');t.textContent=name;b.append(c,t);b.onclick=()=>{state.effect=id;state.compare=false;buildPatterns();updateButtons();state.dirty=true};el.append(b)}}
function buildUploads(){for(let [el,keys] of [[$('#uploadGrid'),state.mode==='flip'?['front','frame2','back']:['front','back']],[$('#layerUpload'),['layer']]]){el.classList.toggle('three',keys.length===3);el.innerHTML='';for(let key of keys){let label=document.createElement('label');label.className='upload';let thumb=state.images[key]?document.createElement('img'):document.createElement('div');thumb.className='thumb';if(state.images[key])thumb.src=state.images[key].src;else thumb.textContent='+';let tx=document.createElement('div');let title=document.createElement('strong');title.textContent=key==='layer'?'Верхний слой':key==='back'?'Оборот':key==='frame2'?'Кадр 2':state.mode==='flip'?'Кадр 1':'Лицевая';let sub=document.createElement('small');sub.textContent=state.names[key]||'Загрузить';tx.append(title,sub);let input=document.createElement('input');input.type='file';input.accept='image/*';input.setAttribute('aria-label','Загрузить: '+title.textContent);const receive=file=>{if(!file||!file.type.startsWith('image/'))return;let img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{if(state.images[key])URL.revokeObjectURL(state.images[key].src);state.images[key]=img;state.names[key]=file.name;if(key!=='layer')setView(key);state.dirty=true;buildUploads();updateButtons()};img.onerror=()=>{URL.revokeObjectURL(url);alert('Не удалось открыть изображение. Попробуйте PNG или JPG.')};img.src=url};input.onchange=()=>receive(input.files[0]);label.ondragover=e=>{e.preventDefault();label.style.borderColor='#b6f3df'};label.ondragleave=()=>label.style.borderColor='';label.ondrop=e=>{e.preventDefault();label.style.borderColor='';receive(e.dataTransfer.files[0])};label.append(thumb,tx,input);el.append(label)}}}
function sides(){let el=$('#sides');el.innerHTML='';for(let [k,n] of state.mode==='flip'?[['front','Кадр 1'],['frame2','Кадр 2'],['back','Оборот']]:[['front','Лицевая'],['back','Оборот']]){let b=document.createElement('button');b.dataset.side=k;b.textContent=n;b.onclick=()=>{setView(k)};el.append(b)}updateButtons()}
function mode(m){state.mode=m;setView('front');state.compare=false;$('#normalControls').hidden=m==='flip';$('#flipControls').hidden=m!=='flip';$('#finishTitle').textContent=m==='flip'?'Настройка перелива':'Покрытие';buildUploads();sides();state.dirty=true}
$$('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode));$$('[data-cat]').forEach(b=>b.onclick=()=>{state.cat=b.dataset.cat;state.effect=catalog[state.cat][0][0];state.compare=false;buildPatterns();updateButtons();state.dirty=true});
$$('[data-orient]').forEach(b=>b.onclick=()=>{state.orient=b.dataset.orient;let l=state.orient==='landscape';[front,back].forEach(c=>{c.width=l?840:600;c.height=l?600:840});card.classList.toggle('landscape',l);updateButtons();state.dirty=true});
$$('[data-edge]').forEach(b=>b.onclick=()=>{state.edge=b.dataset.edge;updateButtons();state.dirty=true});
$$('[data-bg]').forEach(b=>b.onclick=()=>{$$('[data-bg]').forEach(x=>x.classList.toggle('chosen',x===b));stage.style.background=b.dataset.bg});
$('#compare').onclick=()=>{state.compare=!state.compare;state.dirty=true;updateButtons()};
$('#auto').onclick=()=>{state.auto=!state.auto;state.baseX=state.x;state.baseY=state.y;state.tx=state.x;state.ty=state.y;state.hoverX=state.hoverY=0;autoStart=performance.now();updateButtons()};$('#center').onclick=()=>{setView('front')};
for(let k of ['strength','light','transition'])$('#'+k).oninput=()=>{$('#'+(k==='transition'?'transitionValue':k+'Val')).textContent=$('#'+k).value+'%';state.dirty=true};
for(let k of ['both','flipHolo'])$('#'+k).onchange=()=>state.dirty=true;
let dragging=false,lastX=0,lastY=0,anchorX=null,anchorY=null,activePointer=null,autoStart=0;
function hover(e){let r=stage.getBoundingClientRect();if(anchorX===null){anchorX=r.left+r.width/2;anchorY=r.top+r.height/2}
 state.hoverX=clamp(-(e.clientY-anchorY)/Math.max(80,r.height*.5)*26,-27,27);state.hoverY=clamp((e.clientX-anchorX)/Math.max(80,r.width*.5)*30,-35,35);
 state.tx=state.baseX+state.hoverX;state.ty=state.baseY+state.hoverY
}
stage.addEventListener('pointerdown',e=>{if(activePointer!==null||e.button!==0)return;e.preventDefault();dragging=true;activePointer=e.pointerId;state.auto=false;state.motion=false;$('#motion').classList.remove('active');
 state.baseX=state.x;state.baseY=state.y;state.tx=state.x;state.ty=state.y;state.hoverX=state.hoverY=0;lastX=e.clientX;lastY=e.clientY;stage.setPointerCapture(e.pointerId);updateButtons()});
stage.addEventListener('pointermove',e=>{if(dragging&&e.pointerId===activePointer){let r=stage.getBoundingClientRect(),k=Math.max(.65,180/(r.width*.62));state.baseX-=(e.clientY-lastY)*k;state.baseY+=(e.clientX-lastX)*k;lastX=e.clientX;lastY=e.clientY;state.tx=state.baseX;state.ty=state.baseY}else if(!dragging&&e.pointerType==='mouse'&&!state.auto&&!state.motion)hover(e)});
function release(e){if(e.pointerId!==activePointer)return;dragging=false;activePointer=null;anchorX=e.clientX;anchorY=e.clientY;state.hoverX=state.hoverY=0}
stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);stage.addEventListener('lostpointercapture',release);
stage.addEventListener('pointerleave',()=>{if(!dragging&&!state.auto&&!state.motion){anchorX=anchorY=null;state.hoverX=state.hoverY=0;state.tx=state.baseX;state.ty=state.baseY}});
stage.addEventListener('keydown',e=>{const d={ArrowLeft:[0,-15],ArrowRight:[0,15],ArrowUp:[-15,0],ArrowDown:[15,0]}[e.key];if(d){e.preventDefault();state.auto=false;state.baseX+=d[0];state.baseY+=d[1];state.tx=state.baseX;state.ty=state.baseY;updateButtons()}});stage.tabIndex=0;
$('#motion').onclick=async()=>{if(!window.DeviceOrientationEvent){alert('На этом устройстве датчик наклона недоступен. Используйте мышь или палец.');return}if(!state.motion&&typeof DeviceOrientationEvent.requestPermission==='function'){try{if(await DeviceOrientationEvent.requestPermission()!=='granted')return}catch{return}}state.motion=!state.motion;$('#motion').classList.toggle('active',state.motion)};
window.addEventListener('deviceorientation',e=>{if(!state.motion||state.auto||dragging||e.beta===null)return;state.tx=state.baseX+clamp((e.beta-45)*.7,-28,28);state.ty=state.baseY+clamp(e.gamma*.8,-35,35)});
$('#export').onclick=()=>{draw();let a=document.createElement('a');a.download='card-gloss-'+(state.side==='back'?'back':'front')+'.png';a.href=(state.side==='back'?back:front).toDataURL('image/png');a.click()};
$('#reset').onclick=()=>{if(Object.keys(state.images).length&&!confirm('Удалить все загруженные макеты и сбросить настройки?'))return;for(let img of Object.values(state.images))URL.revokeObjectURL(img.src);state.images={};state.names={};state.cat='gloss';state.effect='holo';state.auto=false;state.edge='none';state.compare=false;$('#strength').value=75;$('#light').value=70;$('#transition').value=70;for(let k of ['strength','light','transition'])$('#'+k).oninput();$('#both').checked=true;$('#flipHolo').checked=false;$$('[data-orient]')[0].click();$$('[data-bg]')[0].click();mode('normal');for(let [k,v] of Object.entries({material:'paper',magnet:'none',decor:'none',thickness:8,transparency:45,depth:45,layerOpacity:100})){$('#'+k).value=v}$('#layers').checked=false;updateConstruction();buildPatterns();updateButtons()};
let lastDraw=0;function loop(t){if(state.auto){let elapsed=t-autoStart;state.tx=state.baseX+Math.sin(elapsed/1100)*28;state.ty=state.baseY+elapsed*.055}let delta=Math.abs(state.x-state.tx)+Math.abs(state.y-state.ty);if(delta>.025){let smooth=dragging?.42:.20;state.x+=(state.tx-state.x)*smooth;state.y+=(state.ty-state.y)*smooth;state.dirty=true}if(state.dirty&&t-lastDraw>25){draw();lastDraw=t}requestAnimationFrame(loop)}
// Укажите HTTPS-адрес вашего Telegram Worker после его настройки. Токен бота здесь не нужен.
const ORDER_API_URL = '';
const selectedText=id=>{let el=$('#'+id);return el.options[el.selectedIndex].textContent};
function updateConstruction(){
 $('#clearOptions').hidden=$('#material').value!=='clear';$('#layerOptions').hidden=!$('#layers').checked;
 for(let k of ['transparency','depth','layerOpacity'])$('#'+k+'Val').textContent=$('#'+k).value+'%';
 $('#thicknessVal').textContent=(+$('#thickness').value/10).toFixed(1).replace('.',',')+' мм';
 state.dirty=true;refreshOrder()
}
for(let id of ['material','magnet','decor','layers','transparency','thickness','depth','layerOpacity'])$('#'+id).addEventListener('input',()=>{if(id==='material'&&$('#material').value==='layered')$('#layers').checked=true;updateConstruction()});
function orderSpec(){
 let coverage=state.compare?'Без покрытия':state.mode==='flip'?($('#flipHolo').checked?'Переливашка с голографиком':'Переливашка без голографика'):catalog[state.cat].find(x=>x[0]===state.effect)?.[1]||'Без покрытия';
 return {type:state.mode==='flip'?'Переливашка':'Обычная карта',orientation:state.orient==='portrait'?'Вертикальная':'Горизонтальная',base:selectedText('material'),lamination:coverage,laminationBack:$('#both').checked?'Да':'Нет',intensity:$('#strength').value+'%',light:$('#light').value+'%',edge:{none:'Без канта',gold:'Золото',silver:'Серебро',black:'Чёрный'}[state.edge],thickness:$('#thicknessVal').textContent,magnet:$('#material').value==='magnetic'&&$('#magnet').value==='none'?'Магнитная подложка':selectedText('magnet'),decor:selectedText('decor'),transparency:$('#material').value==='clear'?$('#transparency').value+'%':'Не применяется',layer:$('#layers').checked?('Да, глубина '+$('#depth').value+'%, непрозрачность '+$('#layerOpacity').value+'%'):'Нет',transition:state.mode==='flip'?$('#transition').value+'%':'Не применяется'}
}
function refreshOrder(){let d=orderSpec();$('#orderSummary').textContent=[d.type,d.base,d.lamination,d.edge,d.magnet==='Не нужен'?'':d.magnet,d.decor==='Без декора'?'':d.decor,d.layer==='Нет'?'':'Доп. слой'].filter(Boolean).join(' · ')}
document.addEventListener('click',()=>setTimeout(refreshOrder,0));document.addEventListener('input',()=>refreshOrder());
const orderLabels={type:'Тип',orientation:'Ориентация',base:'Основа',lamination:'Покрытие',laminationBack:'На обороте',intensity:'Интенсивность визуализации',light:'Подсветка',edge:'Кант',thickness:'Толщина',magnet:'Магнит',decor:'Декор',transparency:'Прозрачность',layer:'Слои',transition:'Переход'};
function orderText(o){return ['Заявка на изготовление карт','Имя: '+o.customer,'Контакт: '+o.contact,'Количество: '+o.quantity,'Размер: '+(o.size||'уточнить'),...Object.entries(o.spec).map(([k,v])=>orderLabels[k]+': '+v),'Макеты: '+(Object.keys(o.assets||{}).map(k=>o.assets[k].name).join(', ')||'не загружены'),'Пожелания: '+(o.comment||'—'),'Цена и конечный вид согласуются отдельно.'].join('\n')}
function basicOrder(){return {schema:1,customer:$('#customer').value.trim(),contact:$('#contact').value.trim(),quantity:+$('#quantity').value,size:$('#size').value.trim(),comment:$('#comment').value.trim(),spec:orderSpec(),assets:Object.fromEntries(Object.keys(state.images).filter(k=>(k!=='layer'||$('#layers').checked)&&(k!=='frame2'||state.mode==='flip')).map(k=>[k,{name:state.names[k]}]))}}
function checkOrder(){if(!$('#orderForm').reportValidity())return false;if(!$('#customer').value.trim()||!$('#contact').value.trim()){$('#orderStatus').textContent='Укажите имя и контакт.';return false}if(!state.images.front){$('#orderStatus').textContent='Загрузите свой лицевой макет. Демо-карта не предназначена для заказа.';return false}if(state.mode==='flip'&&!state.images.frame2){$('#orderStatus').textContent='Загрузите оба кадра переливашки.';return false}if($('#layers').checked&&!state.images.layer){$('#orderStatus').textContent='Загрузите изображение дополнительного слоя.';return false}return true}
async function fileData(url){let blob=await (await fetch(url)).blob();return new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(blob)})}
async function fullOrder(){let o=basicOrder();for(let key of Object.keys(o.assets))o.assets[key].data=await fileData(state.images[key].src);draw();o.preview={front:front.toDataURL('image/png'),back:back.toDataURL('image/png')};return o}
function downloadJson(o){let u=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=u;a.download='card-gloss-order.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
async function downloadDraft(){if(!checkOrder())return;try{downloadJson(await fullOrder());$('#orderStatus').textContent='Заявка скачана. Отправьте JSON мастеру — в нём сохранены настройки, оригиналы и превью.'}catch(err){$('#orderStatus').textContent='Не удалось подготовить файл. Попробуйте ещё раз.'}}
$('#downloadOrder').onclick=downloadDraft;
$('#shareOrder').onclick=()=>{if(!checkOrder())return;let text=orderText(basicOrder());window.open('https://t.me/share/url?url=&text='+encodeURIComponent(text),'_blank','noopener,noreferrer');$('#orderStatus').textContent='Выберите чат в Telegram. Макеты нужно приложить отдельно или отправить JSON.'};
$('#orderForm').onsubmit=async e=>{e.preventDefault();if(!checkOrder())return;if(!ORDER_API_URL){await downloadDraft();return}let b=$('#submitOrder');b.disabled=true;$('#orderStatus').textContent='Отправляю заявку…';try{let o=await fullOrder();o.text=orderText(o);let r=await fetch(ORDER_API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});let j=await r.json();if(!r.ok||!j.ok)throw Error(j.error||'Ошибка сервера');$('#orderStatus').textContent='Заявка отправлена! Номер: '+j.id+'. Мастер свяжется с вами.'}catch(err){$('#orderStatus').textContent='Не удалось подтвердить отправку. '+err.message+' Можно скачать заявку и отправить вручную.'}finally{b.disabled=false}};
if(ORDER_API_URL){$('#submitOrder').textContent='Отправить заявку';$('#orderStatus').textContent='Заявка и макеты будут отправлены мастеру только после подтверждения.'}
updateConstruction();

buildPatterns();buildUploads();sides();requestAnimationFrame(loop);
