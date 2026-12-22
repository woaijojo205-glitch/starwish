// Minimal WebM writer for this 364-frame, 30 fps VP8 sequence and optional mono Opus.
// Times are milliseconds. Cluster offsets in the index are relative to Segment data.
function packWebM(packets,opusHead){
  function bytes(n,len=1){
    while(n>=256**len)len++;
    const a=new Uint8Array(len);
    for(let i=len-1;i>=0;i--){a[i]=n%256;n=Math.floor(n/256)}
    return a;
  }
  function real(v){
    const a=new ArrayBuffer(8);new DataView(a).setFloat64(0,v);return a;
  }
  function tag(id,...parts){
    const data=new Blob(parts.map(p=>typeof p==='number'?bytes(p):p));
    let len=1;
    while(data.size>=128**len-1)len++;
    return new Blob([bytes(id),bytes(128**len+data.size,len),data]);
  }
  const header=tag(0x1a45dfa3,tag(0x4286,1),tag(0x42f7,1),tag(0x42f2,4),tag(0x42f3,8),
    tag(0x4282,'webm'),tag(0x4287,4),tag(0x4285,2));
  const info=tag(0x1549a966,tag(0x2ad7b1,1000000),tag(0x4489,real(364000/30)),
    tag(0x4d80,'Starwish'),tag(0x5741,'Starwish'));
  const video=tag(0xae,tag(0xd7,1),tag(0x73c5,1),tag(0x83,1),tag(0x86,'V_VP8'),
    tag(0x23e383,33333333),tag(0xe0,tag(0xb0,1080),tag(0xba,1440)));
  const audio=opusHead?tag(0xae,tag(0xd7,2),tag(0x73c5,2),tag(0x83,2),tag(0x86,'A_OPUS'),
    tag(0x63a2,opusHead),tag(0x56aa,Math.round(new DataView(opusHead).getUint16(10,true)*1e9/48000)),
    tag(0x56bb,80000000),tag(0xe1,tag(0xb5,real(48000)),tag(0x9f,1))):'';
  const tracks=tag(0x1654ae6b,video,audio);
  const clusters=[],cues=[];
  let offset=info.size+tracks.size;
  packets.sort((a,b)=>a.ms-b.ms||a.id-b.id);
  for(let start=0;start<12134;start+=2000){
    const blocks=packets.filter(p=>p.ms>=start&&p.ms<start+2000).map(p=>
      tag(0xa3,128+p.id,bytes(p.ms-start,2),p.key?128:0,p.data));
    const cluster=tag(0x1f43b675,tag(0xe7,start),...blocks);
    clusters.push(cluster);
    cues.push(tag(0xbb,tag(0xb3,start),tag(0xb7,tag(0xf7,1),tag(0xf1,offset))));
    offset+=cluster.size;
  }
  return new Blob([header,tag(0x18538067,info,tracks,...clusters,tag(0x1c53bb6b,...cues))],{type:'video/webm'});
}

async function encodeFrames(canvas,sound,paint){
  const video={codec:'vp8',width:1080,height:1440,framerate:30,bitrate:8000000,latencyMode:'quality'};
  const audio={codec:'opus',sampleRate:48000,numberOfChannels:1,bitrate:96000};
  if(!window.VideoEncoder||!(await VideoEncoder.isConfigSupported(video)).supported||
    (sound&&(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(audio)).supported)))return null;
  let error,opusHead;
  const packets=[];
  const callbacks=id=>({
    error:e=>{error=e},
    output:(chunk,meta)=>{
      if(id===2&&meta?.decoderConfig?.description)opusHead=meta.decoderConfig.description;
      const data=new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      packets.push({id,ms:Math.max(0,Math.round(chunk.timestamp/1000)),key:chunk.type==='key',data});
    }
  });
  const ve=new VideoEncoder(callbacks(1));
  const ae=sound?new AudioEncoder(callbacks(2)):null;
  try{
    if(ae){
      ae.configure(audio);
      const pcm=chimes(48000);
      for(let j=0;j<pcm.length;j+=960){
        const data=new Float32Array(960);data.set(pcm.subarray(j,j+960));
        const block=new AudioData({format:'f32',sampleRate:48000,numberOfFrames:960,numberOfChannels:1,
          timestamp:Math.round(j*1e6/48000),data});
        ae.encode(block);block.close();
      }
      await ae.flush();
      if(!opusHead)throw Error('Missing Opus initialization');
    }
    ve.configure(video);
    for(let i=0;i<364;i++){
      if(error)throw error;
      paint(i);
      const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/30),duration:33333});
      ve.encode(frame,{keyFrame:i%60===0});frame.close();
      if(ve.encodeQueueSize>5)await ve.flush();
      if(i%4===0)await new Promise(resolve=>setTimeout(resolve,0));
    }
    await ve.flush();
    if(error||packets.filter(p=>p.id===1).length!==364)throw Error('Incomplete video');
    return packWebM(packets,opusHead);
  }finally{
    for(const enc of [ve,ae])if(enc&&enc.state!=='closed')enc.close();
  }
}
