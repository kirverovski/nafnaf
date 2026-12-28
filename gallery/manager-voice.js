import {DURATION} from './manager-lips.js';
/* Audio currentTime is the clock: buffering, play() latency, and replay cannot run the mouth ahead. */
export function createManagerVoice(onStatus){
 let enabled=false,epoch=0,mode='off',startAt=0;
 const audio=document.createElement('audio');audio.id='managerVoiceAudio';audio.src='manager-greeting.mp3';audio.preload='auto';audio.hidden=true;audio.volume=.88;document.body.append(audio);
 const status=s=>{document.body.dataset.managerAudio=s};
 const clock=()=>mode==='audio'?(audio.ended?DURATION:audio.currentTime||0):mode==='silent'?Math.min(DURATION,(performance.now()-startAt)/1000):0;
 function stop(){epoch++;mode='off';audio.pause();try{audio.currentTime=0}catch{}status('off')}
 function failed(){if(mode!=='audio')return;mode='silent';startAt=performance.now();status('blocked');onStatus('Не удалось воспроизвести звук. Приветствие доступно в тексте.');}
 for(const name of ['playing','waiting','ended'])audio.addEventListener(name,()=>{if(mode==='audio')status(name)});
 audio.addEventListener('error',failed);
 function start(){
  stop();startAt=performance.now();
  if(enabled){mode='audio';status('loading');const id=epoch;
   try{audio.play()?.catch(()=>{if(epoch===id)failed()})}catch{failed()}
  }else{mode='silent';status('off')}
  return clock;
 }
 return {get enabled(){return enabled},set enabled(v){enabled=!!v},start,stop};
}
