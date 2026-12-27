'use strict';
const arcade=(()=>{
  const fx=soundtrack.play;
  const hurdles=[
    ['学历核对','对照章程查学历'],
    ['工作年限','算年限，加班不翻倍！'],
    ['专业目录','选方向，别只看海景'],
    ['网上报名','报考点别选成出差地'],
    ['报名确认','证件照，关掉美颜！'],
    ['复习时间','下班复习，沙发让让'],
    ['管理类综合','写周报不算练作文'],
    ['英语复习','通勤练听力，别坐过站'],
    ['初试赶考','带齐证件，认准考场'],
    ['复试准备','讲清你做过的项目'],
    ['等待录取','收到通知，剧情上岸！'],
    ['缴费安排','学费也要进预算'],
    ['入学材料','按清单交，别漏签！'],
    ['新生报到','群友终于变同桌'],
    ['往返交通','换乘别卡最后一班'],
    ['工学冲突','课表撞会，提前调班'],
    ['家庭安排','上课日同步给家人'],
    ['精力告急','睡觉也要排进计划'],
    ['团队作业','别都说配合，先分工！'],
    ['课程与论文','修课、论文、答辩，冲！']
  ];
  function runner({area,r,status,save,finish,still}){
    area.innerHTML=`<canvas width="640" height="520" aria-hidden="true"></canvas>
      <button class="hold" aria-label="上划跳跃、下划滑铲，或使用上下方向键"></button>
      <div class="run-note" role="status" hidden></div><button class="begin-trial"><span>背包出发　▶</span></button>`;
    const c=area.querySelector('canvas').getContext('2d'),surface=area.querySelector('.hold');
    const begin=area.querySelector('.begin-trial'),note=area.querySelector('.run-note');
    area.insertAdjacentHTML('afterend','<div class="run-actions"><button>↑ 跳跃</button><button>↓ 滑铲</button></div>');
    const actions=area.nextElementSibling;
    c.scale(2,2);c.textBaseline='middle';c.textAlign='center';
    const floor=204,px=62,actionLength=.9;
    let running=false,last=0,time=0,gesture,move='',age=0,retry=0;
    const index=()=>r.picks.length;
    const speed=i=>136+i*1.5;
    // Even at top speed, leave a full action and a recovery margin between centers.
    const minGap=Math.ceil(speed(hurdles.length-1)*(actionLength+.3));
    const course=[];
    const startX=315;
    let at=startX;
    for(let i=0;i<hurdles.length;i++){
      const easy=i<3;
      if(i)at+=easy?290:minGap+random(120);
      let high=easy?i===1:random(2)===1;
      if(i>=2&&course[i-2].high===course[i-1].high)high=!course[i-1].high;
      const clearance=easy?35:32+random(7);
      const height=easy?27:24+random(20);
      course[i]={at,high,top:floor-(high?96:height),bottom:high?floor-clearance:floor};
    }
    let firstVisible=index(),scroll=0;
    function lineUp(){
      firstVisible=index();scroll=course[firstVisible].at-startX;
    }
    if(index()<course.length)lineUp();
    const lift=()=>move==='jump'?76*4*age*(actionLength-age)/(actionLength*actionLength):0;
    function progress(text){status(`过障 ${index()}/${hurdles.length}`,`重试 ${r.errors}`,text)}
    function prompt(){
      const obstacle=course[index()];
      progress(!obstacle?'20 站全过，冲线啦！':obstacle.high?'前方限高！靠近时下划滑铲。':'前方路障！靠近时上划跳跃。');
    }
    function act(up){
      if(!running||retry||move)return;
      move=up?'jump':'slide';age=0;fx(up?'jump':'lane');
    }
    surface.onpointerdown=e=>{
      if(!running||retry||!e.isPrimary||e.button!==0)return;
      surface.setPointerCapture(e.pointerId);gesture={id:e.pointerId,y:e.clientY};
    };
    surface.onpointermove=surface.onpointerup=e=>{
      if(gesture?.id!==e.pointerId)return;
      const dy=e.clientY-gesture.y;
      if(Math.abs(dy)>=16){gesture=null;act(dy<0)}
      if(e.type==='pointerup')gesture=null;
    };
    surface.onpointercancel=surface.onlostpointercapture=()=>{gesture=null};
    actions.firstChild.onclick=()=>act(true);
    actions.lastChild.onclick=()=>act(false);
    area.parentNode.onkeydown=e=>{
      if(!running||!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();if(!e.repeat)act(e.key==='ArrowUp');
    };
    function controls(enabled){
      running=enabled;begin.hidden=enabled;surface.disabled=!enabled;
      for(const btn of actions.children)btn.disabled=!enabled;
    }
    begin.onclick=()=>{
      controls(true);last=performance.now();surface.focus({preventScroll:true});fx('arrive');
    };
    const noteLength=1.1;
    let noteLeft=0;
    function feedback(message){
      noteLeft=noteLength;
      note.textContent=message;note.hidden=false;
    }
    function step(dt){
      const obstacle=course[index()];
      if(noteLeft){
        noteLeft=Math.max(0,noteLeft-dt);
        if(!noteLeft)note.hidden=true;
      }
      if(retry){
        retry=Math.max(0,retry-dt);
        if(!retry){
          lineUp();move='';prompt();
        }
        return;
      }
      time+=dt;scroll+=dt*speed(index());
      if(move&&(age+=dt)>=actionLength)move='';
      if(!obstacle){
        if(!noteLeft){controls(false);finish()}
        return;
      }
      const x=obstacle.at-scroll;
      const feet=floor-lift(),head=feet-(move==='slide'?25:43);
      if(Math.abs(x-px)<25&&head<obstacle.bottom&&feet>obstacle.top){
        r.errors++;fx('bump');save();
        gesture=null;retry=noteLength;
        feedback(obstacle.high?'再来！下划过限高':'再来！上划跳路障');
        progress('本次重试，已过站点保留。');
      }else if(x<px-26){
        r.picks.push(index());fx('link');
        save();feedback(hurdles[index()-1][1]);prompt();
      }
    }
    function paint(){
      art.waterfront(c,false,still?0:time);
      const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
      const text=(s,x,y,size,color)=>{c.font=`900 ${size}px sans-serif`;c.fillStyle=color;c.fillText(s,x,y)};
      rect(0,floor,320,56,'#213b52');rect(0,floor,320,5,'#ffcb64');
      for(let i=0;i<10;i++)rect(i*40-(still?0:scroll%40),224,21,4,'#6699a2');
      rect(0,0,320,34,'#14334a');
      const end=index()===hurdles.length;
      text(end?'终点　成长专线':`下一站　${hurdles[index()][0]}`,160,17,16,'#fff3c8');
      for(let i=firstVisible;i<course.length;i++){
        const {at,high,top:y,bottom}=course[i],x=at-scroll,h=bottom-y;
        if(x<-14)continue;
        if(x>334)break;
        if(high)rect(x-2,34,4,y-34,'#203d58');
        rect(x-14,y,28,h,'#182940');rect(x-11,y+3,22,h-6,high?'#84efe1':'#ffb54f');
        text(high?'↓':'↑',x,y+h/2,21,'#162843');
        if(high)for(let j=0;j<4;j++)rect(x-12+j*7,y+h-7,4,5,'#ef7259');
      }
      const finishX=end&&!still?(320-px)*(1-noteLeft/noteLength):0;
      art.runner(c,px+finishX,floor-lift(),still?0:time,move==='slide');
      text('厦大 MEM　·　成长专线',160,246,13,'#c6f8ef');
      if(noteLeft){
        const progress=1-noteLeft/noteLength;
        note.style.transform=`translate(-50%,${still?0:-progress*85}%)`;
        note.style.opacity=still?1:Math.min(1,4*noteLeft/noteLength);
      }
    }
    if(index()===hurdles.length){
      feedback(hurdles.at(-1)[1]);
      begin.firstChild.textContent='继续到终点　▶';
    }
    prompt();controls(false);paint();
    return {frame(ms){
      if(!running||ms<=last)return;
      let dt=Math.min(.15,(ms-last)/1000);last=ms;
      while(dt>0&&running){const part=Math.min(dt,1/90);step(part);dt-=part}
      if(running)paint();
    },pause(){
      if(!running)return;
      gesture=null;controls(false);begin.firstChild.textContent='继续跑　▶';
    }};
  }

  const group=id=>Math.floor(id/10),empty=30;
  const marks=['●','▲','◆'],colors=['薄荷绿','杏黄','浅紫'];
  function validSeats(seats,full){
    if(!Array.isArray(seats)||seats.length!==empty)return false;
    const used=seats.filter(id=>id!==empty);
    return (!full||used.length===empty)&&used.length===new Set(used).size&&
      seats.every((id,i)=>Number.isInteger(id)&&(id===empty||group(id)===group(i)));
  }
  function arrange({area,r,status,finish,save,still}){
    const seats=r.picks;
    if(!seats.length)seats.push(...Array(empty).fill(empty));
    area.innerHTML=`<div class="classyard" aria-label="等待合影的同学"></div>
      <div class="photo-sign">厦大 MEM　·　毕业合影区</div><div class="seat-grid"></div>
      <button class="snap" disabled>拍照</button><button class="begin-trial" hidden><span>继续排队　▶</span></button>`;
    const yard=area.querySelector('.classyard'),grid=area.querySelector('.seat-grid');
    const snap=area.querySelector('.snap'),resume=area.querySelector('.begin-trial');
    const count=()=>seats.filter(i=>i!==empty).length;
    let selected=null,drag=null,started=null,nextWalk=0;
    const homes=Array.from({length:32},(_,i)=>i);
    for(let i=homes.length-1;i>0;i--){
      const j=random(i+1);[homes[i],homes[j]]=[homes[j],homes[i]];
    }
    function put(btn,pos){
      btn.style.left=(pos%8)*12.5+'%';btn.style.top=Math.floor(pos/8)*25+'%';
      if(!still)btn.style.translate=`${random(5)-2}px ${random(5)-2}px`;
    }
    function person(btn,id){
      btn.dataset.kid=id;
      btn.dataset.group=group(id);
      btn.setAttribute('aria-label',`${colors[group(id)]}同学 ${id%10+1}`);
      btn.replaceChildren(art.student(id));
    }
    const kids=seats.map((_,id)=>{
      const btn=document.createElement('button');
      person(btn,id);put(btn,homes[id]);yard.append(btn);return btn;
    });
    const slots=seats.map((_,i)=>{
      const btn=document.createElement('button');
      btn.dataset.seat=i;btn.dataset.group=group(i);grid.append(btn);return btn;
    });
    function clock(){
      if(started===null)return;
      const now=performance.now();r.elapsed+=(now-started)/1000;started=now;
    }
    function show(text){
      status(`到齐 ${count()}/30`,`${r.elapsed.toFixed(1)} 秒`,text);
    }
    function render(){
      kids.forEach((btn,id)=>btn.hidden=seats.includes(id));
      slots.forEach((btn,i)=>{
        if(+btn.dataset.kid===seats[i])return;
        if(seats[i]!==empty)person(btn,seats[i]);
        else{
          delete btn.dataset.kid;btn.textContent=marks[group(i)];
          btn.setAttribute('aria-label',`${colors[group(i)]}第 ${i%10+1} 位`);
        }
      });
      snap.disabled=count()!==empty;
      snap.textContent=snap.disabled?`还差 ${empty-count()} 人就能拍照`:'全员到齐　·　按下快门';
      if(!snap.disabled){
        yard.querySelector('.class-photo')?.remove();
        yard.append(art.graduation(seats));
      }
    }
    function clear(){
      if(drag?.ghost)drag.ghost.remove();
      drag=null;selected=null;
      area.querySelectorAll('.picked,.over').forEach(b=>b.classList.remove('picked','over'));
    }
    function select(btn){
      if(started===null&&count()<empty){started=performance.now();r.timing=true;save()}
      selected=+btn.dataset.kid;btn.classList.add('picked');fx('tap');
      show(`请放到 ${marks[group(selected)]} ${colors[group(selected)]}这一排。`);
    }
    function place(btn){
      const id=selected,seat=+btn.dataset.seat,from=seats.indexOf(id);
      clear();
      if(group(id)!==group(seat)){
        fx('miss');show('走错排啦！请对照底色和图案。');return;
      }
      clock();
      if(from!==-1)seats[from]=seats[seat];
      seats[seat]=id;
      if(count()===empty){started=null;r.timing=false}
      render();save();fx('fit');
      show(snap.disabled?'拖到同排同学身上可换位。':'已停表！可换位或直接拍照。');
    }
    function click(btn){
      if(selected!==null&&btn.hasAttribute('data-seat')){place(btn);return}
      clear();if(btn.hasAttribute('data-kid'))select(btn);
    }
    const target=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-seat]');
    area.onpointerdown=e=>{
      const btn=e.target.closest('[data-kid],[data-seat]');
      if(!btn||!e.isPrimary||e.button!==0||drag||!resume.hidden)return;
      area.setPointerCapture(e.pointerId);
      drag={btn,id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    area.onpointermove=e=>{
      if(drag?.id!==e.pointerId||!drag.btn.hasAttribute('data-kid'))return;
      if(!drag.ghost){
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
        area.querySelector('.picked')?.classList.remove('picked');
        select(drag.btn);
        const ghost=document.createElement('div');ghost.className='photo-ghost';
        person(ghost,selected);area.append(ghost);drag.ghost=ghost;
      }
      const b=area.getBoundingClientRect();
      drag.ghost.style.left=e.clientX-b.left+'px';drag.ghost.style.top=e.clientY-b.top+'px';
      const over=target(e);slots.forEach(btn=>btn.classList.toggle('over',btn===over));
    };
    area.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      if(!drag.ghost){const btn=drag.btn;drag=null;click(btn);return}
      const end=target(e);
      if(end)place(end);else{clear();show('松手时对准下方同色空位。')}
    };
    area.onpointercancel=area.onlostpointercapture=e=>{if(drag?.id===e.pointerId)clear()};
    area.onclick=e=>{
      const btn=e.target.closest('[data-kid],[data-seat]');
      if(btn&&!e.detail&&resume.hidden)click(btn);
    };
    snap.onclick=()=>{if(!snap.disabled){fx('camera');finish()}};
    resume.onclick=()=>{
      resume.hidden=true;yard.inert=grid.inert=snap.inert=false;
      if(r.timing)started=performance.now();
    };
    function pause(){
      if(!resume.hidden)return;
      clear();
      if(started!==null){clock();started=null;save()}
      resume.hidden=false;yard.inert=grid.inert=snap.inert=true;
    }
    render();show(snap.disabled?'拖到同色排，或点人再点座位。':'全员到齐，点拍照留念！');
    if(r.timing)pause();
    return {pause,assist(){
      clear();clock();
      const missing=kids.map((_,i)=>i).filter(i=>!seats.includes(i));
      for(let i=0;i<empty;i++)if(seats[i]===empty)seats[i]=missing.shift();
      r.timing=false;
    },frame(ms){
      if(!resume.hidden)return;
      if(started!==null){
        const before=Math.floor(r.elapsed*10);clock();
        if(before!==Math.floor(r.elapsed*10))show();
        if(Math.floor(before/10)!==Math.floor(r.elapsed))save();
      }
      if(still||ms<nextWalk||drag||selected!==null||!snap.disabled)return;
      nextWalk=ms+680;
      const steps=[];
      homes.forEach((p,gap)=>{
        if(kids[gap]&&!kids[gap].hidden)return;
        kids.forEach((kid,id)=>{
          const v=homes[id];
          if(!kid.hidden&&Math.abs(v%8-p%8)+Math.abs((v>>3)-(p>>3))===1)steps.push([id,gap]);
        });
      });
      // Only stroll into adjacent vacant spaces, so classmates remain individually tappable.
      const moved=new Set();
      while(steps.length&&moved.size<6){
        const [id,gap]=steps.splice(random(steps.length),1)[0];
        if(moved.has(id)||moved.has(gap))continue;
        moved.add(id);moved.add(gap);
        [homes[id],homes[gap]]=[homes[gap],homes[id]];
        put(kids[id],homes[id]);
      }
    }};
  }
  return {runner,arrange,validSeats,stops:hurdles.length};
})();
