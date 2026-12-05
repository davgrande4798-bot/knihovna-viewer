(() => {
  'use strict';
  const bt=$('realMode'), tag=$('modeTag'), status=$('realStatus');
  let busy=false;
  async function loadImage(src){const img=new Image();img.src=src;await img.decode();return img;}
  async function loadReal(){
    const [response,img]=await Promise.all([fetch('real-r25-vertices.bin',{cache:'force-cache'}),loadImage('real-r25-atlas.jpg')]);
    if(!response.ok)throw Error('Chybí webová geometrie REAL R25 (HTTP '+response.status+')');
    const data=await response.arrayBuffer();
    if(data.byteLength!==1089024||img.width!==4096||img.height!==4096)throw Error('Neplatný webový balíček REAL R25');
    const a=new Float32Array(data);if(!a.every(Number.isFinite))throw Error('Neplatné souřadnice REAL');
    return {data,img,count:17016};
  }
  async function loadTech(){return {data:decode(V),img:await loadImage('data:image/png;base64,'+A),count:D.vertexCount};}
  function applyAsset(asset){
    if(soft){softVerts=new Float32Array(asset.data);softImage=asset.img;softTris=[];}
    else if(gl){
      gl.bindBuffer(gl.ARRAY_BUFFER,modelBuffer);gl.bufferData(gl.ARRAY_BUFFER,asset.data,gl.STATIC_DRAW);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,asset.img);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      atlasFiltered=false;atlasMip=false;
      if(gl.getError()!==gl.NO_ERROR)throw Error('Grafická paměť nebo textury nejsou dostupné');
      if((asset.img.width&(asset.img.width-1))===0&&(asset.img.height&(asset.img.height-1))===0){gl.generateMipmap(gl.TEXTURE_2D);atlasMip=gl.getError()===gl.NO_ERROR;}
    } else throw Error('3D vykreslování ještě není dostupné');
    currentVertexCount=asset.count;
  }
  bt.onclick=async()=>{
    if(busy)return;if(!ready){status.textContent='Model se ještě načítá.';return;}
    busy=true;bt.disabled=true;const next=renderMode==='TECH'?'REAL':'TECH';const before=renderMode;let changed=false;
    status.textContent=next==='REAL'?'Načítám REAL R25…':'Načítám TECH R16.1…';
    try{
      const asset=next==='REAL'?(realAssets||=await loadReal()):(techAssets||=await loadTech());
      if(!ready)throw Error('3D režim se právě obnovuje');
      changed=true;applyAsset(asset);renderMode=next;
      tag.textContent=next;bt.textContent=next==='REAL'?'Přepnout na TECH':'Přepnout na REAL';bt.classList.toggle('active',next==='REAL');
      status.textContent=next==='REAL'?'REAL R25 · optimalizované webové textury':'TECH R16.1';render();
    }catch(err){
      console.warn('Přepnutí modelu:',err);if(changed){try{const old=before==='TECH'?(techAssets||=await loadTech()):realAssets;if(old)applyAsset(old);renderMode=before;render();}catch(e){if(gl)await startSoft().catch(fail);}}
      status.textContent='Přepnutí se nezdařilo: '+err.message+'. Původní režim zůstává.';
    }finally{busy=false;bt.disabled=false;}
  };
})();