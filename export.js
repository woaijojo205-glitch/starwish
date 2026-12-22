'use strict';
// Card recipients need only this self-contained HTML. The greeting stays JSON data.
function cardPlayer(options){
  const canvas=document.querySelector('canvas'),button=document.querySelector('button');
  const image=new Image();
  image.onload=()=>{
    const draw=makeScene(canvas,options,image);
    let raf,audio;
    function replay(withMusic){
      cancelAnimationFrame(raf);audio?.stop();
      if(withMusic&&options.sound&&window.AudioContext){
        audio??=makeMusic();audio.play(0);
      }
      const start=performance.now();
      function frame(now){
        const t=Math.max(0,(now-start)/1000);
        draw(Math.min(364/30,t));
        if(t<364/30)raf=requestAnimationFrame(frame);
      }
      frame(start);
    }
    canvas.onclick=button.onclick=()=>replay(true);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)draw(6);
    else replay(false);
  };
  image.src=options.actor==='upload'?options.photo:artURL(options.actor);
}
$('card').onclick=()=>{
  const json=JSON.stringify(activeConfig()).replaceAll('<','\\u003c');
  const script=[sticker,artURL,makeScene,chimes,makeMusic,cardPlayer].map(fn=>fn.toString()).join('\n');
  const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>送你一份祝福</title><style>
  body{background:#061519;color:#ffe9bc;margin:0;display:grid;place-content:center;justify-items:center;min-height:100vh;min-height:100dvh}
  canvas{width:min(100vw,66vh);width:min(100vw,66dvh);cursor:pointer;border-radius:16px}
  button{background:none;font:16px system-ui;border:none;color:inherit;padding:12px;cursor:pointer}
  </style><canvas width="1080" height="1440" aria-label="节日祝福"></canvas>
  <button>↻　${config.sound?'有声重播':'再看一次'}</button>
  <script>${script}\ncardPlayer(${json});<\/script></html>`;
  download('starwish.html',new Blob([html],{type:'text/html;charset=utf-8'}));
  notify('贺卡已生成，用浏览器打开 HTML 即可播放');
};
const modal=$('modal'),info=$('recordInfo');
function panel(help){
  pause();$('guide').hidden=!help;$('exportPanel').hidden=help;
  modal.showModal();
}
$('help').onclick=()=>panel(true);
function mediaType(){
  if(!window.MediaRecorder||!screenCanvas.captureStream)return '';
  return [config.sound?'video/mp4;codecs=avc1.42E032,mp4a.40.2':'video/mp4;codecs=avc1.42E032',
          'video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4']
    .find(x=>MediaRecorder.isTypeSupported(x))||'';
}
$('download').onclick=()=>{
  const type=mediaType();
  info.textContent=type?'导出速度取决于设备，请保持此页在前台。':'浏览器不支持录制，请换桌面 Chrome 或使用仓库内的 MP4 脚本。';
  $('movie').disabled=!type;
  $('movie').innerHTML=icon('movie')+'保存视频 · '+(type.includes('mp4')?'MP4':type?'WebM':'不可用')+(config.sound?' · 有声':' · 静音');
  panel(false);
};
$('png').onclick=()=>{
  render(t<4.3?5:t);
  screenCanvas.toBlob(blob=>{
    if(blob){download('starwish.png',blob);modal.close()}
    else info.textContent='无法生成图片，请重试';
  },'image/png');
};
modal.addEventListener('cancel',e=>{if(recording)e.preventDefault()});
function lock(on){
  recording=on;
  modal.querySelectorAll('button').forEach(b=>b.disabled=on);
}
$('movie').onclick=async()=>{
  const type=mediaType(),chunks=[];
  let stream,recorder,cancelled=false,rafId;
  function abort(){
    if(document.hidden){
      cancelled=true;
      if(recorder?.state==='recording')recorder.stop();
    }
  }
  try{
    lock(true);pause();
    if(type.includes('webm')&&window.VideoEncoder){
      try{
        const video=await encodeFrames(screenCanvas,config.sound,i=>{
          render(i/30);info.textContent='正在逐帧导出 '+(i+1)+' / 364';
        });
        if(video){
          download('starwish.webm',video);modal.close();notify('已生成 30 fps WebM 视频');return;
        }
      }catch(err){console.warn('Using MediaRecorder fallback',err)}
    }
    info.textContent='准备实时录制…';
    if(config.sound){music??=makeMusic();await music.ac.resume()}
    render(0);stream=screenCanvas.captureStream(30);
    let destination;
    if(config.sound){
      destination=music.ac.createMediaStreamDestination();
      stream.addTrack(destination.stream.getAudioTracks()[0]);
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:8000000});
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    document.addEventListener('visibilitychange',abort);
    await new Promise((resolve,reject)=>{
      recorder.onerror=()=>reject(Error('录制失败，请尝试桌面浏览器或本地脚本'));
      recorder.onstop=resolve;
      recorder.start();
      if(config.sound)music.play(0,destination);
      const start=performance.now();
      function frame(now){
        if(recorder.state!=='recording')return;
        render((now-start)/1000);
        info.textContent='正在录制 '+Math.round(100*t/D)+'% · 请勿切换标签页';
        if(t<D)rafId=requestAnimationFrame(frame);else recorder.stop();
      }
      rafId=requestAnimationFrame(frame);
    });
    if(cancelled)throw Error('切换页面导致录制中断，请保持前台后重试');
    if(!chunks.length)throw Error('没有录到画面，请重试或使用本地脚本');
    const ext=type.includes('mp4')?'mp4':'webm';
    download('starwish.'+ext,new Blob(chunks,{type:'video/'+ext}));
    modal.close();notify('已生成 '+ext.toUpperCase()+' 视频');
  }catch(e){info.textContent=e.message}
  finally{
    document.removeEventListener('visibilitychange',abort);cancelAnimationFrame(rafId);
    music?.stop();stream?.getTracks().forEach(tr=>tr.stop());lock(false);
  }
};
