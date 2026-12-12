/* Video tiles that play in place: the play badge plays and pauses, the sound button mutes, the line under the picture shows progress and seeks. Markup: .video-open[data-film="path/to/film"] with an img poster, .video-open-progress, .video-open-play and .video-open-sound. */
{
const PLAY='<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>';
const PAUSE='<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
const ON='<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
const OFF='<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
const t=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
document.querySelectorAll('.video-open[data-film]').forEach(tile=>{
 const play=tile.querySelector('.video-open-play'),sound=tile.querySelector('.video-open-sound'),bar=tile.querySelector('.video-open-progress'),fill=bar.firstElementChild,time=tile.querySelector('.video-open-text span'),label=time.textContent,title=tile.querySelector('strong').textContent;
 let v=null,muted=false;
 const get=()=>{
  if(v)return v;
  const img=tile.querySelector('img');
  v=document.createElement('video');
  v.src=`${tile.dataset.film}.mp4`;v.poster=img.src;v.playsInline=true;v.muted=muted;
  img.replaceWith(v);
  v.addEventListener('click',toggle);
  v.addEventListener('play',()=>{document.querySelectorAll('.video-open video').forEach(o=>{if(o!==v)o.pause()});play.innerHTML=PAUSE;play.setAttribute('aria-label','Pause '+title)});
  v.addEventListener('pause',()=>{play.innerHTML=PLAY;play.setAttribute('aria-label','Play '+title)});
  v.addEventListener('timeupdate',()=>{if(v.duration){fill.style.width=(v.currentTime/v.duration*100)+'%';time.textContent=t(v.currentTime)+' / '+t(v.duration)}});
  v.addEventListener('ended',()=>{time.textContent=label});
  return v;
 };
 const toggle=()=>{const x=get();x.paused?x.play().catch(()=>{}):x.pause()};
 play.addEventListener('click',toggle);
 tile.querySelector('img')?.addEventListener('click',toggle);
 sound.addEventListener('click',()=>{muted=!muted;if(v)v.muted=muted;sound.innerHTML=muted?OFF:ON;sound.setAttribute('aria-label',muted?'Unmute':'Mute')});
 bar.addEventListener('click',e=>{const x=get(),r=bar.getBoundingClientRect(),go=()=>{x.currentTime=(e.clientX-r.left)/r.width*x.duration};x.duration?go():x.addEventListener('loadedmetadata',go,{once:true});if(x.paused)x.play().catch(()=>{})});
});
}
