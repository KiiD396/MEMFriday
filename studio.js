'use strict';
const studio=(()=>{
  const beats=8,rate=24000;
  const voices=['底鼓','拍手','贝斯','琴声','军鼓','踩镲','木琴','合成器'];
  const pitch=['','C','D','E','F','G','A','B','C↑'];
  const melodic=v=>[2,3,6,7].includes(v);
  const active=song=>song.tracks.some(track=>track.notes.some(Boolean));
  const preset=()=>({bpm:120,tracks:[
    {voice:0,notes:[1,0,0,1,1,0,0,0]},
    {voice:1,notes:[0,0,1,0,0,0,1,0]},
    {voice:2,notes:[1,0,5,0,6,0,4,5]},
    {voice:3,notes:[3,5,0,8,6,5,3,2]}
  ]});
  function valid(song){
    const {bpm,tracks}=song||{};
    return Number.isInteger(bpm)&&bpm>=60&&bpm<=180&&Array.isArray(tracks)&&
      tracks.length>=1&&tracks.length<=8&&tracks.every(track=>{
        const {voice,notes}=track||{};
        return Number.isInteger(voice)&&voice>=0&&voice<voices.length&&Array.isArray(notes)&&
          notes.length===beats&&notes.every(n=>Number.isInteger(n)&&n>=0&&n<=(melodic(voice)?8:1));
      })&&active(song);
  }

  // One short sample per instrument and pitch, shared by the player and the WAV writer.
  const samples=new Map();
  function sample(voice,note){
    const key=voice*10+note;
    if(samples.has(key))return samples.get(key);
    const data=new Float32Array(rate*[.34,.16,.53,.68,.24,.13,.45,.53][voice]);
    const frequency=(voice===2?65.406:voice===6?523.25:261.626)*2**([0,2,4,5,7,9,11,12][note-1]/12);
    const sin=Math.sin,tau=2*Math.PI;
    let seed=12345,previous=0;
    for(let i=0;i<data.length;i++){
      const t=i/rate,p=t*tau*frequency;
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const noise=seed/2147483648-1,high=noise-previous;
      previous=noise;
      let value;
      switch(voice){
        case 0:value=.72*sin(tau*(48*t+2.3*(1-Math.exp(-52*t))))*Math.exp(-14*t);break;
        case 1:value=.28*high*Math.exp(-32*Math.max(0,t-.033))*(t<.033&&t%.011>.006 ? .12 : 1);break;
        case 2:value=.38*(sin(p)+.32*sin(2*p))*Math.exp(-5*t);break;
        case 3:value=.29*(sin(p)+.36*sin(2*p)+.16*sin(3*p))*Math.exp(-6*t);break;
        case 4:value=(.31*noise+.33*sin(tau*182*t))*Math.exp(-19*t);break;
        case 5:value=.18*high*Math.exp(-38*t);break;
        case 6:value=.25*(sin(p)+.45*sin(4.01*p)*Math.exp(-20*t))*Math.exp(-10*t);break;
        case 7:value=.22*(sin(p)+.55*sin(1.008*p)+.26*sin(3*p))*Math.exp(-4*t);break;
      }
      data[i]=value*Math.min(1,t*500,(data.length-i-1)/350);
    }
    samples.set(key,data);
    return data;
  }
  function render(song){
    const pcm=new Float32Array(Math.round(rate*beats*60/song.bpm));
    for(const {voice,notes} of song.tracks){
      notes.forEach((note,i)=>{
        if(!note)return;
        const wave=sample(voice,note),start=Math.round(i*pcm.length/beats);
        // Carry a note's tail over the loop boundary instead of clipping the last beat.
        for(let j=0;j<wave.length;j++)pcm[(start+j)%pcm.length]+=wave[j];
      });
    }
    for(let i=0;i<pcm.length;i++)pcm[i]=.94*Math.tanh(pcm[i]);
    return pcm;
  }
  function wav(song,repeats){
    const pcm=render(song),samples=new DataView(new ArrayBuffer(pcm.length*2));
    for(let i=0;i<pcm.length;i++)samples.setInt16(i*2,Math.round(32767*pcm[i]),true);
    const header=new DataView(new ArrayBuffer(44)),bytes=samples.byteLength*repeats;
    const tag=(at,text)=>[...text].forEach((c,i)=>header.setUint8(at+i,c.charCodeAt(0)));
    const u32=(at,n)=>header.setUint32(at,n,true),u16=(at,n)=>header.setUint16(at,n,true);
    tag(0,'RIFF');u32(4,36+bytes);tag(8,'WAVEfmt ');u32(16,16);
    u16(20,1);u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);
    tag(36,'data');u32(40,bytes);
    return new Blob([header,...Array(repeats).fill(samples)],{type:'audio/wav'});
  }
  function mount(root,current,recent,exit,quick=false){
    const copy=s=>({bpm:s.bpm,tracks:s.tracks.map(t=>({voice:t.voice,notes:t.notes.slice()}))});
    let song=current?copy(current):preset();
    const initialSong=JSON.stringify(song);
    let playing=false,offset=0,column=-1,press=null,downloadURL;
    const colors=['#ff906f','#ffd568','#58e4c3','#eea4ff','#83caff','#ff9bb8','#b0e975','#ffae66'];
    root.innerHTML=`<section class="desk" aria-label="八拍编曲台">
      <div class="transport">
        <button class="listen">▶ 试听</button>
        <label><span><b></b> BPM</span><input aria-label="速度 BPM" type="range" min="60" max="180"></label>
        <button class="clear-song">清空</button>
      </div>
      <div class="ticks"><b></b>${Array.from({length:beats},(_,i)=>`<span>${i+1}</span>`).join('')}</div>
      <div class="tracks"></div>
      <p class="desk-hint" role="status"></p>
      <div class="rack-tools"><button class="add-track">＋ 加轨</button>
        <button class="recall" ${recent?'':'hidden'}>载入上首</button><button class="export-song">下载 WAV</button></div>
      <div class="rack-finish"><button class="back-song">${quick?'返回选关':'返回'}</button><button class="apply-song">${quick?.fromStory?'保存并继续冒险':quick?'保存并回首页':'保存并用于票根'}</button></div>
      <dialog class="rack-picker"></dialog>
    </section>`;
    const find=selector=>root.querySelector(selector);
    const rows=find('.tracks'),popup=find('.rack-picker'),tempo=find('input'),listen=find('.listen');
    const add=find('.add-track'),apply=find('.apply-song'),download=find('.export-song');
    const hint=find('.desk-hint'),ticks=find('.ticks');
    function highlight(index){
      if(column===index)return;
      column=index;
      root.querySelectorAll('.on-beat').forEach(el=>el.classList.remove('on-beat'));
      if(index>=0){
        ticks.children[index+1].classList.add('on-beat');
        for(const row of rows.children)row.children[index+1].classList.add('on-beat');
      }
    }
    function frame(){
      if(playing)highlight(Math.floor(soundtrack.position()*beats));
    }
    function pause(){
      press=null;
      popup.querySelector('audio')?.pause();
      if(!playing)return;
      offset=soundtrack.position();playing=soundtrack.preview();
      highlight(-1);listen.textContent='▶ 继续';
    }
    listen.onclick=()=>{
      if(playing){pause();return}
      playing=soundtrack.preview(song,offset);
      if(playing){listen.textContent='Ⅱ 暂停';frame()}
      else hint.textContent='当前无法试听，仍可编辑和下载。';
    };
    function changed(){
      const ready=active(song);
      listen.disabled=apply.disabled=download.disabled=!ready;
      if(!ready){
        pause();offset=0;listen.textContent='▶ 试听';
      }else if(playing)soundtrack.preview(song);
      hint.textContent=ready?'点格开关 · 长按旋律格调音 · 点乐器换轨或删除':'至少点亮一格，才能试听、保存或下载。';
    }
    function pad(cell,track,i){
      const n=track.notes[i],tuned=melodic(track.voice);
      cell.textContent=n?(tuned?pitch[n]:'●'):'';
      cell.setAttribute('aria-pressed',String(!!n));
      cell.setAttribute('aria-label',`${voices[track.voice]} 第 ${i+1} 拍${n&&tuned?' '+pitch[n]:''}`);
      if(tuned)cell.title='长按或按 Shift + Enter 选择音高';
    }
    function grid(){
      tempo.value=song.bpm;find('label b').textContent=song.bpm;
      ticks.firstElementChild.textContent=`${song.tracks.length}/8 轨`;
      add.disabled=song.tracks.length>=8;
      add.textContent=add.disabled?'已满轨':'＋ 加轨';
      const scroll=rows.scrollTop;
      rows.replaceChildren();
      song.tracks.forEach((track,j)=>{
        const row=document.createElement('div');
        row.className='track';row.style.setProperty('--led',colors[j]);
        row.innerHTML=`<button class="instrument" aria-label="第 ${j+1} 轨 ${voices[track.voice]}，换乐器或删除">${voices[track.voice]}<span>▾</span></button>`;
        row.firstElementChild.onclick=()=>instrument(j);
        track.notes.forEach((_,i)=>{
          const cell=document.createElement('button');
          cell.className='pad';pad(cell,track,i);
          cell.oncontextmenu=e=>e.preventDefault();
          cell.onpointerdown=e=>{
            if(e.isPrimary&&e.button===0)press={cell,time:performance.now()};
          };
          cell.onpointercancel=()=>{press=null};
          cell.onclick=e=>{
            const held=press?.cell===cell&&performance.now()-press.time>=400;
            press=null;
            if(melodic(track.voice)&&(held||e.shiftKey)){
              choose('选一个音高',pitch.slice(1),track.notes[i]-1,n=>{
                track.notes[i]=n+1;pad(cell,track,i);changed();
              });
            }else{
              track.notes[i]=track.notes[i]?0:1;pad(cell,track,i);changed();
            }
          };
          row.append(cell);
        });
        rows.append(row);
      });
      rows.scrollTop=scroll;column=-1;frame();changed();
    }
    function dialogBox(title,body){
      popup.innerHTML=`<h2>${title}</h2>${body}<button class="secondary dismiss">返回编曲台</button>`;
      find('.dismiss').onclick=()=>popup.close();
      popup.showModal();
    }
    function choose(title,options,selected,select){
      dialogBox(title,`<div class="rack-options">${options.map((name,i)=>
        `<button aria-pressed="${i===selected}">${name}</button>`).join('')}</div>`);
      [...find('.rack-options').children].forEach((button,i)=>button.onclick=()=>{popup.close();select(i)});
    }
    function instrument(j){
      const track=song.tracks[j];
      const options=voices.slice();
      if(track&&song.tracks.length>1)options.push('删除此轨');
      choose(track?`第 ${j+1} 轨 · 更换乐器`:'添加乐器',options,track?.voice,voice=>{
        if(!track)song.tracks.push({voice,notes:Array(beats).fill(0)});
        else if(voice===voices.length)song.tracks.splice(j,1);
        else{
          track.voice=voice;
          if(!melodic(voice))track.notes=track.notes.map(n=>n?1:0);
        }
        grid();
        if(!track)rows.scrollTop=rows.scrollHeight;
      });
    }
    add.onclick=()=>instrument(song.tracks.length);
    tempo.oninput=()=>{
      song.bpm=tempo.valueAsNumber;
      find('label b').textContent=song.bpm;changed();
    };
    find('.clear-song').onclick=()=>{
      for(const track of song.tracks)track.notes.fill(0);
      grid();
    };
    find('.recall').onclick=()=>{
      pause();offset=0;song=copy(recent);grid();listen.textContent='▶ 试听';
      hint.textContent=quick?'已载入上首，可继续编辑或下载。':'已载入上首，保存后才会用于本局。';
    };
    function release(){
      if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL=null}
    }
    popup.onclose=()=>{
      popup.querySelector('audio')?.pause();release();
    };
    download.onclick=()=>{
      pause();
      dialogBox('下载我的节奏',`<p>每遍 8 拍 · ${song.bpm} BPM</p>
        <div class="rack-options">${[4,8,16].map(n=>`<button data-times="${n}">${n} 遍</button>`).join('')}</div>
        <audio controls aria-label="试听导出文件"></audio><a class="gold wav-link">下载 WAV</a>
        <p class="fine">文件只含乐器声。若微信限制下载，请用系统浏览器打开；不同浏览器不共享本机作品。</p>`);
      const audio=find('audio'),link=find('.wav-link'),buttons=popup.querySelectorAll('[data-times]');
      function prepare(button){
        const repeats=Number(button.dataset.times);
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        audio.pause();release();
        try{
          downloadURL=URL.createObjectURL(wav(song,repeats));
          link.href=audio.src=downloadURL;
          link.download=`周五音乐节-${song.bpm}BPM-${repeats}遍.wav`;
          link.textContent=`下载 WAV · ${(480*repeats/song.bpm).toFixed(1)} 秒`;
        }catch(err){
          console.error('WAV 导出失败',err);popup.close();toast('无法生成音频，请尝试少一些循环次数。');
        }
      }
      for(const button of buttons)button.onclick=()=>prepare(button);
      prepare(buttons[1]);
    };
    find('.back-song').onclick=()=>exit();
    apply.onclick=()=>exit(song);
    grid();
    return {frame,pause,dirty:()=>JSON.stringify(song)!==initialSong,dispose(){pause();release()}};
  }
  return {valid,render,rate,mount};
})();
