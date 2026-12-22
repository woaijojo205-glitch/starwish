// Logical canvas 720 × 960. Time is in seconds. No wall clock or network inside draw().
function makeScene(canvas, config, img) {
  // Rasterize each SVG once, even when 49 copies are drawn on the same frame.
  if(config.actor!=='upload'){
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=480;
    sprite.getContext('2d').drawImage(img,0,0,480,480);
    img=sprite;
  }
  const c=canvas.getContext('2d'), tau=Math.PI*2;
  const {cos,sin,PI}=Math;
  const palette={
    jade:['#092d2c','#020f1b','#94ffe0','#ffc967'],
    berry:['#5f172e','#200924','#ffb5b6','#ffcf75'],
    ice:['#213e70','#080e2b','#91ddff','#fff1b4']
  }[config.color];
  const [center,edge,mint,gold]=palette;
  const frames=[12,21,28,42,50,57,72,76,87,101,116];
  const {shape}=config;
  let spots=[],size=186,wire=[];
  const spot=(x,y)=>spots.push([x,y]);
  if(shape==='tree'){
    [1,2,3,4,1].forEach((n,j)=>{
      for(let i=0;i<n;i++)spot(360+(i-(n-1)/2)*151,157+144*j);
    });
    // The light cable hangs in the spaces between rows.
    wire=[[359,59],[272,200],[360,231],[494,220],[529,321],[376,377],
          [175,353],[111,489],[330,524],[593,486],[665,628],[484,672],
          [278,677],[62,634]];
  }else if(shape==='heart'){
    size=132;
    [[-1,1],[-1.5,-.5,.5,1.5],[-2,-1,0,1,2],[-1.5,-.5,.5,1.5],[-1,0,1],[-.5,.5],[0]]
      .forEach((row,j)=>row.forEach(x=>spot(360+121*x,167+96*j)));
    wire=[[360,155],[250,65],[118,77],[34,200],[25,370],[82,522],[309,805],[360,817],[411,805],
          [638,522],[695,370],[686,200],[602,77],[470,65],[360,155]];
  }else if(shape==='ring'){
    size=155;
    for(let i=0;i<12;i++){
      const a=tau*i/12;
      spot(360+247*sin(a),433-291*cos(a));
    }
    for(let i=0;i<=32;i++){
      const a=tau*i/32;
      wire.push([360+(324+9*cos(6*a))*sin(a),433-(367+9*cos(6*a))*cos(a)]);
    }
  }else{
    size=103;
    config.grid.forEach((on,i)=>{if(on)spot(78+i%7*94,160+94*Math.floor(i/7))});
  }
  let seed=23057;
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const dust=Array.from({length:410},()=>[random()*720,random()*960,random(),random()*tau]);
  function dot(x,y,r,col){
    c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function light(x,y,r,col,k=1){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(1,col+'00');
    c.save();c.globalAlpha*=k;dot(x,y,r,g);c.restore();
  }
  function star(x,y,r,col,n=4,angle=0) {
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<n*2;i++){
      const a=i*PI/n+angle-PI/2, l=i%2?r*(n===4?.27:.48):r;
      c.lineTo(x+l*cos(a),y+l*sin(a));
    }
    c.closePath();c.fill();
  }
  function line(points,col,w){
    c.beginPath();for(const p of points)c.lineTo(...p);
    c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  // Cache the fixed backdrop, fine pine needles and hanging ornaments.
  const bg=document.createElement('canvas');bg.width=canvas.width;bg.height=canvas.height;
  const scale=canvas.width/720;
  c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';
  c.fillStyle=edge;c.fillRect(0,0,720,960);
  light(360,414,620,center);light(360,509,358,mint,.08);
  for(const side of [0,1]){
    c.save();if(side){c.translate(720,0);c.scale(-1,1)}
    for(const [x,h,r] of [[64,127,18],[142,66,11],[210,31,6]]){
      line([[x,0],[x,h]],'#d9b769',1.2);dot(x,h,4,gold);
      dot(x,h+r,r,gold);dot(x,h+r,r-1.5,x===64?'#a32825':center);
      star(x,h+r,r*.77,'#ffe5a5');dot(x-r*.46,h+r*.56,r*.14,'#fff8ce');
    }
    for(let j=0;j<3;j++){
      c.save();c.translate(-12,10+j*8);c.rotate(j*.48-.16);
      for(let i=0;i<56-j*10;i++){
        const px=i*3,r=13+random()*23;
        for(const d of [-1,1])line([[px,0],[px+r,d*r*.55]],['#166050','#24755d','#449077','#0c423a'][i%4],2.5);
      }
      c.restore();
    }
    [[36,36],[55,50],[35,59]].forEach(([x,y])=>{dot(x,y,10,'#ac2021');dot(x-2,y-3,6,'#eb5234');dot(x-3,y-5,2,'#fff1ac')});
    c.restore();
  }
  bg.getContext('2d').drawImage(canvas,0,0);
  const cable=new Path2D();
  if(wire.length){
    cable.moveTo(...wire[0]);
    for(let i=1;i<wire.length-1;i++){
      const [x,y]=wire[i], [nx,ny]=wire[i+1];
      cable.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
    }
    cable.lineTo(...wire.at(-1));
  }
  const glow=document.createElement('canvas');
  glow.width=canvas.width;glow.height=canvas.height;
  const gc=glow.getContext('2d');
  gc.scale(scale,scale);gc.lineCap='round';gc.lineJoin='round';
  gc.shadowColor=mint;gc.shadowBlur=12*scale;
    for(const [width,color] of [[9,mint+'66'],[4,mint],[1.6,'#fffed4']]){
      gc.lineWidth=width;gc.strokeStyle=color;gc.stroke(cable);
    }
  function lights(t){
    c.drawImage(glow,0,0,720,960);
    const bulbs=[];
    wire.forEach(([x,y],i)=>{
      const p=wire[i-1]||wire[i],q=wire[i+1]||wire[i];
      bulbs.push([(6*x+p[0]+q[0])/8,(6*y+p[1]+q[1])/8]);
      if(i)bulbs.push([(p[0]+x)/2,(p[1]+y)/2]);
    });
    if(shape==='custom')spots.forEach(([x,y])=>bulbs.push([x+34,y+32]));
    bulbs.forEach(([x,y],i)=>{
      const r=(i%2?8:15)*(1+.18*sin(t*4+i));
      light(x,y,r*2.7,gold,.75);star(x,y,r,'#ffed89',5,.23*sin(i+t));star(x,y,r*.63,'#fffde5',5);
    });
    if(shape==='tree'||shape==='ring'){
      const r=41+3*sin(4*t);
      light(360,55,88,gold,.68);star(360,55,r+3,'#ffb32f',5);
      star(360,55,r,'#fff3a1',5);star(360,55,r*.6,'#fffef1',4);
    }
  }
  function title(t){
    const y=866;
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffedbb';c.shadowColor='#ed921f99';c.shadowBlur=12;
    c.font='bold 52px "STKaiti","KaiTi","Songti SC","SimSun",serif';
    c.fillText(config.message,360,y,610);
    c.shadowBlur=0;
    const subtitle=config.subtitle;
    c.font='italic 27px Georgia,serif';
    const w=Math.min(445,c.measureText(subtitle).width)/2;
    c.fillStyle=gold;c.fillText(subtitle,360,917,445);
    for(const dir of [-1,1]){
      const x=360+dir*(w+26);
      star(x,916,8,gold);line([[x+dir*15,916],[x+dir*68,916]],gold,1.2);
    }
  }
  return function draw(t){
    c.drawImage(bg,0,0,720,960);
    for(const [x,y,z,a] of dust){
      const yy=(y+t*(8+23*z))%960;
      c.globalAlpha=.58+.32*sin(a+2.2*t);
      if(z>.936){
        light(x,yy,13,gold,.38);star(x,yy,z*6+sin(t*3+a)*3,'#fff3ba');
      }else dot(x,yy,.55+z*z*1.7,z>.69?gold:'#f2ffff');
    }
    c.globalAlpha=1;
    const lit=t>=4.3;
    if(lit)light(360,429,470,gold,.085+.12*Math.exp((4.3-t)*6));
    const factor=Math.min(size/img.width,size/img.height);
    for(let i=0;i<spots.length;i++){
      const [x,y]=spots[i],start=frames.length===spots.length?frames[i]/30:
        .4+3.467*i/Math.max(1,spots.length-1);
      if(t+1e-6<start)continue;
      const p=Math.min(1,(t-start)/.25),s=1+.12*sin(p*PI);
      c.save();c.translate(x,y+(lit?2*sin(2.6*t+i*.8):0));
      c.scale(s,s);c.rotate(.016*sin(t*2.3+i));
      const w=img.width*factor,h=img.height*factor;
      if(config.actor==='upload'&&config.circle){
        dot(0,0,size*.45,gold);
        c.beginPath();c.arc(0,0,size*.428,0,tau);c.clip();
        const src=Math.min(img.width,img.height),d=size*.86;
        c.drawImage(img,(img.width-src)/2,(img.height-src)/2,src,src,-d/2,-d/2,d,d);
      }else c.drawImage(img,-w/2,-h/2,w,h);
      c.restore();
    }
    if(lit){
      lights(t);title(t);
      for(let i=0;i<36;i++){
        const [x,y,z,a]=dust[i];star(x,(y+t*53)%960,(2+z*6)*(.62+.37*sin(a+t*3)),'#fffbda',4,a+t);
      }
    }
  };
}
