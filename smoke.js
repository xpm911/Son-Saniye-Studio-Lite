'use strict';
// Run on localhost so the fixture can access the same-origin editor.
const result=document.querySelector('#result'),run=document.querySelector('#run');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(ok){
  for(let n=0;n<120;n++){if(ok())return;await sleep(100)}
  throw Error('timeout');
}
window.onload=()=>{run.disabled=false;result.textContent='Hazır'};
run.onclick=async()=>{
  run.disabled=true;
  try{
    const doc=document.querySelector('iframe').contentDocument;
    const get=id=>doc.getElementById(id);
    const canvas=document.querySelector('#sample'),c=canvas.getContext('2d');
    const stream=canvas.captureStream(25);
    const audio=new AudioContext(),dest=audio.createMediaStreamDestination();
    await audio.resume();
    const noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let n=0;n<data.length;n++){
      if(n<.55*audio.sampleRate||n>1.55*audio.sampleRate)data[n]=(Math.random()-.5)*.12;
    }
    const sound=audio.createBufferSource();sound.buffer=noise;sound.connect(dest);
    stream.addTrack(dest.stream.getAudioTracks()[0]);
    const chunks=[],r=new MediaRecorder(stream,{mimeType:'video/webm'});
    r.ondataavailable=e=>chunks.push(e.data);
    const done=new Promise(resolve=>r.onstop=resolve);
    result.textContent='Test klibi hazırlanıyor';
    r.start();sound.start();
    for(let i=0;i<50;i++){
      c.fillStyle='#19293b';c.fillRect(0,0,320,180);
      c.fillStyle='#dbff62';c.fillRect(i*5,70,40,40);await sleep(40);
    }
    r.stop();await done;stream.getTracks().forEach(t=>t.stop());await audio.close();
    const file=new File(chunks,'test.webm',{type:'video/webm'});
    const dt=new DataTransfer();dt.items.add(file);
    get('file').files=dt.files;get('file').dispatchEvent(new Event('change'));
    result.textContent='Video okunuyor';
    await until(()=>!get('render').disabled);
    result.textContent='Ses analizi';
    get('scan').click();
    await until(()=>!get('trim').disabled);
    get('trim').checked=true;
    get('filter').value='speech';
    get('copy').value='Şimdi başla. İyi seyirler!';
    get('copy').dispatchEvent(new Event('input'));
    get('fit').value='cover';get('fit').dispatchEvent(new Event('change'));
    get('render').click();result.textContent='Dışa aktarılıyor';
    await until(()=>!get('download').hidden);
    const out=document.createElement('video');out.src=get('download').href;
    await until(()=>out.readyState>=2);
    if(out.videoWidth!==720||out.videoHeight!==1280||get('save').disabled)throw Error('invalid output');
    result.textContent='PASS · 720 × 1280 + SRT · '+get('cuts').textContent;
  }catch(e){result.textContent='FAIL · '+e.message}
  run.disabled=false;
};
