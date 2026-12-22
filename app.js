'use strict';
const $=id=>document.getElementById(id);
const icons={
  folder:'M3 19V5h7l2 3h9v11z M3 11h18',save:'M4 4h13l3 3v13H4z M8 4v6h8V4 M8 20v-6h8v6',
  replay:'M4 11a8 8 0 1 1 1 5 M4 4v7h7',play:'M6 4l14 8-14 8z',pause:'M8 4v16 M16 4v16',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',close:'M5 5l14 14M19 5L5 19',
  upload:'M12 16V3 M6 9l6-6 6 6 M4 15v6h16v-6',mail:'M2 5h20v14H2z M2 6l10 8L22 6',
  down:'M12 3v13 M6 10l6 6 6-6 M4 17v4h16v-4',movie:'M3 5h13v14H3z M16 10l6-4v12l-6-4',
  photo:'M3 3h18v18H3z M3 17l6-6 5 5 3-3 4 4 M15 7h1v1h-1z',
  tree:'M12 2L5 11h3l-5 7h18l-5-7h3z M12 18v4',
  heart:'M12 21L3 12C-2 4 7 0 12 6 17 0 26 4 21 12z',
  ring:'M12 3a9 9 0 1 1-.01 0 M12 7a5 5 0 1 1-.01 0 M9 17l-3 5 M15 17l3 5',
  custom:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M17.5 14v7 M14 17.5h7'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const actors={caishen:'财神',snow:'雪人',cat:'招财猫',upload:'上传图片'};
const shapes={tree:'圣诞树',heart:'爱心',ring:'花环',custom:'自绘'};
const colors={jade:['松绿','#126353','#ecbb4e'],berry:['莓红','#ac2841','#ffb59d'],ice:['冰蓝','#406ea7','#ade9ff']};
const defaults=()=>({version:1,actor:'caishen',photo:'',circle:true,shape:'tree',color:'jade',
  grid:Array.from({length:49},(_,i)=>[3,9,10,11,15,17,19,21,22,23,24,25,26,27,31,37,39,43,47].includes(i)),
  message:'圣诞快乐 · 财运满满',subtitle:'Merry Christmas',sound:false});
const D=364/30,screenCanvas=$('screen'),seek=$('seek');
let config=defaults(),draw,playing=false,t=5,music,base=0,recording=false,revision=0;
let toastTimer;
function notify(msg){
  $('toast').textContent=msg;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500);
}
function download(name,blob){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=name;document.body.append(link);
  link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function loadPic(src){
  return new Promise((res,rej)=>{
    const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(Error('无法读取图片'));im.src=src;
  });
}
const source=cfg=>cfg.actor==='upload'?cfg.photo:artURL(cfg.actor);
const photos=new Map();
async function scene(cfg){
  const src=source(cfg);
  if(!photos.has(src)){
    if(cfg.actor==='upload')photos.clear();
    photos.set(src,loadPic(src));
  }
  return makeScene(screenCanvas,cfg,await photos.get(src));
}
function render(at){
  t=Math.max(0,Math.min(D,at));draw?.(t);seek.value=t;
  const clock=v=>'0:'+String(Math.floor(v)).padStart(2,'0');
  $('time').value=clock(t)+' / '+clock(D);
}
function pause(){
  playing=false;music?.stop();$('play').innerHTML=icon('play');$('play').ariaLabel='播放';
}
function soundAt(at){
  if(config.sound){
    try{music??=makeMusic();music.play(at)}
    catch{config.sound=false;notify('此浏览器暂不支持铃声');soundIcon()}
  }else music?.stop();
}
function tick(now){
  if(!playing)return;
  render((now-base)/1000);
  if(t>=D)pause();else raf=requestAnimationFrame(tick);
}
let raf,poster=true;
screenCanvas.onclick=()=>playing?pause():play(poster||t>=D-.01?0:t);
function play(at){
  if(recording||!draw)return;
  cancelAnimationFrame(raf);poster=false;playing=true;soundAt(at);base=performance.now()-at*1000;
  $('play').innerHTML=icon('pause');$('play').ariaLabel='暂停';render(at);raf=requestAnimationFrame(tick);
}
function soundIcon(){
  $('sound').innerHTML=icon(config.sound?'sound':'mute');
  $('sound').ariaLabel=$('sound').title=config.sound?'关闭铃声':'打开铃声';
  $('sound').setAttribute('aria-pressed',config.sound);
}
$('play').onclick=()=>playing?pause():play(poster||t>=D-.01?0:t);
$('replay').onclick=()=>play(0);
$('sound').onclick=()=>{config.sound=!config.sound;soundIcon();if(playing)soundAt(t);else if(config.sound)play(0)};
seek.oninput=()=>{pause();poster=false;render(+seek.value)};
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await screenCanvas.parentNode.requestFullscreen()}
  catch{notify('当前浏览器不支持全屏，请使用生成贺卡')}
};
function option(group,key,markup,action){
  const b=document.createElement('button');b.dataset.key=key;b.innerHTML=markup;b.onclick=action;
  $(group).append(b);return b;
}
for(const [k,v] of Object.entries(actors)){
  option('actors',k,(k==='upload'?icon('upload'):'<img alt="" src="'+artURL(k)+'">')+v,()=>{
    if(k==='upload'&&!config.photo)return $('photo').click();
    config.actor=k;refresh();
  });
}
for(const [k,v] of Object.entries(shapes))option('shapes',k,icon(k)+v,()=>{config.shape=k;refresh()});
for(const [k,[label,a,b]] of Object.entries(colors)){
  option('palette',k,'<i style="background:linear-gradient(135deg,'+a+' 60%,'+b+' 60%)"></i>'+label,()=>{config.color=k;refresh()});
}
for(let i=0;i<49;i++){
  const b=option('grid',i,'',()=>{
    if(config.grid[i]&&config.grid.filter(Boolean).length===1)return notify('至少保留一格');
    config.grid[i]=!config.grid[i];refresh();
  });b.ariaLabel='第'+(1+Math.floor(i/7))+'行第'+(1+i%7)+'列';
}
$('clear').onclick=()=>{config.grid=config.grid.map((_,i)=>i===24);refresh()};
$('again').onclick=()=>$('photo').click();
$('circle').onchange=()=>{config.circle=$('circle').checked;refresh()};
function words(){
  for(const key of ['message','subtitle']){
    const input=$(key);
    if(input.value!==config[key])input.value=config[key];
    input.nextElementSibling.textContent=input.value.length+'/'+input.maxLength;
  }
}
for(const key of ['message','subtitle'])$(key).oninput=()=>{
  config[key]=$(key).value;words();pause();poster=true;render(5);
};
async function refresh(){
  const id=++revision;pause();words();soundIcon();
  for(const [group,k] of [['actors','actor'],['shapes','shape'],['palette','color'],['grid','grid']]){
    for(const b of $(group).children)b.setAttribute('aria-pressed',k==='grid'?config.grid[b.dataset.key]:b.dataset.key===config[k]);
  }
  $('custom').hidden=config.shape!=='custom';$('crop').hidden=config.actor!=='upload';$('circle').checked=config.circle;
  const next=await scene(config);
  if(id===revision){draw=next;poster=true;render(5)}
}
$('reset').onclick=()=>{config=defaults();photos.clear();refresh()};
function validate(x){
  if(x?.version!==1||![x.actor,x.shape,x.color].every(v=>typeof v==='string')||!Object.hasOwn(actors,x.actor)||!Object.hasOwn(shapes,x.shape)||!Object.hasOwn(colors,x.color)
    ||!Array.isArray(x.grid)||x.grid.length!==49||!x.grid.some(Boolean)||x.grid.some(z=>typeof z!=='boolean')
    ||typeof x.message!=='string'||x.message.length>20||typeof x.subtitle!=='string'||x.subtitle.length>36
    ||typeof x.sound!=='boolean'||typeof x.circle!=='boolean'||typeof x.photo!=='string'
    ||(x.actor==='upload'&&!x.photo)||(x.photo&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(x.photo)))throw Error('配置格式不正确，请选择星愿工坊导出的 JSON');
  return Object.fromEntries(Object.keys(defaults()).map(k=>[k,x[k]]));
}
async function normalize(src){
  const im=await loadPic(src),el=document.createElement('canvas');
  const r=Math.min(1,900/Math.max(im.width,im.height));
  el.width=Math.max(1,Math.round(im.width*r));el.height=Math.max(1,Math.round(im.height*r));
  el.getContext('2d').drawImage(im,0,0,el.width,el.height);
  return el.toDataURL('image/png');
}
$('photo').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>16*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type))return notify('请选择 16 MB 内的 PNG、JPG 或 WebP');
  const url=URL.createObjectURL(f);
  try{
    const photo=await normalize(url);
    config.photo=photo;config.actor='upload';config.circle=f.type==='image/jpeg';await refresh();
  }catch{notify('读取失败，请换一张图片')}finally{URL.revokeObjectURL(url)}
};
function activeConfig(){return {...config,photo:config.actor==='upload'?config.photo:''}}
$('save').onclick=()=>download('starwish.json',new Blob([JSON.stringify(activeConfig(),null,2)],{type:'application/json'}));
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>8*1024*1024)throw Error('配置文件不能超过 8 MB');
    const next=validate(JSON.parse(await f.text()));
    if(next.photo)next.photo=await normalize(next.photo);
    config=next;await refresh();notify('配置已载入');
  }catch(err){notify(err instanceof SyntaxError?'请选择正确的 JSON 文件':err.message)}
};
window.ready=refresh();
