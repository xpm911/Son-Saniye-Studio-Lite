'use strict';
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
const video=document.querySelector('video'), statusText=$('status');
let ready=false, cues=[], valid=true, rec=null, cancel=false, stream;
let audio, analyser, source, gain, compressor, destination, samples, lastPeak=0;
const types=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4'];
const mime=window.MediaRecorder && types.find(t=>MediaRecorder.isTypeSupported(t));
function message(text){statusText.textContent=text}
function locked(busy){
  $('settings').disabled=$('play').disabled=$('seek').disabled=busy||!ready;
  $('settings').disabled=busy;
  $('cancel').hidden=!busy;
  $('render').disabled=busy||!ready||!valid||!mime;
  $('save').disabled=busy||!valid||!cues.length;
}
function clearLink(){
  if($('download').hasAttribute('href'))URL.revokeObjectURL($('download').href);
  $('download').removeAttribute('href');$('download').hidden=true;
}
function captions(){
  valid=true;cues=[];
  if(ready)try{
    cues=Lite.parse($('copy').value,video.duration);
    $('hint').textContent=$('copy').value.includes('-->')?cues.length+' zamanlı altyazı':cues.length+' bölüm · Yaklaşık zamanlama';
    message(mime?'Çıktı · '+mime.split(/[;/]/)[1].toUpperCase()+' · İşlem sırasında sekmeyi açık tut.':'Bu tarayıcıda kayıt desteklenmiyor.');
  }catch(e){valid=false;message(e.message);$('hint').textContent='Zamanlama hatası'}
  locked(false);draw();
}
function draw(){
  const w=canvas.width,h=canvas.height;
  ctx.fillStyle='#101019';ctx.fillRect(0,0,w,h);
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(!ready||video.readyState<2){
    const g=ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0,'#3e3359');g.addColorStop(1,'#111120');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h*.45);
    for(let j=0;j<60;j++){
      ctx.fillStyle=j<13?'#d3ff67':'#897fa7';ctx.fillRect(-2,-w*.33,4,j%5?16:36);ctx.rotate(Math.PI/30);
    }
    ctx.fillStyle='#fff';ctx.font='bold '+w*.15+'px system-ui';ctx.fillText('9:16',0,0);ctx.restore();
    ctx.fillStyle='#dfd9f6';ctx.font='500 '+w*.04+'px system-ui';ctx.fillText('VİDEO ÖNİZLEMESİ',w/2,h*.72);return;
  }
  const rect=Lite.rect(video.videoWidth,video.videoHeight,w,h,$('fit').value==='cover');
  if($('fit').value==='pad'){
    ctx.save();ctx.filter='blur('+Math.round(w*.04)+'px) brightness(45%)';
    ctx.drawImage(video,...Lite.rect(video.videoWidth,video.videoHeight,w,h,true));ctx.restore();
  }
  ctx.drawImage(video,...rect);
  const t=video.currentTime, cue=cues.find(c=>t>=c.start&&t<c.end);
  if(cue){
    const lines=[];let line='';
    ctx.font='800 '+Math.round(w*.055)+'px system-ui';
    for(const word of cue.text.split(/\s+/)){
      if(line&&ctx.measureText(line+' '+word).width>w*.82){lines.push(line);line=''}
      line=(line+' '+word).trim();
    }
    lines.push(line);
    const dy=Math.min(w*.082,h*.56/lines.length);
    ctx.font='800 '+Math.min(w*.055,dy*.72)+'px system-ui';
    lines.forEach((str,i)=>{
      const y=h*.77-(lines.length-i-1)*dy;
      const width=Math.min(w*.82,ctx.measureText(str).width)+w*.055;
      ctx.fillStyle='#0a0a13e6';ctx.fillRect((w-width)/2,y-dy*.49,width,dy*.98);
      ctx.fillStyle='white';ctx.fillText(str,w/2,y,w*.82);
    });
  }
  $('seek').value=t;$('clock').textContent=Lite.stamp(t).slice(3,8);
}
function route(){
  $('level').textContent=$('gain').value+' dB';
  if(!audio)return;
  gain.gain.value=10**(Number($('gain').value)/20);
  gain.disconnect();compressor.disconnect();
  if($('comp').checked) gain.connect(compressor).connect(analyser);
  else gain.connect(analyser);
}
async function sound(){
  if(!audio){
    audio=new AudioContext();source=audio.createMediaElementSource(video);
    gain=audio.createGain();compressor=audio.createDynamicsCompressor();
    compressor.threshold.value=-18;compressor.ratio.value=3;
    analyser=audio.createAnalyser();samples=new Float32Array(analyser.fftSize);
    destination=audio.createMediaStreamDestination();
    source.connect(gain);route();analyser.connect(audio.destination);analyser.connect(destination);
  }
  await audio.resume();
}
function tick(){
  draw();
  if(analyser){
    analyser.getFloatTimeDomainData(samples);
    const {db,peak}=Lite.meter(samples);
    if(peak>=.99)lastPeak=performance.now()+650;
    $('meter').textContent=lastPeak>performance.now()?'Tepe yüksek · Sesi azalt':db<-65?'Sessiz':Math.round(db)+' dBFS · '+(db<-32?'Düşük':'RMS');
  }
  if(!video.paused)requestAnimationFrame(tick);
}
$('file').onchange=()=>{
  const file=$('file').files[0];if(!file)return;
  video.pause();ready=false;clearLink();locked(false);
  if(video.src)URL.revokeObjectURL(video.src);
  $('filename').textContent=file.name;video.src=URL.createObjectURL(file);draw();
};
let probing=false;
video.onloadeddata=()=>{
  probing=!Number.isFinite(video.duration);
  if(probing){video.currentTime=1e7;return}
  ready=video.duration>0;
  if(ready)captions();else message('Video süresi okunamadı.')};
video.ondurationchange=()=>{
  if(Number.isFinite(video.duration)&&video.duration>0){
    $('seek').max=video.duration;
    if(probing){probing=false;video.currentTime=0;ready=true;captions()}
  }
};
video.onerror=()=>{ready=false;locked(false);message('Bu video açılamadı. Başka bir MP4 veya WebM dene.')};
video.onseeked=draw;video.onplay=()=>{$('play').textContent='Ⅱ';tick()};
video.onpause=()=>{$('play').textContent='▶'};
$('seek').oninput=()=>video.currentTime=+$('seek').value;
video.onloadedmetadata=()=>{$('seek').max=video.duration};
$('play').onclick=async()=>{try{await sound();if(video.paused)await video.play();else video.pause()}catch(e){message(e.message)}};
$('size').onchange=()=>{canvas.width=+$('size').value;canvas.height=canvas.width*16/9;draw()};
$('fit').onchange=draw;$('gain').oninput=route;$('comp').onchange=route;
$('copy').oninput=captions;
$('sfile').onchange=async()=>{const file=$('sfile').files[0];if(file){$('copy').value=await file.text();captions()}};
$('save').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([Lite.srt(cues)],{type:'text/plain;charset=utf-8'}));
  a.download='altyazi.tr.srt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};
function finish(){
  video.pause();
  if(rec&&rec.state!=='inactive')rec.stop();
}
video.onended=finish;
$('cancel').onclick=()=>{cancel=true;finish()};
document.onvisibilitychange=()=>{if(document.hidden&&rec){cancel=true;finish()}};
$('render').onclick=async()=>{
  locked(true);clearLink();cancel=false;video.pause();
  try{
    await sound();
    if(video.currentTime!==0)await new Promise(resolve=>{video.addEventListener('seeked',resolve,{once:true});video.currentTime=0});
    if(cancel)throw Error('İptal edildi.');
    draw();
    stream=canvas.captureStream(30);stream.addTrack(destination.stream.getAudioTracks()[0].clone());
    rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:canvas.width===720?4500000:8500000});
    const data=[];
    rec.ondataavailable=e=>{if(e.data.size)data.push(e.data)};
    rec.onerror=()=>{cancel=true;finish()};
    rec.onstop=()=>{
      stream.getTracks().forEach(track=>track.stop());
      if(!cancel&&data.length){
        const link=$('download');
        link.href=URL.createObjectURL(new Blob(data,{type:mime}));link.download='son-saniye.'+mime.split(/[;/]/)[1];
        link.hidden=false;message('Hazır. Aşağıdan kaydet.');
      }else message('Kayıt durdu. Sekmeyi görünür tutarak tekrar deneyebilirsin.');
      rec=null;locked(false);
    };
    rec.start(1000);message('Kaydediliyor · Sekmeyi değiştirme.');await video.play();
  }catch(e){
    cancel=true;finish();stream?.getTracks().forEach(t=>t.stop());locked(false);message(e.message);
  }
};
draw();
