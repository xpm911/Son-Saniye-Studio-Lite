'use strict';
const Lite = (() => {
  function stamp(seconds) {
    const ms = Math.round(seconds * 1000);
    return [Math.floor(ms/3600000), Math.floor(ms/60000)%60, Math.floor(ms/1000)%60]
      .map(v => String(v).padStart(2,'0')).join(':') + ',' + String(ms%1000).padStart(3,'0');
  }
  function parse(text, duration) {
    if (!Number.isFinite(duration) || duration <= 0) throw Error('Önce bir video seç.');
    text = text.replace(/\r/g,'').trim();
    if (!text) return [];
    if (text.includes('-->')) {
      let last = 0;
      return text.split(/\n\s*\n/).map((block,i) => {
        const lines = block.split('\n');
        if (/^\d+$/.test(lines[0])) lines.shift();
        const pair = lines.shift().split(/\s*-->\s*/);
        const times = pair.map(t => {
          const m = /^(\d+):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(t.trim());
          return m ? +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000 : NaN;
        });
        const [start,end] = times;
        const value = lines.join(' ').trim();
        if (times.length !== 2 || !(start >= last && end > start && end <= duration+.001) || !value)
          throw Error('SRT zamanını ve metnini kontrol et · #'+(i+1));
        last = end;
        return {start,end,text:value};
      });
    }
    const chunks = [];
    for (const line of text.split('\n')) {
      let part = '';
      for (const word of line.trim().split(/\s+/)) {
        if (part && part.length + word.length > 32) { chunks.push(part); part=''; }
        part = (part+' '+word).trim();
        if (/[.!?…]$/.test(part)) { chunks.push(part); part=''; }
      }
      if (part) chunks.push(part);
    }
    const weights = chunks.map(t => Math.max(7,t.length) + (/[.!?…]$/.test(t)?4:0));
    const total = weights.reduce((a,b)=>a+b,0);
    let n=0;
    return chunks.map((text,i)=>{
      const start=duration*n/total;
      n+=weights[i];
      const end=duration*n/total;
      if (end-start<.001) throw Error('Video için çok fazla metin var.');
      return {start,end,text};
    });
  }
  function srt(cues) {
    return cues.map(({start,end,text},i)=>[i+1,stamp(start)+' --> '+stamp(end),text].join('\n')).join('\n\n');
  }
  function rect(w,h,W,H,cover) {
    const scale=(cover?Math.max:Math.min)(W/w,H/h);
    return [(W-w*scale)/2,(H-h*scale)/2,w*scale,h*scale];
  }
  function meter(samples) {
    let sum=0,peak=0;
    for (const x of samples) {sum+=x*x;peak=Math.max(peak,Math.abs(x));}
    return {peak,db:10*Math.log10(Math.max(1e-10,sum/samples.length))};
  }
  function silences(pcm,rate){
    const windows=[], size=Math.max(1,Math.round(rate*.02));
    let start=-1;
    for(let i=0;i<=pcm.length;i+=size){
      const quiet=i<pcm.length && meter(pcm.subarray(i,i+size)).db < -43;
      if(quiet && start<0)start=i;
      if(start>=0 && (!quiet||i+size>=pcm.length)){
        const end=quiet?pcm.length:i;
        if((end-start)/rate>=.7)windows.push([start/rate+.16,end/rate-.16]);
        start=-1;
      }
    }
    if(windows.length===1&&windows[0][1]-windows[0][0]>=pcm.length/rate-.321)return [];
    return windows;
  }
  function retime(cues,cuts){
    const adjust=t=>t-cuts.reduce((s,[a,b])=>s+Math.max(0,Math.min(b,t)-a),0);
    return cues.map(c=>({...c,start:adjust(c.start),end:adjust(c.end)})).filter(c=>c.end-c.start>.001);
  }
  function wordIndex(cue,time){
    const words=cue.text.split(/\s+/),count=words.reduce((n,w)=>n+w.length,0);
    let pos=(time-cue.start)*count/(cue.end-cue.start);
    for(let i=0;i<words.length;i++){pos-=words[i].length;if(pos<0)return i}
    return words.length-1;
  }
  function speechOnly(text){
    return text.replace(/\[[^\]]*\]/g,'').replace(/\((?:müzik|alkış|sessizlik|music|applause)[^)]*\)/giu,'').trim();
  }
  function errorText(message,en){
    if(!en)return message;
    if(message.includes('SRT'))return 'Check the timestamp and caption at #'+message.split('#').pop();
    return message.includes('fazla')?'Too much text for this clip.':'Choose a video first.';
  }
  return {errorText,parse,srt,rect,meter,stamp,silences,retime,wordIndex,speechOnly};
})();
if (typeof module !== 'undefined') module.exports=Lite;
