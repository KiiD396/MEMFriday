'use strict';
const $ = id=>document.getElementById(id);
const host=$('game'), dialog=$('dialog'), world=$('world');
const key='xm-mem-friday:v9';
const songKey='xm-mem-friday:last-song';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pages=['intro','roam','talk','puzzle','roundEnd','reward','exit','concert','chat','result'];
let state,cover=true,toastTimer,trial,editor,quick=null;
const fx=soundtrack.play;
const commute=()=>state.act===0&&!state.done[0].includes(1)&&
  (state.page==='intro'||state.page==='roam'||state.focus===1);
let hero={x:89,y:154}, path=[], destination=null;
let last=0,painted=-1,storageOK=true,routeTime=null;
let film=null;
const chapter=()=>chapters[state.act];
const task=()=>chapter().tasks[state.focus];
const score=()=>state.done.filter(ids=>ids.length===3).length*15+state.answers.filter(Boolean).length*8;
const random=n=>Math.floor(Math.random()*n);

function trackGameEvent(name,quickKind){
  if(typeof window.clarity!=='function')return;
  try{
    window.clarity('event',name);
    if(quickKind)window.clarity('set','quick_game',quickKind);
  }catch(error){
    console.warn('Clarity 事件发送失败：',name,error);
  }
}

function newState(previous){
  const questions=topics.map((pool,i)=>{
    const last=previous?.questions.find(q=>q.category===i);
    return {category:i,index:last?(last.index+1+random(pool.length-1))%pool.length:random(pool.length),flip:random(2)};
  });
  for(let i=questions.length-1;i>0;i--){
    const j=random(i+1);
    [questions[i],questions[j]]=[questions[j],questions[i]];
  }
  return {act:0,page:'intro',line:0,done:[[],[],[],[]],focus:0,moves:[],styles:[],questions,
    answers:[],question:0,encore:0,lights:[],round:null,photo:null};
}
function validate(s){
  const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
  if(!s||!index(s.act,5)||!pages.includes(s.page)||!index(s.focus,3)||!index(s.question,5)||
    ![s.done,s.styles,s.moves,s.questions,s.answers,s.lights].every(Array.isArray)||
    s.lights.some(i=>!index(i,3))||new Set(s.lights).size!==s.lights.length||
    s.done.length!==4||s.done.some((ids,i)=>!Array.isArray(ids)||new Set(ids).size!==ids.length||
      ids.some(id=>!index(id,3))||(i<s.act&&ids.length!==3)||(i>s.act&&ids.length!==0))||
    s.styles.some(i=>!index(i,3))||!index(s.encore,2)||
    (s.photo!=null&&(!s.done[2].includes(2)||!arcade.validSeats(s.photo,true)))||
    s.questions.length!==5||new Set(s.questions.map(q=>q.category)).size!==5||
    s.questions.some(q=>!index(q.category,5)||!index(q.index,topics[q.category].length)||!index(q.flip,2))||
    s.answers.some(a=>typeof a!=='boolean')||s.answers.length>5)return false;
  if(s.act===4){
    if(s.page==='concert')return true;
    return s.page==='intro' ? index(s.line,chapters[4].intro.length) :
      s.page==='result'?s.answers.length===5:s.page==='chat'&&[s.question,s.question+1].includes(s.answers.length);
  }
  if(['result','chat','concert'].includes(s.page)||s.answers.length)return false;
  if(['intro','exit'].includes(s.page)&&!index(s.line,chapters[s.act][s.page].length))return false;
  const done=s.done[s.act];
  if(s.page==='exit'&&done.length!==3||s.page==='roam'&&done.length===3)return false;
  if(['puzzle','roundEnd','talk'].includes(s.page)&&done.includes(s.focus))return false;
  if(s.page==='reward'&&!done.includes(s.focus))return false;
  if(s.page==='puzzle'||s.page==='roundEnd'){
    const kind=chapters[s.act].tasks[s.focus][3];
    if(kind==='backup'&&!s.moves.length)return s.page==='puzzle'&&s.round===null;
    const movesOK=kind==='backup'?s.moves.length===1&&index(s.moves[0],2):!s.moves.length;
    return movesOK&&trials.has(kind)&&trials.valid(kind,s.round,s.page==='roundEnd');
  }
  return true;
}
function save(){
  if(quick||!storageOK)return;
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{storageOK=false;toast('本机无法保存进度。本局可继续，关闭页面后进度会丢失。')}
}
function toast(text){
  clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,3000);
}
function load(){
  let raw;
  let legacy=0;
  try{
    raw=localStorage.getItem(key);
    for(let v=8;!raw&&v>=1;v--){
      raw=localStorage.getItem('xm-mem-friday:v'+v);
      if(raw)legacy=v;
    }
  }catch{storageOK=false;toast('存储不可用，本局进度只在当前页面保留。')}
  if(!raw)return;
  try{
    const data=JSON.parse(raw);
    if(legacy&&(data.page==='puzzle'||data.page==='roundEnd')){
      const kind=chapters[data.act].tasks[data.focus][3];
      if(legacy<4&&kind==='backup'&&data.page==='puzzle'){
        data.moves=legacy===1?[]:data.moves.slice(0,1);
        data.round=data.moves.length?trials.initial():null;
        if(data.moves.length)toast('已保留压轴节目选择。新一场水枪表演即将开始！');
      }else if(legacy===3&&kind==='team'){
        if(!trials.valid(kind,data.round,data.page==='roundEnd',20))throw Error('跳跃进度有误');
        if(data.round.picks.length>=trials.jumpCount){
          data.round.picks.length=trials.jumpCount;
          data.page='roundEnd';
        }
      }else if(legacy<7&&kind==='backup'&&data.page==='roundEnd'){
        data.round.legacyShow=true;
      }else if(legacy>=5&&kind==='call'&&data.page==='roundEnd'){
        const r=data.round,i=r.picks.length-1;
        const oldLimits=legacy===5?[10,5,3]:legacy===6?[10,10,5]:[10,15,10];
        if(!r.assisted&&r.picks[i]<11&&r.elapsed===oldLimits[i])r.elapsed=trials.callLimit(i);
      }else if(legacy===8&&kind==='cost'&&data.page==='roundEnd'){
        data.round.legacyCost=true;
      }else if(data.page==='puzzle'&&(kind==='cost'||legacy<8&&kind==='plan'||legacy<7&&['admit','degree','budget'].includes(kind)||
        kind==='broke'&&legacy<6||kind==='call'&&legacy<5||legacy<3&&trials.has(kind))){
        data.moves=[];data.round=trials.initial();
        toast(kind==='cost'?'24 点改为三轮，本关重新计时。其他进度已保留。':'这一关换了新玩法，从本关起点继续。已完成任务保留。');
      }
    }
    if(!validate(data))throw Error('存档格式有误');
    if(data.song!=null&&(data.act!==4||!studio.valid(data.song))){
      delete data.song;toast('本局乐谱无法读取，已保留进度并使用默认配乐。');
    }
    state=data;
    $('start').textContent=state.page==='result'?'查看我的票根':'继续冒险';
    $('menu').hidden=false;
  }catch{
    $('start').textContent='重新开局';
    toast('进度损坏或版本不兼容，请重新开局。');
  }
}
function openDialog(body){
  pauseActivity();
  dialog.innerHTML=body;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function menu(){
  if(quick){
    openDialog(`<p class="overline">小游戏直达</p><h2>休息一下？</h2>
      <p>切换或离开会结束本次试玩，冒险进度不变。${editor?.dirty()?'未保存的编曲会丢失，请先保存。':''}</p>
      <button class="gold" data-do="close">继续试玩</button>
      ${quick.fromStory?'<button class="secondary" data-do="resume">继续冒险</button>':''}
      <button class="secondary" data-do="pick">换个小游戏</button>
      <button class="btn" data-do="home">返回首页</button>`);
    return;
  }
  openDialog(`<p class="overline">厦大 MEM 奇遇记　/　游戏菜单</p><h2>歇一会，周五不会跑。</h2>
    <p>点地面走路，点感叹号下方的物件或人物走近互动。卡住就看提示或请白鹭帮忙，不会扣分。</p>
    <p class="fine">${storageOK?'进度和合影存在本机；24 点、甘特图、跑酷和排队可续玩，倒计时关重新开始。':'本机无法保存进度，请保持页面打开。'}小游戏单独计分。前四幕每幕 15 分，结尾五题各 8 分。仅供娱乐。</p>
    <button class="gold" data-do="close">返回</button>
    <button class="secondary" data-do="pick">直接玩小游戏</button>
    <button class="secondary" data-do="reset">重开一局</button>
    <button class="btn" data-do="about">了解厦大 MEM</button>`);
}
function about(){
  openDialog(`<p class="overline">同学创作 · 非官方介绍</p><h2>工程管理硕士 · MEM</h2>
    <p>MEM（Master of Engineering Management）把技术和管理放在一起，学习如何在有限的预算、人手和时间里把项目做成。</p>
    <p>就像小周办音乐节：签约前先算总成本，排期时看谁能同时开工，嘉宾没确认就备好替代节目。</p>
    <p class="fine">以下为厦门大学官方页面，需联网。报考前请核对当年招生章程和专业目录。</p>
    <a class="mem-link" href="https://sm.xmu.edu.cn/jxxm/MEM/xwzx.htm" target="_blank" rel="noopener">管理学院 MEM 栏目 <span aria-hidden="true">↗</span></a>
    <a class="mem-link" href="https://zs.xmu.edu.cn/sss.htm" target="_blank" rel="noopener">厦门大学硕士研究生招生网 <span aria-hidden="true">↗</span></a>
    <p class="fine">音乐节是虚构案例，不是官方课程。报考、录取及培养以学校规定为准，分数不代表录取概率。</p>
    <button class="gold" data-do="close">回到游戏</button>`);
  trackGameEvent('mem_intro');
}
$('menu').onclick=()=>{fx('tap');menu()};
function enterPlay(){
  soundtrack.start();
  host.scrollTop=0;
  cover=false;$('cover').hidden=true;$('play').hidden=false;$('menu').hidden=false;
  spawn();
}
function begin(fresh=false){
  const start=fresh||!state;
  if(start)state=newState(state);
  enterPlay();fx('arrive');refresh(start);
  if(start)trackGameEvent('game_start');
}
$('start').onclick=()=>begin();
const quickGames=chapters.flatMap(({tasks=[]},act)=>tasks.map(([,,,kind],focus)=>({act,focus,kind})));
quickGames.push({act:4,focus:0,kind:'studio'});
function pickGame(){
  if(quick&&!quick.fromStory)leaveQuick();
  const back=cover?'返回首页':quick?'返回试玩':'返回冒险';
  const note=film?'试玩后从下一幕开始，不再播放这段过场。':'选一个马上玩，不影响冒险进度。';
  const labels={
    broke:'查预算转盘',rush:'开车上班',call:'找海豚拨号',cost:'凑 24 点',plan:'甘特图',risk:'风险连连看',
    admit:'背包冲刺',team:'蓄力跳跃',degree:'毕业合影',budget:'救预算转盘',parallel:'白鹭冲刺',backup:'水枪收信',
    studio:'音乐编曲台'
  };
  openDialog(`<div class="quick-list">
    <h2>小游戏直达</h2><p class="fine">${note}</p>
    <div class="quick-grid">${quickGames.map(({kind},i)=>`<button data-do="quick" data-i="${i}" class="${kind==='studio'?'remix':''}">
      <b aria-hidden="true">${kind==='studio'?'♫':String(i+1).padStart(2,'0')}</b>${labels[kind]}</button>`).join('')}</div>
    <button class="secondary" data-do="close">${back}</button></div>`);
}
$('quick').onclick=pickGame;
function chooseQuick(i){
  const warning=editor?.dirty()?'切换后未保存的编曲会丢失。可以先返回编曲台保存。':!quick&&trial?.leaveWarning?.();
  if(!warning)return playQuick(i);
  openDialog(`<h2>要切换小游戏吗？</h2><p>${warning}</p>
    <button class="gold" data-do="close">${editor?'返回编曲台':'留在当前关卡'}</button>
    <button class="secondary" data-do="confirm-quick" data-i="${i}">确认切换</button>`);
}
function playQuick(i){
  dialog.close();
  const {act,focus,kind}=quickGames[i];
  host.classList.add('quick-play');
  if(!quick)quick={story:state,fromStory:!cover,hero,scroll:$('stage').scrollTop};
  state=newState();
  state.act=act;state.focus=focus;
  if(kind==='studio'){
    state.page='concert';state.lights=[0,1,2];
  }else{
    state.page='puzzle';state.round=trials.initial();
  }
  enterPlay();refresh();
  trackGameEvent('quick_play',kind);
}
function leaveQuick(resume=false){
  dialog.close();
  clearActivity();
  host.classList.remove('quick-play');
  const saved=quick;
  state=saved.story;quick=null;
  if(resume&&saved.fromStory){
    hero=saved.hero;
    drawPage();
    $('stage').scrollTop=saved.scroll;
    $('menu').focus({preventScroll:true});
    return;
  }
  soundtrack.stop();
  cover=true;$('cover').hidden=false;$('play').hidden=true;$('menu').hidden=!state;
  if(state)$('start').textContent=state.page==='result'?'查看我的票根':'继续冒险';
  $('stage').hidden=true;$('stage').replaceChildren();$('storyBox').replaceChildren();
  $('toast').hidden=true;
  $('quick').focus({preventScroll:true});
}
const keywords=new RegExp([
  '工程管理硕士|厦大 MEM|Master of Engineering Management|MEM|24 点|甘特图|关键路径|5 个人|先后关系|并行开工|并行|风险预案|预案',
  '报考条件|学历、工作经验|初试|复试|择优录取|学位授予条件|学位审核|成长专线|外环|同色同排|毕业照|20 站|40 秒|先搭台再彩排|依赖关系|成本、流程和沟通',
  '验收标准|总成本|负责人|变更|同时开工|前置条件|备用场地|替代节目|安全护栏|底线|触发条件|预算|相关费用|同一格',
  '工牌|三个小调整|小巴|资料气泡|20 秒|15 次|30 秒|按住蓄力|按住上升|松开下降|好纸条|气球|海豚|音乐节|下班|17:59|白天上班',
  '搭台|观众席|退群|五条消息|答错|放鸽子|任务|方案|算盘|努力|信任|白鹭帮忙|离职|盲点|先搭好|先看许可|先确认|提前准备',
  '推文|灯亮了一夜|关灯|加烟花|投影|舞台|音响|高级感|迟到|落地|8 分|做到什么算好|确认范围|租金、搬运、安装|免费|先保安全',
  '护栏|必要条件|何时切换|许愿|一切顺利|谁负责|三个请字|各做一件事|省出一顿晚饭|轨道|两组|早点准备'
].join('|'),'g');
function emphasis(text){
  let count=0;
  return text.replace(keywords,word=>++count<=3?`<strong class="keyword">${word}</strong>`:word);
}
function speaker(person,meta){
  return `<div class="speaker ${person==='小周'?'self':''}"><canvas width="32" height="32" data-person="${person}" aria-hidden="true"></canvas>${person}<small>${meta}</small></div>`;
}
function portraits(box){
  box.querySelectorAll('canvas[data-person]').forEach(node=>art.portrait(node.getContext('2d'),node.dataset.person));
}
function dialogue(person,text,meta,button){
  const box=$('storyBox');
  const tip=state.page==='reward'?egretTips[task()[3]]:null;
  box.innerHTML=`${speaker(person,meta)}<p class="line">${emphasis(text)}</p>
    ${tip?`<aside class="egret-tip">
      <div><canvas width="32" height="32" data-person="白鹭" aria-hidden="true"></canvas>白鹭小贴士<strong>${tip[0]}</strong></div>
      <p>${tip[1]}</p>
    </aside>`:''}
    ${button?`<button class="gold" data-do="next">${button}</button>`:'<p class="muted">点地面走路 · 直接点画面里的物件互动</p>'}`;
  portraits(box);
}
function spawn(){
  hero={x:state.act===4?99:88,y:158,left:false};
  path=[];destination=null;
}
function editSong(){
  if(editor||state.act!==4||!(state.page==='result'||state.page==='concert'&&state.lights.length===3))return;
  soundtrack.edit();
  const scroll=$('stage').scrollTop;
  $('stage').hidden=true;
  $('spots').replaceChildren();
  $('play').classList.add('mixing');
  $('scene').textContent='散场编曲台';
  let recent;
  try{
    const raw=localStorage.getItem(songKey);
    if(raw){
      recent=JSON.parse(raw);
      if(!studio.valid(recent))throw Error('上首乐谱格式有误');
    }
  }catch{
    recent=null;toast('无法载入上首作品，仍可继续编曲。');
  }
  editor=studio.mount($('storyBox'),state.song,recent,song=>{
    if(quick){
      if(!song)return pickGame();
      try{localStorage.setItem(songKey,JSON.stringify(song))}
      catch{toast('无法保存到本机，请下载 WAV 留存。');return}
      trackGameEvent('music_create');
      leaveQuick(quick.fromStory);
      toast('音乐已保存！第五幕编曲时可「载入上首」。');
      return;
    }
    if(song)state.song=song;
    refresh();
    $('stage').scrollTop=scroll;
    if(!song)return;
    try{
      localStorage.setItem(songKey,JSON.stringify(song));
      trackGameEvent('music_create');
      if(storageOK)toast('已保存！庆功群和票根都用你的配乐。');
    }catch{toast('无法保存到本机，作品仅在当前页面生效。请下载 WAV 留存。')}
  },quick);
}
function clearActivity(){
  if(film){
    soundtrack.pauseFilm();
    film=null;$('film').hidden=true;$('play').hidden=cover;
  }
  routeTime=null;
  if(editor){
    editor.dispose();editor=null;
    $('play').classList.remove('mixing');
  }
  painted=-1;trial=null;
}
function refresh(travel=false){
  clearActivity();save();
  drawPage(travel);
}
function drawPage(travel=false){
  const {act,page,done,focus,line}=state;
  if(page!=='reward'&&storageOK)$('toast').hidden=true;
  $('spots').replaceChildren();
  $('storyBox').replaceChildren();
  if(travel&&act>0)return startFilm(act);
  if(!quick||page!=='concert')soundtrack.setScene(act,page,state.song);
  const ch=chapter();
  $('act').textContent=quick?'小游戏直达　/　自由试玩':`ACT 0${act+1} / 05　${commute()?'海边站台':ch.place.replace(' · ','·')}`;
  $('scene').textContent=ch.title;
  $('progress').innerHTML=chapters.map((_,i)=>`<i class="${i<=act?'lit':''}"></i>`).join('');
  $('stage').hidden=!['puzzle','roundEnd','chat','result'].includes(page);
  if($('stage').hidden)$('stage').replaceChildren();
  $('stage').scrollTop=0;
  if(quick&&page==='concert')return editSong();
  if(travel){
    routeTime=0;
    const place='海边站台';
    $('scene').textContent=`前往${place}`;
    $('spots').innerHTML='<button class="skip-route" aria-label="跳过地图动画" data-do="skip"></button>';
    $('storyBox').innerHTML=`<div class="speaker">小周的环岛路线<small>第 ${act+1} 站 / 5</small></div>
      <p class="line">${ch.title}　·　${place}</p><button class="gold" data-do="skip">跳过路线　›</button>`;
    art.journey(world.getContext('2d'),act,0,reduced.matches?1:0);
    return;
  }
  if(page==='puzzle')return drawPuzzle();
  if(page==='roundEnd')return trials.report(task()[3],state.round,$('stage'),quick);
  if(page==='chat')return drawChat();
  if(page==='result')return drawResult();
  if(page==='concert'){
    $('scene').textContent='轮到你控场！';
    $('storyBox').innerHTML=`<div class="speaker">海边音乐节<small>${state.lights.length} / 3</small></div>
      <p class="line">${state.lights.length===3?(state.song?'你的节奏已上台，带着它去庆功群吧！':'全场点亮！要不要给自己的票根配一段音乐？'):'三张票，三组灯。点按节拍板，让舞台亮起来！'}</p>
      ${state.lights.length===3?`<div class="actions concert-actions">
        <button class="secondary" data-do="compose">♫ ${state.song?'再改一改':'做一段音乐'}</button>
        <button class="gold" data-do="next">去庆功群　›</button></div>`:
      `<div class="concert">${['咚 · 鼓点','嗒 · 拍手','耶 · 欢呼'].map((v,i)=>
        `<button data-do="beat" data-i="${i}" class="${state.lights.includes(i)?'played':''}">${v}</button>`).join('')}</div>`}`;
    return;
  }
  if(page==='roam'){
    const office=ch.theme==='office';
    if(!commute())$('spots').innerHTML=`<button class="npc" data-do="npc" aria-label="${office?'找老板聊聊':'找白鹭聊聊'}" style="left:49%;top:${office?21:30}%"></button>`;
    if(!office)$('spots').insertAdjacentHTML('beforeend','<button class="npc" data-do="guide" aria-label="走近厦大 MEM 学长" style="left:87%;top:77%"></button>');
    ch.tasks.forEach(([name],i)=>{
      if(commute()&&i!==1)return;
      const [x,y]=commute()?[141,109]:art.spots[i],got=done[act].includes(i),locked=act===2&&i>done[act].length;
      const label=act===0&&i===1?(got?'已到站':'上小巴'):name;
      const pos=`left:${x/216*100}%`;
      $('spots').insertAdjacentHTML('beforeend',`<button class="object ${commute()?'bus':''}" style="${pos};top:${(y-17)/2}%" data-do="object" data-i="${i}" aria-label="${label}"></button>
        <span aria-hidden="true" class="spot ${got?'ok':locked?'locked':''}" style="${pos};top:${(y-53)/2}%"><span>${got?'✓ ':locked?'· ':'! '}${label}</span></span>`);
    });
    const message=commute()?'点海边公路上的橙色小巴，走近就能上车。':done[act].length?`已获得：${done[act].map(i=>ch.tasks[i][4]).join('、')}。` :
      ['点地面移动，点物件互动。','先学哪个？第一件工具会影响你的结局称号。','从报考开始，按顺序收集成长车票。','欠条还在老地方。你先救哪一张？'][act];
    $('storyBox').innerHTML=`<div class="speaker">${ch.tag}<small>${done[act].length} / 3</small></div>
      <p class="line">${message}</p><p class="muted">点地面走路 · 直接点画面里的物件互动</p>`;
    return;
  }
  let person,text,button='继续　›';
  if(page==='intro'||page==='exit'){
    [person,text]=ch[page][line];
    if(line===ch[page].length-1)button=page==='exit'?'翻到下一幕　›':act===4?'打开庆功群　›':'出发　›';
  }else if(page==='talk'){
    [,person,text]=task();button='动手试试　›';
  }else{
    person='小周';text=task()[5];
    if(act===3&&focus===2)text=(state.encore?'海豚服已熨好。':'原创海豚动画就绪。')+text;
    button=`收下「${task()[4]}」　›`;
  }
  dialogue(person,text,page==='reward'?'任务完成！':page==='talk'?'任务现场':`${line+1} / ${ch[page].length}`,button);
  if(page==='reward'&&act===2&&focus===2){
    if(state.photo)$('spots').append(art.graduation(state.photo));
    else $('spots').innerHTML='<div class="graduate" aria-hidden="true"><span>🚃</span> 📷</div>';
  }
}
function startFilm(act){
  const {title,place,shots}=interludes[act];
  film={shots,index:-1,start:0,blurred:false,photo:act===3&&state.photo?art.graduation(state.photo):null};
  routeTime=0;
  $('play').hidden=true;$('film').hidden=false;host.scrollTop=0;
  $('film-number').textContent=`幕间　0${act} / 04`;
  $('film-title').textContent=title;
  $('film-steps').innerHTML='<i></i>'.repeat(shots.length);
  $('film-place').textContent=`下一站 · ${place}`;
  $('mini-route').setAttribute('aria-label',`第 ${act+1} 站，${place}`);
  drawFilm();
}
function drawFilm(){
  const {shots}=film;
  let i=film.index;
  if(i<0)i=0;
  else if(routeTime-film.start>=shots[i][1]){
    film.start+=shots[i][1];
    if(++i===shots.length)return arrive();
  }
  const [id,duration,text,cues,still]=shots[i],elapsed=routeTime-film.start;
  const changed=film.index!==i||film.reduced!==reduced.matches;
  if(film.index!==i){
    film.index=i;film.cue=0;
    $('subtitle').textContent=text;
    $('film-steps').children[i].classList.add('lit');
    $('film-place').hidden=i===shots.length-1;
    $('mini-route').hidden=i!==shots.length-1;
  }
  const cue=cues[film.cue];
  const due=cue&&elapsed>=cue[0];
  if(due)film.cue++;
  soundtrack.filmFrame(state.act,routeTime,due?cue[1]:null);
  if(!changed&&(reduced.matches||routeTime-film.painted<1/30))return;
  film.painted=routeTime;film.reduced=reduced.matches;
  const progress=reduced.matches?still:elapsed/duration;
  art.film($('film-frame').getContext('2d'),id,progress,film.photo,film.reduced);
  if(!$('mini-route').hidden){
    art.miniRoute($('mini-route').getContext('2d'),state.act,reduced.matches?1:Math.min(1,progress*1.15));
  }
}
function arrive(){
  if(routeTime===null)return;
  routeTime=null;lastClick=performance.now();fx('arrive');refresh();
  art.map(world.getContext('2d'),reduced.matches?0:last/1000,state.act,state.done[state.act]||[],hero,null,state.lights,state.encore,commute());
}
function nextTask(){return [0,1,2].find(i=>!state.done[state.act].includes(i))}
function next(){
  const ch=chapter();
  if(state.page==='intro'||state.page==='exit'){
    if(++state.line===ch[state.page].length){
      state.line=0;
      if(state.page==='exit'){
        state.act++;state.page=state.act===4?'concert':'intro';spawn();refresh(true);
        trackGameEvent(`act_${state.act}_complete`);
        return;
      }else state.page=state.act===4?'chat':'roam';
    }
  }else if(state.page==='concert'){
    state.page='intro';
  }else if(state.page==='talk'){
    state.page='puzzle';
    const kind=task()[3];
    state.round=trials.has(kind)&&kind!=='backup'?trials.initial():null;
  }else if(state.page==='reward'){
    state.page=nextTask()===undefined?'exit':'roam';state.line=0;
  }else return;
  refresh();
}

// Walk on a small grid; a nearby free cell is used when the player taps a desk.
const cell=(x,y)=>Math.round(x/4)+54*Math.round(y/4);
const point=n=>({x:n%54*4,y:Math.floor(n/54)*4});
function pass(n){
  const {x,y}=point(n);
  if(commute())return x>=12&&x<=204&&y>=126&&y<=192;
  if(state.act===1&&((x-49)/34)**2+((y-151)/21)**2<1)return false;
  if(state.act===2&&y>174)return false;
  return x>=12&&x<=204&&y>=60&&y<=192&&!art.spots.some(([a,b])=>Math.abs(x-a)<30&&y>b-29&&y<b+5);
}
function walk(x,y,id=null){
  if(state.page!=='roam')return;
  const start=cell(hero.x,hero.y),prev=new Map([[start,null]]),queue=[start];
  let best=start,min=Infinity;
  for(let i=0;i<queue.length;i++){
    const n=queue[i],p=point(n),dist=(p.x-x)**2+(p.y-y)**2;
    if(dist<min){min=dist;best=n}
    if(!dist)break;
    for(const v of [n+1,n-1,n+54,n-54]){
      if(!prev.has(v)&&pass(v)){prev.set(v,n);queue.push(v)}
    }
  }
  path=[];
  for(let n=best;n!==null;n=prev.get(n))path.push(point(n));
  path.reverse();destination=id;
}
function go(id){
  if(state.done[state.act].includes(id))return toast('已收下「'+chapter().tasks[id][4]+'」');
  if(state.act===2&&id!==nextTask())return toast('先去'+chapter().tasks[nextTask()][0]+'站盖章。');
  const [x,y]=commute()?[141,120]:art.spots[id];walk(x,y+12,id);
}
world.onclick=e=>{
  if(state?.page!=='roam')return;
  const rect=world.getBoundingClientRect(),x=(e.clientX-rect.left)*216/rect.width,y=(e.clientY-rect.top)*200/rect.height;
  fx('walk');walk(x,y);
};
function advance(distance){
  while(path.length&&distance>0){
    const p=path[0],dx=p.x-hero.x,dy=p.y-hero.y,d=Math.hypot(dx,dy);
    if(dx)hero.left=dx<0;
    if(distance>=d){hero.x=p.x;hero.y=p.y;path.shift();distance-=d}
    else{hero.x+=dx/d*distance;hero.y+=dy/d*distance;break}
  }
  if(!path.length&&destination!==null){
    if(destination==='npc'||destination==='guide'){
      const guide=destination==='guide';
      destination=null;
      const lines=[
        '你问我给不给资源？我给你充分的信任！',
        '你先拿算盘还是先拿伞，我可都记在小本本里了。',
        '请凭自己的努力上车，本车不代考。',
        '我又有一个小建议……算了，你先说方案。'
      ];
      const next=nextTask();
      dialogue(guide?'厦大 MEM 学长':chapter().theme==='office'?'老板':'白鹭',
        guide?`去「${chapter().tasks[next][0]}」看看吧。别担心，卡住可以请白鹭帮忙。`:lines[state.act],
        `${state.done[state.act].length} / 3`);
      fx('talk');return;
    }
    state.focus=destination;destination=null;state.page='talk';fx('arrive');refresh();
  }
}
function pauseActivity(){
  trial?.pause?.();editor?.pause();
  if(film)soundtrack.pauseFilm();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseActivity()});
window.addEventListener('blur',()=>{if(film)film.blurred=true;pauseActivity()});
window.addEventListener('focus',()=>{if(film)film.blurred=false});
function frame(ms){
  requestAnimationFrame(frame);
  const delta=Math.min((ms-last)/1000,.08);last=ms;
  if(document.hidden||dialog.open||film?.blurred)return;
  if(routeTime!==null){
    routeTime+=delta;
    if(film)return drawFilm();
    if(routeTime>=(reduced.matches ? .8 : 2.15)){arrive();return}
    if(!reduced.matches)art.journey(world.getContext('2d'),state.act,routeTime,Math.min(1,routeTime/1.85));
    return;
  }
  if(trial){trial.frame?.(ms);return}
  editor?.frame();
  const moving=path.length>0;
  if(moving&&!reduced.matches&&Math.floor(ms/190)!==Math.floor((ms-delta*1000)/190))fx('foot');
  if(moving)advance(reduced.matches?Infinity:delta*164);
  if(!moving&&painted!==-1&&(reduced.matches||ms-painted<65||!$('stage').hidden))return;
  painted=ms;
  const t=reduced.matches?0:ms/1000;
  if(cover)art.cover($('coast').getContext('2d'),t);
  else art.map(world.getContext('2d'),t,state.act,state.done[state.act]||[],hero,path[path.length-1],state.lights,state.encore,commute());
}

function drawPuzzle(){
  const kind=task()[3];
  if(state.round){
    trial=trials.mount(kind,state.round,$('stage'),save,finishRound,reduced.matches);
    return;
  }
  const options=['大屏播放原创海豚动画','同事自愿穿海豚服跳舞'];
  $('stage').innerHTML=`<article class="card puzzle ${kind}">
    <div class="overline">${chapter().place}　/　${task()[0]}</div>
    <h2>海豚不属于人力资源</h2><p>选一个不打扰海豚的压轴节目，再到大屏上玩水枪收信。</p>
    <div class="board"><strong>舞台联排 · 先定节目</strong></div>
    <p role="status" class="tip" hidden>两个方案都行。</p>
    <div class="choices">${options.map((text,i)=>
      `<button class="choice" data-do="move" data-i="${i}"><b>选它</b>${text}</button>`).join('')}</div>
    <div class="util"><button data-do="hint">看提示</button><button data-do="assist">白鹭帮我过</button></div>
    <div class="tools-info">提示和帮过都不扣分。</div>
  </article>`;
}
function finishRound(assisted=false){
  if(state.page!=='puzzle'||!state.round)return;
  state.round.assisted=assisted;
  state.page='roundEnd';
  const kind=task()[3];
  lastClick=performance.now();
  fx(trials.passed(kind,state.round)?'reward':'fall');
  refresh();
}
function award(){
  const {act,focus,done,moves}=state;
  if(task()[3]==='degree')state.photo=state.round.picks.slice();
  if((act===1||act===3)&&!done[act].length)state.styles.push(focus);
  if(act===3){
    if(focus===0&&!state.round.assisted)state.styles.push(0);
    if(focus===1&&!state.round.assisted)state.styles.push(1);
    if(focus===2){state.encore=moves[0];state.styles.push(moves[0]===0?1:2)}
  }
  done[act].push(focus);
  state.moves=[];state.round=null;state.page='reward';
  if(task()[3]==='rush')spawn();
}
function chooseShow(i){
  state.moves.push(i);
  state.round=trials.initial();
}
function help(){
  if(task()[3]==='backup'&&!state.round)chooseShow(0);
  trial?.assist?.();finishRound(true);
}

function drawChat(){
  const q=state.questions[state.question],answered=state.answers.length>state.question;
  const [category,message,good,bad,why]=topics[q.category][q.index];
  const responses=q.flip?[bad,good]:[good,bad];
  const right=state.answers[state.question];
  $('stage').innerHTML=`<article class="card chat">
    <div class="overline">散场庆功群　/　${state.question+1} · 5</div>
    <h2>还剩 ${5-state.answers.length} 条未读</h2>
    ${speaker('实习生','刚刚')}<p class="question">${emphasis(message)}</p>
    ${answered?`${speaker('小周','已回复')}<p class="answer">${emphasis(right?good:bad)}</p>${speaker('白鹭',category+'小贴士')}
      <p class="question">${emphasis((right?'稳！+8 分。':'笑点收到！换个思路：')+why)}</p>
      ${!right?`<p class="muted">下次试试：${emphasis(good)}。</p>`:''}
      <button class="gold" data-do="more">${state.question===4?'撕开我的演出票':'下一条消息　›'}</button>`:
      `<h3>选一句回复，不用怕答错</h3><div class="choices">${responses.map((v,i)=>`<button class="choice" data-do="answer" data-i="${i}">${v}</button>`).join('')}</div>`}
    <p class="fine">四幕已攒 60 分 · 每条答对再加 8 分 · 当前 ${score()} 分</p>
  </article>`;
  portraits($('stage'));
}
function outcome(){
  const counts=[0,0,0];
  for(const id of state.styles)counts[id]++;
  const winner=state.styles.slice().reverse().find(i=>counts[i]===Math.max(...counts))??0;
  const [title,quote,egg]=endings[winner];
  return {score:score(),title,quote,egg,winner,encore:state.encore,photo:state.photo,
    message:score()>60?'你挺有学 MEM 的天赋！要不要把“我不行”改成“我也可以试试”？':'你已把不可能变成了开场！再玩一局，试试另一种打法。'};
}
function drawResult(){
  const end=outcome();
  $('stage').innerHTML=`<article class="card ticket">
    <div class="overline">厦大 MEM 奇遇记 · 海边音乐节票根</div>
    <div class="score">${end.score}<small> / 100 分</small></div>
    <h2>${end.title}</h2><blockquote>“${end.quote}”</blockquote>
    ${end.photo?'<div class="print"></div>':''}
    <p>${end.message}</p>
    <button class="btn mem-info" data-do="about" aria-haspopup="dialog">了解厦门大学MEM<span aria-hidden="true">›</span></button>
    <p class="callout">散场彩蛋 · ${end.egg}</p>
    <button class="remix-link" data-do="compose"><strong aria-hidden="true">♫</strong>
      ${state.song?`我的节奏 · ${state.song.bpm} BPM`:'给票根配乐'}<small>${state.song?'编辑 / 下载':'打开编曲台'}　›</small></button>
    <button class="gold" data-do="poster">生成我的像素海报</button>
    <div class="actions"><button class="secondary" data-do="share">邀请好友</button><button class="secondary" data-do="reset">换个打法</button></div>
    <p class="fine">同学原创 · 非官方趣味游戏<br>分数不代表报考资格、考试成绩或录取概率。</p>
  </article>`;
  if(end.photo)$('stage').querySelector('.print').append(art.graduation(end.photo));
}
let lastClick=-Infinity;
host.addEventListener('click',e=>{
  if(e.target.closest('a.mem-link'))trackGameEvent('mem_official');
  const el=e.target.closest('[data-do]');
  if(!el||el.disabled||!el.isConnected)return;
  const action=el.dataset.do,i=Number(el.dataset.i);
  if(action==='skip'){arrive();return}
  if(action==='quick'){chooseQuick(i);return}
  if(action==='confirm-quick'){playQuick(i);return}
  if(action==='pick'){pickGame();return}
  if(action==='resume'){leaveQuick(true);return}
  if(action==='home'){leaveQuick();return}
  if(e.detail&&performance.now()-lastClick<230)return;
  lastClick=performance.now();
  if(action==='next')fx(state.page==='reward'?(task()[3]==='degree'?'camera':'reward'):'next');
  else if(!['beat','move','answer','assist','again','compose'].includes(action))fx(({object:'walk',npc:'walk',guide:'walk',close:'close',hint:'hint'})[action]||'tap');
  switch(action){
    case 'close':dialog.close();break;
    case 'object':go(i);break;
    case 'npc':walk(104,76,'npc');break;
    case 'guide':walk(196,168,'guide');break;
    case 'next':next();break;
    case 'compose':editSong();break;
    case 'beat':
      if(!state.lights.includes(i))state.lights.push(i);
      fx(['drum','clap','cheer'][i]);refresh();
      $('spots').innerHTML=`<span class="hit">${['咚！','嗒！','耶！'][i]}</span>`;
      break;
    case 'hint':
      if(trial){openDialog(`<h2>白鹭小抄</h2><p>${trial.hint}</p><button class="gold" data-do="close">知道了</button>`);break}
      $('stage').querySelector('.puzzle .tip').hidden=false;break;
    case 'assist':help();break;
    case 'retry':
      if(state.page!=='roundEnd')break;
      state.round=trials.initial();state.page='puzzle';refresh();break;
    case 'rescue':
      if(state.page!=='roundEnd'||trials.passed(task()[3],state.round))break;
      state.round.assisted=true;fx('reward');refresh();break;
    case 'claim':
      if(state.page!=='roundEnd'||!trials.passed(task()[3],state.round))break;
      award();refresh();break;
    case 'move':chooseShow(i);fx('tap');refresh();break;
    case 'answer':
      if(state.answers.length===state.question){
        state.answers.push(i===state.questions[state.question].flip);
        fx(state.answers[state.question]?'correct':'joke');
        refresh();
      }
      break;
    case 'more':
      if(state.question===4){
        state.page='result';
        trackGameEvent('game_finish');
      }else state.question++;
      refresh();break;
    case 'poster':poster.show(outcome(),openDialog,trackGameEvent);break;
    case 'share':poster.share(outcome(),openDialog,trackGameEvent);break;
    case 'about':about();break;
    case 'reset':
      openDialog(`<h2>换个打法？</h2><p>将覆盖本机这局进度，换一组群聊问题。想留念可以先保存海报。</p>
        <button class="gold" data-do="again">再过一次周五</button><button class="secondary" data-do="close">先不重开</button>`);break;
    case 'again':dialog.close();begin(true);break;
  }
});
load();soundtrack.init();requestAnimationFrame(frame);
