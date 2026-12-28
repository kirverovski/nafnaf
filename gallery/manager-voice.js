import {DURATION} from './manager-lips.js';

// A single, gesture-started timeline. Muting never restarts either the audio or the face.
export function createManagerVoice(onStatus){
 const audio=document.createElement('audio');
 audio.id='managerVoiceAudio';audio.src='manager-greeting.mp3';audio.preload='auto';
 audio.hidden=true;audio.volume=.88;document.body.append(audio);
 let mode='idle',startAt=0;
 const setStatus=s=>{document.body.dataset.managerAudio=s};
 const clock=()=>mode==='done'?DURATION:mode==='audio'?Math.min(DURATION,audio.currentTime||0):
   mode==='silent'?Math.min(DURATION,(performance.now()-startAt)/1000):0;
 function fallback(){
   if(mode!=='audio')return;
   const elapsed=clock();mode='silent';audio.pause();startAt=performance.now()-elapsed*1000;
   setStatus('unavailable');onStatus('Звук недоступен. Приветствие показано текстом.');
 }
 for(const name of ['playing','waiting'])audio.addEventListener(name,()=>{if(mode==='audio')setStatus(name)});
 audio.addEventListener('ended',()=>{if(mode==='audio'){mode='done';setStatus('ended')}});
 audio.addEventListener('error',fallback);
 return {
   get enabled(){return !audio.muted},set enabled(v){audio.muted=!v},
   start(){
     if(mode!=='idle')return clock;
     mode='audio';setStatus('loading');
     try{audio.play()?.catch(fallback)}catch{fallback()}
     return clock;
   },
   finish(){if(mode==='idle'||mode==='done')return;mode='done';audio.pause();setStatus('finished')}
 };
}
