(()=>{
 const el=id=>document.getElementById(id), modal=el('mediaView'),screen=el('screen'),foot=el('mediaFoot'),note=el('notice');
 const names=['Knihovna v režimu REAL','Knihovna v režimu TECH','Naruto 33 v polici','Vytažený svazek Naruto 33','Přeskládání knih','Posun sousedních svazků','Kontrola ISBN před nákupem','Statistiky sbírky','Přehled sérií','Chybějící díly','Obsazenost polic'];
 let pos=0,video,ctrl,swipe;
 const cache={};
 const pad=n=>String(n).padStart(2,'0');
 function open(gallery){
  foot.hidden=!gallery;note.textContent='';ctrl=new AbortController();modal.showModal()
 }
 function slide(delta){
  pos=(pos+delta+names.length)%names.length;
  const pic=new Image();pic.alt=names[pos];pic.src='media/'+pad(pos+1)+'.webp';
  el('openPic').href=pic.src;el('counter').textContent=(pos+1)+' / '+names.length;
  el('mediaTitle').textContent=pic.alt;screen.replaceChildren(pic)
 }
 el('photos').onclick=()=>{open(true);pos=0;slide(0)};
 el('backPic').onclick=()=>slide(-1);el('nextPic').onclick=()=>slide(1);
 screen.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0].clientX:null};
 screen.ontouchend=e=>{if(foot.hidden||swipe===null)return;const dx=e.changedTouches[0].clientX-swipe;if(Math.abs(dx)>55)slide(dx>0?-1:1);swipe=null};
 document.addEventListener('keydown',e=>{
  if(!modal.open)return;
  if(['Escape','ArrowLeft','ArrowRight'].includes(e.key))e.stopPropagation();
  if(!foot.hidden&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}
 },true);
 el('dismiss').onclick=()=>modal.close();
 modal.onclose=()=>{ctrl.abort();video?.pause();screen.replaceChildren();video=null;el('getZip').disabled=false};
 async function asset(key,size,mime,label,signal){
  if(cache[key])return cache[key];
  const parts=Array(Math.ceil(size/720000));let next=0,done=0;
  const status=()=>{if(!signal.aborted)note.textContent=label+' · '+Math.round(done/size*100)+' %'};
  status();
  async function worker(){
   while(next<parts.length){
    const i=next++,r=await fetch('media/'+key+'-'+pad(i),{signal});
    if(!r.ok)throw Error();
    parts[i]=await r.arrayBuffer();
    if(parts[i].byteLength!==Math.min(720000,size-i*720000))throw Error();
    done+=parts[i].byteLength;status()
   }
  }
  await Promise.all(Array.from({length:4},worker));
  if(signal.aborted)return;
  note.textContent='';
  return cache[key]=URL.createObjectURL(new Blob(parts,{type:mime}))
 }
 el('film').onclick=async()=>{
  open(false);const {signal}=ctrl;
  el('mediaTitle').textContent='Knihovna ve 3D · 1:30';
  video=document.createElement('video');video.controls=true;video.playsInline=true;video.muted=true;video.poster='media/01.webp';
  screen.replaceChildren(video);
  try{
   const url=await asset('v2',14097469,'video/mp4','Načítám video',signal);
   if(signal.aborted)return;
   const a=document.createElement('a');a.href=url;a.download='Knihovna-ukazka-CREW-2.mp4';a.textContent='Stáhnout video · MP4';
   note.replaceChildren(a);a.style.color='#ffc4cc';
   video.src=url;video.play().catch(()=>{})
  }catch{if(!signal.aborted)note.textContent='Video se nepodařilo načíst. Zavři okno a zkus to znovu.'}
 };
 el('getZip').onclick=async()=>{
  const {signal}=ctrl;el('getZip').disabled=true;
  try{
   const url=await asset('zip',11324320,'application/zip','Připravuji snímky',signal);
   if(signal.aborted)return;
   const a=document.createElement('a');a.href=url;a.download='Knihovna-snimky-CREW.zip';note.replaceChildren(a);a.click()
  }catch{if(!signal.aborted)note.textContent='Stažení selhalo. Zkus to znovu.'}
  finally{if(!signal.aborted)el('getZip').disabled=false}
 }
})();
