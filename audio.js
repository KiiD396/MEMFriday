'use strict';
const soundtrack=(()=>{
  // Optional licensed loops served beside the game, e.g. { graduation:'assets/graduation.mp3' }.
  const recordings={};
  const prefs={music:true,sound:true};
  const key='xm-mem-friday:audio';
  let ctx,fx,band,scene,loop,timer,step,next,started=false,reported=false;
  let editing=false,loopStart=0,filmFx;
  const cache=new Map();
  const songs={
    office:[114,'triangle',[60,64,67,0,69,67,64,62,60,0,64,62,55,0,57,59]],
    campus:[94,'sine',[72,0,76,79,81,0,79,76,74,0,72,69,67,0,69,71]],
    graduation:[78,'triangle',[72,0,0,76,79,0,0,76,74,0,72,69,67,0,0,0]],
    rescue:[125,'triangle',[60,64,67,72,0,69,67,64,62,65,69,74,72,0,67,0]],
    festival:[136,'square',[72,0,76,79,81,84,79,76,74,0,77,81,84,0,79,0]],
    finale:[89,'sine',[79,76,72,0,69,0,67,0,64,67,69,71,72,0,0,0]]
  };
  const chords=[[48,52,55],[45,48,52],[41,45,48],[43,47,50],[48,52,55],[40,43,47],[41,45,48],[43,47,50]];
  const filmScores=[null,
    [.43,'sine',[57,0,64,0,60,0,59,0,57,64,69,71,72,76,79,83,84,0,79,76,74,0,72,0,76,74,72,67,72,0,0,0]],
    [.32,'triangle',[60,64,67,72,69,0,67,64,65,69,72,76,74,0,72,0]],
    [.21,'triangle',[81,76,72,69,64,60,57,52,48,52,57,60,64,69,72,76]],
    [.5,'sine',[72,0,67,64,60,0,0,0,65,0,69,72,67,0,0,0,64,67,72,76,79,0,0,0]]
  ];
  const cues={
    message:[790,1054],breeze:[790,990,1185],water:[523,980,659],
    bell:[785,1047,785],sparkle:[659,830,988,1319],
    check1:[523],check2:[659],check3:[784],click:[140],tick:[1200],
    tap:[620],walk:[260,310],foot:[112],arrive:[540,810],talk:[444,555,444],next:[680,865],
    lane:[185,290],pickup:[880,1175,1568],bump:[180,95,70],miss:[330,196],link:[523,659,784],
    fit:[330,660,990],shoot:[680,330,145],pop:[1050,1460,760],camera:[1240,180,840],
    reward:[523,659,784,1047],correct:[660,990,1320],joke:[494,392,330,392],
    drum:[126,69],clap:[1280,720],cheer:[392,523,659,784,1047],ring:[820,620,820,620],paper:[345,410],
    train:[660,880,660],coin:[988,1319],hint:[494,740],close:[480,320],
    jump:[330,494,740],land:[392,587],fall:[440,330,247,147],wing:[670,820],lazy:[440,370]
  };
  function report(msg){
    if(!reported){toast(msg);reported=true}
  }
  function labels(){
    for(const id of ['music','sound']){
      const el=document.getElementById(id);
      const name=id==='music'?'背景音乐':'动作音效';
      el.setAttribute('aria-pressed',String(prefs[id]));
      el.title=(prefs[id]?'关闭':'开启')+name;
      el.setAttribute('aria-label',el.title);
    }
  }
  function tone(bus,hz,when,duration,volume,type='triangle',end=hz){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(hz,when);
    if(end!==hz)osc.frequency.exponentialRampToValueAtTime(end,when+duration);
    gain.gain.setValueAtTime(.0001,when);
    gain.gain.linearRampToValueAtTime(volume,when+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
    osc.connect(gain);gain.connect(bus);osc.start(when);osc.stop(when+duration+.01);
  }
  function play(name,bus=fx){
    if(!ctx||!prefs.sound||document.hidden)return;
    if(name==='rewind'){
      for(let i=0;i<3;i++)tone(bus,1174,ctx.currentTime+i*.23,.84,.085,'triangle',98);
      return;
    }
    if(name==='water'||name==='flutter'||name==='page'){
      const wave=name==='water',duration=wave?1.8:name==='page' ? .28 : .45;
      const noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*Math.sin(Math.PI*i/data.length)*(wave ? .12 : .17);
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      filter.frequency.value=wave?820:1600;
      source.buffer=noise;source.connect(filter);filter.connect(bus);source.start();
      if(!wave)return;
    }
    const notes=cues[name],percussion=['drum','clap','bump','foot','shoot','pop'].includes(name);
    notes.forEach((note,i)=>tone(bus,note,ctx.currentTime+i*(percussion ? .037 : .073),
      percussion ? .11 : .2,name==='foot' ? .045 : .115,percussion?'sine':'triangle',percussion?note*.43:note));
  }
  const hz=midi=>440*Math.pow(2,(midi-69)/12);
  // Drive the score from the picture clock so a pause never advances the music.
  function filmFrame(act,time,cue){
    if(scene!==null){stopBand();scene=null}
    if(!ctx||document.hidden)return;
    if(cue&&prefs.sound){
      if(!filmFx){filmFx=ctx.createGain();filmFx.connect(fx)}
      play(cue,filmFx);
    }
    if(!prefs.music)return;
    if(!band){
      band=ctx.createGain();band.connect(ctx.destination);step=-1;
    }
    const [beat,wave,notes]=filmScores[act],index=Math.floor(time/beat);
    if(index===step)return;
    step=index;
    const note=notes[index%notes.length],now=ctx.currentTime;
    if(note)tone(band,hz(note),now,beat*2.6,.074,wave);
    if(index%4===0){
      const base=act===3||act===1&&index<12?45:chords[(index/4)%4][0];
      tone(band,hz(base),now,beat*5,.065,'sine');
      tone(band,hz(base+7),now,beat*4,.035,'sine');
    }
  }
  function pauseFilm(){
    stopBand();
    if(filmFx){filmFx.disconnect();filmFx=null}
  }
  function schedule(){
    const [tempo,wave,melody]=songs[scene],beat=30/tempo;
    if(next<ctx.currentTime-.2)next=ctx.currentTime;
    while(next<ctx.currentTime+.16){
      const chord=chords[Math.floor(step/8)%8],n=step%8;
      const lead=melody[step%16],soft=scene==='graduation'||scene==='finale';
      if(lead)tone(band,hz(lead+(step%64===47?5:0)),next,beat*(soft?3.5:1.7),wave==='square' ? .028 : .085,wave);
      if(n%4===0)tone(band,hz(chord[n===4&&!soft?2:0]),next,beat*3,.11,'sine');
      if(soft&&n===0)chord.forEach(note=>tone(band,hz(note+12),next,beat*9,.036,'sine'));
      if(n%2===1)tone(band,hz(chord[(n>>1)%3]+12),next,beat*1.9,.043,'triangle');
      if(scene==='rescue'||scene==='festival'){
        if(n%4===0)tone(band,140,next,.19,.12,'sine',44);
        if(n%4===2)tone(band,640,next,.09,.038,'triangle',115);
        if(scene==='festival'&&n%2)tone(band,3700,next,.045,.012,'square',1200);
      }
      step++;next+=beat;
    }
  }
  function stopBand(){
    clearInterval(timer);
    if(!band)return;
    const old=band;
    old.gain.cancelScheduledValues(ctx.currentTime);
    old.gain.setTargetAtTime(0,ctx.currentTime,editing||scene===null ? .003 : .045);
    if(loop){loop.stop(ctx.currentTime+(editing ? .016 : .2));loop=null}
    setTimeout(()=>old.disconnect(),300);
    band=null;
  }
  function position(){
    return editing&&loop?((ctx.currentTime-loopStart)/loop.buffer.duration)%1:0;
  }
  function pattern(song,offset=0){
    const pcm=studio.render(song);
    const buffer=ctx.createBuffer(1,pcm.length,studio.rate);
    buffer.getChannelData(0).set(pcm);
    const start=ctx.currentTime,skip=offset*buffer.duration;
    loop=ctx.createBufferSource();loop.buffer=buffer;loop.loop=true;
    loop.connect(band);loop.start(start,skip);
    loopStart=start-skip;
  }
  function preview(song,offset){
    if(!editing)return false;
    if(!song){stopBand();return false}
    unlock(true);
    if(!ctx||document.hidden)return false;
    const phase=offset??position();
    stopBand();
    band=ctx.createGain();band.connect(ctx.destination);
    band.gain.value=0;band.gain.setTargetAtTime(.7,ctx.currentTime,.003);
    pattern(song,phase);
    return true;
  }
  async function backing(){
    if(editing)return;
    stopBand();
    if(!ctx||!scene||!prefs.music||document.hidden)return;
    const bus=band=ctx.createGain();
    bus.connect(ctx.destination);bus.gain.value=0;
    if(typeof scene==='object'){
      bus.gain.setTargetAtTime(.56,ctx.currentTime,.012);
      pattern(scene);return;
    }
    bus.gain.setTargetAtTime(.56,ctx.currentTime,.16);
    const file=recordings[scene];
    if(file){
      try{
        if(!/^assets\/[\w.-]+\.(mp3|wav|ogg)$/i.test(file))throw Error('Expected a local audio file');
        if(!cache.has(file)){
          const res=await fetch(file);
          if(!res.ok)throw Error(`HTTP ${res.status}`);
          cache.set(file,await ctx.decodeAudioData(await res.arrayBuffer()));
        }
        if(band!==bus)return;
        loop=ctx.createBufferSource();loop.buffer=cache.get(file);loop.loop=true;
        loop.connect(bus);loop.start();return;
      }catch(e){
        if(band!==bus)return;
        console.warn('配乐读取失败',e);toast('替换配乐不可用，已切回原创旋律。');
      }
    }
    step=0;next=ctx.currentTime;schedule();timer=setInterval(schedule,85);
  }
  function unlock(audition=false){
    if(!started||(!audition&&!prefs.music&&!prefs.sound)||document.hidden)return;
    try{
      if(!ctx){
        const Context=window.AudioContext||window.webkitAudioContext;
        ctx=new Context();fx=ctx.createGain();fx.connect(ctx.destination);
        if(scene)backing();
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>report('声音被拦截，点一下画面重试。'));
    }catch{report('当前浏览器无法播放音频，可继续静音游玩。')}
  }
  function toggle(id){
    prefs[id]=!prefs[id];labels();
    try{localStorage.setItem(key,JSON.stringify(prefs))}catch{toast('本次声音设置仅在当前页面有效。')}
    unlock();
    if(id==='music')backing();
    else if(fx){fx.gain.value=prefs.sound?1:0;play('tap')}
  }
  function init(){
    try{
      const stored=JSON.parse(localStorage.getItem(key));
      for(const id of ['music','sound'])if(typeof stored?.[id]==='boolean')prefs[id]=stored[id];
    }catch{toast('无法读取音频偏好，本局使用默认设置。')}
    document.getElementById('sound').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 9h5l6-5v16l-6-5H2z"/><path fill="none" stroke="currentColor" stroke-width="2.5" d="M16 8q4 4 0 8M19 5q7 7 0 14"/></svg>';
    for(const id of ['music','sound'])document.getElementById(id).onclick=()=>toggle(id);
    labels();
    document.addEventListener('pointerdown',()=>unlock());
    document.addEventListener('visibilitychange',()=>{
      if(!ctx)return;
      if(document.hidden){stopBand();ctx.suspend().catch(()=>report('音频暂停异常，可手动关闭声音。'))}
      else {unlock();backing()}
    });
  }
  function setScene(act,page,song){
    const target=act<4?['office','campus','graduation','rescue'][act]:
      song||(['chat','result'].includes(page)?'finale':'festival');
    if(scene===target&&!editing)return;
    if(editing)stopBand();
    editing=false;scene=target;backing();
  }
  function edit(){
    editing=true;stopBand();
  }
  function stop(){
    stopBand();editing=false;scene=null;started=false;
  }
  return {init,play,setScene,edit,preview,position,stop,filmFrame,pauseFilm,start(){started=true;unlock()}};
})();
