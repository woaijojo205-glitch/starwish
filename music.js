// Short original cue. Calculate once, then reuse in the preview, video and card.
function chimes(rate=44100){
  const pcm=new Float32Array(Math.ceil(364/30*rate));
  function bell(t,n,v,decay){
    const start=Math.round(t*rate), f=440*2**((n-69)/12);
    for(let j=0;j<rate*decay*6 && start+j<pcm.length;j++){
      const u=j/rate,a=2*Math.PI*f*u;
      pcm[start+j]+=v*Math.min(u*180,1)*Math.exp(-u/decay)*
        (Math.sin(a)+.34*Math.sin(2.01*a)+.1*Math.sin(4.12*a)*Math.exp(-7*u));
    }
  }
  const notes=[72,76,79,83,81,76,74,79,83,86,79];
  [12,21,28,42,50,57,72,76,87,101,116].forEach((f,i)=>bell(f/30,notes[i],.16,.28));
  [60,67,72,76,79,84].forEach((n,i)=>bell(4.3+i*.054,n,.115,.73));
  [83,79,76,74,72,69,72,76,81,79,74,76,72].forEach((n,i)=>{
    bell(5.22+i*.48,n,.135,.41);
    if(!(i%2))bell(5.22+i*.48,[55,52,53,57,53,55,48][i/2],.098,.65);
  });
  for(let i=0;i<pcm.length;i++)pcm[i]*=Math.min(1,(pcm.length-i)/(.24*rate));
  return pcm;
}
function makeMusic(){
  const ac=new AudioContext(),buf=ac.createBuffer(1,Math.ceil(364/30*44100),44100);
  buf.copyToChannel(chimes(),0);
  let node;
  function stop(){if(node){node.stop();node.disconnect();node=null}}
  function play(t,target=ac.destination){
    stop();ac.resume();node=ac.createBufferSource();node.buffer=buf;
    node.connect(target);node.start(0,t);
  }
  return {play,stop,ac};
}
