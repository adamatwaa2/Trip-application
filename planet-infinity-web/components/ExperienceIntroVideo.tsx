"use client";
import {useEffect,useRef,useState} from "react";
import styles from "./ExperienceIntroVideo.module.css";

export function ExperienceIntroVideo({src,poster,label,atmosphere}:{src:string;poster?:string;label:string;atmosphere?:"desert"}){
 const knownOpening=src==="/media/doomsday/marvel-studios-intro-31s-v1.mp4";
 const mobileSrc=knownOpening?"/media/doomsday/marvel-studios-intro-31s-mobile-v1.mp4":undefined;
 const openingPoster=poster||(knownOpening?"/media/doomsday/marvel-studios-intro-v1.jpg":undefined);
 const video=useRef<HTMLVideoElement|null>(null),userPaused=useRef(false),finished=useRef(false);
 const [muted,setMuted]=useState(true),[paused,setPaused]=useState(true),[ended,setEnded]=useState(false),[failed,setFailed]=useState(false),[inView,setInView]=useState(false);
 useEffect(()=>{
  const element=video.current;if(!element)return;
  let active=true;userPaused.current=false;finished.current=false;
  element.defaultMuted=true;element.muted=true;
  const observer=new IntersectionObserver(([entry])=>{setInView(entry.isIntersecting);if(entry.isIntersecting){element.preload="auto";if(!userPaused.current&&!finished.current&&!document.hidden)void element.play().catch(()=>{if(active)setPaused(true);});}else element.pause();},{rootMargin:"120px",threshold:0.05});
  observer.observe(element);
  const visibility=()=>{if(document.hidden)element.pause();else if(inView&&!userPaused.current&&!finished.current)void element.play().catch(()=>setPaused(true));};
  document.addEventListener("visibilitychange",visibility);
  return()=>{active=false;observer.disconnect();document.removeEventListener("visibilitychange",visibility);element.pause();};
 },[src,inView]);
 const sound=()=>{const element=video.current;if(!element)return;const next=!element.muted;element.muted=next;setMuted(next);if(!userPaused.current&&!finished.current)void element.play().catch(()=>setPaused(true));};
 const playback=()=>{const element=video.current;if(!element)return;if(element.paused){if(element.ended){element.currentTime=0;finished.current=false;setEnded(false);}userPaused.current=false;void element.play().catch(()=>setPaused(true));}else{userPaused.current=true;element.pause();}};
 return <section className={styles.intro} data-atmosphere={atmosphere} aria-label={label}>
  {atmosphere==="desert"&&openingPoster?<img className={styles.backdrop} src={openingPoster} alt="" aria-hidden="true"/>:null}
  <video ref={video} poster={openingPoster} autoPlay={inView} muted={muted} playsInline preload="none" controls={false} aria-label={label} onPlaying={()=>{setPaused(false);setFailed(false);}} onPause={()=>setPaused(true)} onEnded={()=>{finished.current=true;setEnded(true);setPaused(true);}} onVolumeChange={()=>setMuted(video.current?.muted??true)} onError={()=>setFailed(true)}>
   {mobileSrc?<source src={mobileSrc} media="(max-width: 600px)" type="video/mp4"/>:null}
   <source src={src} type="video/mp4"/>
  </video>
  <div className={styles.controls} data-intro-controls>
   <button type="button" onClick={sound} aria-label={muted?"Turn opening sound on":"Mute opening video"} title={muted?"Sound on":"Mute"} aria-pressed={!muted}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4Z"/>{muted?<path d="m16 9 5 6m0-6-5 6"/>:<path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>}</svg></button>
   <button type="button" onClick={playback} aria-label={ended?"Replay opening video":paused?"Resume opening video":"Pause opening video"} title={ended?"Replay":paused?"Resume":"Pause"}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">{paused?<><path d="M4 9a8 8 0 1 1 0 6M4 4v5h5"/></>:<><path d="M8 5v14M16 5v14"/></>}</svg></button>
  </div>
  {failed?<p className={styles.error} role="status">The opening could not load. <a href={src}>Open video</a></p>:null}
 </section>;
}
