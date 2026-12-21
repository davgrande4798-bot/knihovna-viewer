const $=id=>document.getElementById(id);
const sets=[
 ['Naruto','NARUTO',26,8,29,17,'#ffe7ba','#9a2716',2.25,19],
 ['Bleach','BLEACH',14,8,19,18,'#f1f3fc','#243b70',2.25,19],
 ['Fullmetal Alchemist','FULLMETAL',2,7,5,19,'#aa2931','#fff0d9',1.8,20],
 ['Tokijský ghúl','TOKYO GHOUL',2,8,4,18,'#e1dbd4','#25212c',1.45,20],
 ['Útok titánů','TITÁNI',11,8,15,17,'#71543b','#fff7db',2.3,18.5],
 ['Berserk Deluxe','BERSERK',2,6,6,45,'#221d20','#ee5747',2.15,21.5]
];
const caps=[320,310,400],books=[];
sets.forEach(([name,short,start,len,gap,mm,paper,ink,size,h],s)=>{
 for(let n=start;n<start+len;n++)books.push({id:books.length,s,row:s>>1,name,short,n,mm,paper,ink,size,h,initial:n!==gap,label:name+' · '+n,pic:'covers/'+s+'-'+n+'.webp'});
});
let page,active,trial,pick,tech;
const cm=x=>(x/10).toLocaleString('cs-CZ')+' cm',used=r=>books.filter(b=>b.row===r&&b.own).reduce((a,b)=>a+b.mm,0);
const here=()=>books.filter(b=>b.own||b.id===trial);
const meter=(v,t)=>'<div class="meter"><div style="width:'+100*v/t+'%"></div></div>';
function reset(){
 books.forEach(b=>{b.own=b.initial;b.read=b.own&&(b.id%5<3)});page='shop';active=trial=-1;pick=3;tech=false;draw()
}
function draw(){
 const old=$('cabinet');old.classList.toggle('tech',tech);
 $('real').setAttribute('aria-pressed',!tech);$('tech').setAttribute('aria-pressed',tech);
 old.replaceChildren();
 caps.forEach((cap,row)=>{
  let tray=document.createElement('div');tray.className='shelf';
  let extra=books[trial]?.row===row?books[trial].mm:0;
  let free=cap-used(row)-extra;
  tray.innerHTML='<div class="label"><span>'+(tech?'Police '+(row+1)+' · '+cm(used(row)+extra)+' / '+cm(cap):sets[2*row][0]+'  /  '+sets[2*row+1][0])+'</span><span>'+(extra?'Po vložení ':'Volno ')+cm(free)+'</span></div>';
  for(const b of here().filter(x=>x.row===row)){
   let el=document.createElement('button');el.className='book'+(b.read?' read':'')+(trial===b.id?' trial':'');el.dataset.id=b.id;
   el.setAttribute('aria-label',b.label);el.setAttribute('aria-pressed','false');
   el.style.cssText='--w:'+97.4*b.mm/cap+'cqw;--h:'+b.h+'cqw;--size:'+b.size+'cqw;--paper:'+b.paper+';--ink:'+b.ink+';--pic:url('+b.pic+')';
   el.innerHTML='<span class="spine"><b>'+b.short+'</b><em></em><i>'+b.n+'</i></span><img src="'+b.pic+'" alt="">';
   el.onclick=()=>choose(active===b.id?-1:b.id);tray.append(el);
  }
  old.append(tray)
 });
 mark();panel()
}
function mark(){
 for(const el of document.querySelectorAll('.book')){
  const on=+el.dataset.id===active;
  if(on){let tray=el.parentElement;el.style.setProperty('--x',(tray.clientWidth/2-el.offsetLeft-el.offsetWidth/2)+'px')}
  el.setAttribute('aria-pressed',on)
 }
 $('close').textContent=active<0?'Vyber hřbet knihy':books[active].label+' · Zasunout';
 $('close').disabled=active<0
}
function choose(id){
 active=id;if(id>=0){pick=id;page=id===trial?'shop':'info'}
 mark();panel()
}
function step(n){
 let a=here(),i=a.findIndex(b=>b.id===active);
 choose(a[i<0?(n>0?0:a.length-1):(i+n+a.length)%a.length].id)
}
function selectPick(id){
 trial=active=-1;pick=id;page='shop';draw()
}
function panel(){
 const own=books.filter(b=>b.own),read=own.filter(b=>b.read).length,missing=books.length-own.length;
 $('count').textContent=own.length+' knih  ·  6 sérií  ·  3 police';
 $('summary').innerHTML='<div><b>'+own.length+'</b>Ve sbírce</div><div><b>'+read+'</b>Dočteno</div><div><b>'+missing+'</b>Chybí v ukázce</div>';
 for(const id of ['info','shop','stats'])$(id).setAttribute('aria-pressed',page===id);
 let box=$('panel'),b=books[pick],set=books.filter(x=>x.s===b.s);
 if(page==='stats'){
  box.innerHTML='<h2>Přehled sérií</h2><p>Počítáme jen díly v této ukázce. Klepnutím na sérii zkontroluješ první chybějící díl.</p>';
  sets.forEach(([name],s)=>{
   let all=books.filter(x=>x.s===s),lost=all.filter(x=>!x.own),cnt=all.length-lost.length;
   let t=document.createElement('button');t.className='series';t.innerHTML='<span class="row">'+name+'<span>'+cnt+' / '+all.length+'</span></span>'+meter(cnt,all.length)+'<span>'+(lost.length?'Chybí č. '+lost.map(x=>x.n).join(', '):'Všechny ukázkové díly máš')+' · Dočteno '+all.filter(x=>x.read).length+'</span>';
   t.onclick=()=>selectPick((lost[0]||all[0]).id);box.append(t)
  });return
 }
 if(page==='info'){
  if(active<0){box.innerHTML='<h2>Detail knihy</h2><p>Klepni na hřbet v knihovně nebo vyber svazek šipkami.</p>';return}
  let bk=books[active];
  box.innerHTML='<h2>'+bk.label+'</h2><p>'+(bk.s===5?'Anglicky · Deluxe':'Česky')+' · Police '+(bk.row+1)+' · Hřbet '+cm(bk.mm)+'</p><div class="result"><b class="ok">'+(bk.own?'Ve sbírce':'Na zkoušku')+'</b><p>'+(bk.read?'Dočteno':'Nepřečteno')+'</p></div>'+(bk.own?'<button class="action" id="toggle">'+(bk.read?'Označit jako nepřečtené':'Označit jako dočtené')+'</button>':'')+'<button class="secondary" id="verify">Zkontrolovat před nákupem</button>';
  if(bk.own)$('toggle').onclick=()=>{bk.read=!bk.read;document.querySelector('[data-id="'+active+'"]').classList.toggle('read',bk.read);panel()};
  $('verify').onclick=()=>selectPick(bk.id);return
 }
 let free=caps[b.row]-used(b.row),fits=free>=b.mm,trying=trial===b.id;
 let msg=b.own?'Tenhle díl už máš':trying?'Takto se vejde do police':fits?'Chybí ti a vejde se':'V polici není dost místa';
 let sub=b.own?'Stejný svazek a edice jsou v polici '+(b.row+1)+'. Další kus se nezapočítá.':fits?'Po vložení do police '+(b.row+1)+' zbude '+cm(free-b.mm)+'.'+(trying?' Žlutý rámeček označuje zkoušenou knihu.':''):'Na polici '+(b.row+1)+' chybí '+cm(b.mm-free)+'. Ostatní knihy zůstanou na místě.';
 box.innerHTML='<h2>Mám ho už doma?</h2><p>Vyber díl a zkontroluj ho proti ukázkové sbírce.</p><div class="pair"><label>Série<select id="series">'+sets.map(([name],s)=>'<option value="'+s+'" '+(b.s===s?'selected':'')+'>'+name+'</option>').join('')+'</select></label><label>Svazek<select id="volume">'+set.map(x=>'<option value="'+x.id+'" '+(x.id===pick?'selected':'')+'>'+x.n+'</option>').join('')+'</select></label></div><div role="status" class="result"><b class="'+(!b.own&&fits?'ok':'warn')+'">'+msg+'</b><p>'+sub+'</p></div><div class="row meta"><span>Hřbet '+cm(b.mm)+'</span><span>Volno '+cm(free)+'</span></div>'+meter(used(b.row)+(trying?b.mm:0),caps[b.row])+'<button id="do" class="action">'+(b.own?'Najít v polici':trying?'Přidat do ukázkové sbírky':fits?'Vyzkoušet v polici':'Zobrazit rozměry polic')+'</button><button id="other" class="secondary">'+(trying?'Vrátit zpět':b.own?'Najít chybějící díl':'Zkusit vlastněný díl')+'</button>';
 $('series').onchange=e=>{let group=books.filter(x=>x.s===+e.target.value);selectPick((group.find(x=>!x.own)||group[0]).id)};
 $('volume').onchange=e=>selectPick(+e.target.value);
 $('do').onclick=()=>{
  if(b.own)choose(pick);
  else if(!fits){tech=true;draw()}
  else if(trying){b.own=true;trial=-1;active=pick;page='info';draw()}
  else{trial=pick;active=-1;draw()}
 };
 $('other').onclick=()=>{if(trying)selectPick(pick);else{let x=b.own?(set.find(x=>!x.own)||books.find(x=>!x.own)):set.find(x=>x.own);if(x)selectPick(x.id)}}
}
$('real').onclick=()=>{tech=false;draw()};$('tech').onclick=()=>{tech=true;draw()};
$('restart').onclick=reset;$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('close').onclick=()=>choose(-1);
for(const id of ['info','stats','shop'])$(id).onclick=()=>{page=id;if(id==='shop'&&trial!==-1)pick=trial;panel()};
document.onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.key==='Escape')choose(-1)};
window.addEventListener('resize',mark);reset();
