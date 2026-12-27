'use strict';

const twentyFour=(()=>{
  const originalLevels=[
    ['2778','2589','1788','1599','5667','2688','3678','4479'],
    ['2249','2399','3369','1448','1288','1239','1278','1244'],
    ['1157','1247','1348','2238','1336','1268','2335','2455'],
    ['5679','2578','2566','3447','1378','4678','3677','3359'],
    ['2569','3559','1277','6899','5677','4799','1399','4588']
  ];
  const levels=[originalLevels[0].concat(originalLevels[1]),originalLevels[2],originalLevels[3].concat(originalLevels[4])];
  const names=['基础','进阶','挑战'];
  const poolsFor=r=>r.legacyCost?originalLevels:levels;
  const combination=hand=>[...hand].sort().join('');
  const ids='abcd',operators='＋−×÷';
  function deal(pool){
    const hand=[...pool[random(pool.length)]];
    for(let i=hand.length-1;i>0;i--){
      const j=random(i+1);
      [hand[i],hand[j]]=[hand[j],hand[i]];
    }
    return hand.join('');
  }
  // Store card identities, not values: two identical cards are still separate inputs.
  function inspect(expr){
    let value=true,depth=0,pairs=0;
    const used=new Set();
    for(const token of expr){
      if(value){
        if(token==='('){
          if(++pairs>3)return {error:'四张牌最多需要三对括号。'};
          depth++;
        }else if(ids.includes(token)&&!used.has(token)){
          used.add(token);value=false;
        }else return {error:'这里需要一张没用过的数字牌。'};
      }else if(operators.includes(token))value=true;
      else if(token===')'&&depth)depth--;
      else return {error:token===')'?'没有对应的左括号。':'数字之间要有运算符。'};
    }
    return {missing:depth?'还有括号没合上。':value?'算式还没写完。':used.size<4?'四张牌都要用上。':''};
  }
  function calculate(hand,expr){
    const {error,missing}=inspect(expr);
    if(error||missing)return {error:error||missing};
    let pos=0;
    // Keep exact fractions throughout, including intermediate divisions.
    function atom(){
      const token=expr[pos++];
      if(token!=='(')return [+hand[ids.indexOf(token)],1];
      const pair=sum();pos++;
      return pair;
    }
    function product(){
      let [n,d]=atom();
      while(expr[pos]==='×'||expr[pos]==='÷'){
        const divide=expr[pos++]==='÷',[a,b]=atom();
        if(!d||!b||divide&&!a)return [0,0];
        n*=divide?b:a;d*=divide?a:b;
      }
      return [n,d];
    }
    function sum(){
      let [n,d]=product();
      while(expr[pos]==='＋'||expr[pos]==='−'){
        const plus=expr[pos++]==='＋',[a,b]=product();
        n=n*b+(plus?a:-a)*d;d*=b;
      }
      return [n,d];
    }
    const [n,d]=sum();
    if(!d)return {error:'除数不能是 0，换个组合试试。'};
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const scale=gcd(Math.abs(n),Math.abs(d))*Math.sign(d);
    return {correct:n===24*d,result:n%d===0?String(n/d):`${n/scale}/${d/scale}`};
  }
  function valid(r,ended){
    const {deck,picks,elapsed,solved,expr,assisted}=r,n=picks.length;
    if(r.legacyCost!==undefined&&(!ended||r.legacyCost!==true))return false;
    const pools=poolsFor(r);
    if(r.hits||elapsed<0||n>pools.length||ended&&!assisted&&n!==pools.length)return false;
    if(deck===undefined)return !n&&!elapsed&&!r.errors&&expr===undefined&&solved===undefined;
    if(!Array.isArray(deck)||deck.length!==pools.length||
      !deck.every((hand,i)=>typeof hand==='string'&&hand.length===4&&pools[i].includes(combination(hand)))||
      typeof solved!=='boolean'||typeof expr!=='string'||expr.length>13||inspect(expr).error||
      !picks.every((t,i)=>t<=Math.round(elapsed*1000)&&(!i||t>=picks[i-1])))return false;
    return solved?n>0&&picks[n-1]===Math.round(elapsed*1000)&&calculate(deck[n-1],expr).correct===true:n<pools.length;
  }
  function mount({area,r,status,save,finish}){
    const fx=soundtrack.play;
    area.innerHTML=`<div class="math-panel">
      <div class="math-screen"><small></small><div class="formula"></div></div>
      <div class="math-keys">${[...ids,...operators,'(',')','退格','清空'].map(t=>
        `<button data-token="${t}">${ids.includes(t)?'':t}</button>`).join('')}</div>
      <div class="math-actions"><button class="secondary swap-math">换题</button>
        <button class="gold check-math">＝　验算</button></div>
      </div><button class="begin-trial"><span></span></button>`;
    const panel=area.querySelector('.math-panel'),formula=panel.querySelector('.formula');
    const keys=panel.querySelectorAll('[data-token]'),check=panel.querySelector('.check-math');
    const swap=panel.querySelector('.swap-math'),target=panel.querySelector('small');
    const begin=area.querySelector('.begin-trial');
    let last=null;
    const current=()=>r.picks.length-(r.solved?1:0);
    function show(message){
      status(`第 ${current()+1}/${levels.length} 轮`,`${r.elapsed.toFixed(1)} 秒`,message);
    }
    function updateClock(){
      if(last===null)return;
      const now=performance.now();
      r.elapsed+=(now-last)/1000;last=now;
    }
    function render(message){
      const hand=r.deck[current()];
      panel.style.visibility='visible';begin.hidden=true;
      target.textContent=`${names[current()]} · 目标 24`;
      swap.hidden=r.solved;
      formula.textContent=[...r.expr].map(t=>ids.includes(t)?hand[ids.indexOf(t)]:t).join('')||
        '点牌拼算式';
      formula.classList.toggle('empty',!r.expr);
      keys.forEach((btn,i)=>{
        if(i<4)btn.textContent=hand[i];
        btn.disabled=r.solved||(i<4&&r.expr.includes(ids[i]));
      });
      check.textContent=r.solved?(r.picks.length===levels.length?'查看成绩　›':'下一轮　›'):'＝　验算';
      if(r.solved){
        const ms=r.picks.at(-1)-(r.picks.at(-2)||0);
        message=`答对了！结果是 24，本轮用时 ${(ms/1000).toFixed(1)} 秒。`;
        if(r.picks.length===levels.length)area.parentNode.querySelector('[data-do=assist]').hidden=true;
      }
      show(message);
    }
    function cover(){
      panel.style.visibility='hidden';begin.hidden=false;
      begin.firstElementChild.textContent=r.deck?'继续答题　▶':'开始　·　翻开四张牌';
      show(r.deck?'已暂停，继续后再计时。':'共三轮，不限时。换题不重置用时，按「＝」才验算。');
    }
    function start(){
      if(!r.deck)r.deck=levels.map(deal);
      if(r.solved||!r.expr)r.expr='';
      r.solved=false;last=performance.now();fx('paper');
      render('每张牌用一次，支持括号和分数运算。');save();
    }
    begin.onclick=start;
    swap.onclick=()=>{
      if(last===null)return;
      updateClock();
      const i=current(),previous=combination(r.deck[i]);
      r.deck[i]=deal(levels[i].filter(hand=>hand!==previous));
      r.expr='';fx('paper');
      render('已换同难度新题，本轮继续计时。');save();
    };
    for(const btn of keys)btn.onclick=()=>{
      if(last===null)return;
      const token=btn.dataset.token;
      const next=token==='退格'?r.expr.slice(0,-1):token==='清空'?'':r.expr+token;
      const {error}=inspect(next);
      if(error){fx('miss');show(error);return}
      updateClock();r.expr=next;fx(ids.includes(token)?'coin':'tap');
      render('拼好完整算式，再按「＝」。');save();
    };
    check.onclick=()=>{
      if(r.solved){
        if(r.picks.length===levels.length)finish();
        else start();
        return;
      }
      if(last===null)return;
      updateClock();
      const answer=calculate(r.deck[current()],r.expr);
      if(!answer.correct){
        r.errors++;fx('miss');show(answer.error||`结果是 ${answer.result}，还不是 24。可以退格修改。`);
      }else{
        last=null;r.solved=true;r.picks.push(Math.round(r.elapsed*1000));
        fx('correct');render();
      }
      save();
    };
    if(r.solved)render();else cover();
    return {frame(){
      if(last===null)return;
      const before=Math.floor(10*r.elapsed);updateClock();
      if(before!==Math.floor(10*r.elapsed))show();
      if(Math.floor(before/10)!==Math.floor(r.elapsed))save();
    },pause(){
      if(last===null)return;
      updateClock();last=null;cover();save();
    },assist(){updateClock();last=null}};
  }
  return {mount,valid,count:r=>poolsFor(r).length};
})();

const festivalPlan=(()=>{
  const capacity=5,optimum=10;
  const tasks=[
    {name:'场地勘察',days:1,crew:2,after:[]},
    {name:'舞台搭建',days:3,crew:3,after:[0]},
    {name:'物料制作',days:2,crew:2,after:[0]},
    {name:'音响安装',days:2,crew:2,after:[1]},
    {name:'灯光布置',days:1,crew:2,after:[1]},
    {name:'声光联调',days:1,crew:3,after:[3,4]},
    {name:'入口布置',days:2,crew:3,after:[2]},
    {name:'动线验收',days:1,crew:2,after:[6]},
    {name:'全场彩排',days:1,crew:4,after:[5,7]},
    {name:'正式开演',days:1,crew:5,after:[8]}
  ];
  const id=i=>String.fromCharCode(65+i);
  const successors=tasks.map((_,i)=>tasks.flatMap((t,j)=>t.after.includes(i)?[j]:[]));
  const horizon=tasks.reduce((days,t)=>days+t.days,0);
  // Dates are one-based. The critical path ignores resource contention.
  const early=[],late=[];
  for(const t of tasks)early.push(Math.max(1,...t.after.map(j=>early[j]+tasks[j].days)));
  const baseline=early.at(-1)+tasks.at(-1).days-1;
  for(let i=tasks.length-1;i>=0;i--){
    const next=successors[i].map(j=>late[j]);
    late[i]=Math.min(baseline+1,...next)-tasks[i].days;
  }
  const critical=tasks.flatMap((_,i)=>early[i]===late[i]?[id(i)]:[]).join('→');
  const limit=i=>horizon-tasks[i].days+1;
  function review(starts){
    const loads=Array(horizon).fill(0);
    let duration=0;
    const blocked=tasks.map((t,i)=>{
      const end=starts[i]+t.days-1;
      duration=Math.max(duration,end);
      for(let day=starts[i];day<=end;day++)loads[day-1]+=t.crew;
      return t.after.filter(j=>starts[j]+tasks[j].days>starts[i]);
    });
    const excess=loads.flatMap((n,i)=>n>capacity?[i+1]:[]);
    const feasible=!excess.length&&!blocked.some(list=>list.length);
    return {duration,loads,excess,blocked,feasible};
  }
  function valid(r,ended){
    if(r.hits||r.elapsed||r.errors)return false;
    if(!r.picks.length)return !ended;
    return r.picks.length===tasks.length&&r.picks.every((v,i)=>v>=1&&v<=limit(i))&&
      (!ended||r.assisted||review(r.picks).feasible);
  }
  // Each day and row occupies 32 SVG units, independent of screen size and scrolling.
  function link(starts,from,to,direction){
    const end=starts[from]+tasks[from].days-1,start=starts[to]-1;
    const x=end*32-(successors[from].indexOf(to)?22:9),y=(from+1)*32;
    const X=start*32+(tasks[to].after.indexOf(from)?21:9),Y=to*32;
    let path=`M${x} ${y-5}V${y}`;
    if(Y>y){
      // Route through a day boundary that doesn't cut across another task's label.
      let best=Infinity,bend=end;
      for(let edge=1;edge<horizon;edge++){
        const distance=Math.abs(edge-end)+Math.abs(edge-start);
        if(distance>=best)continue;
        if(tasks.some((t,i)=>i>from&&i<to&&starts[i]<=edge&&edge<starts[i]+t.days-1))continue;
        best=distance;bend=edge;
      }
      path+=`H${bend*32}V${Y}`;
    }
    path+=`H${X}V${Y+3}`;
    return `<g class="${direction}" data-from="${id(from)}" data-to="${id(to)}">
      <path d="${path}" class="edge"/><path d="${path}" class="wire"/>
      <circle cx="${x}" cy="${y-5}" r="3"/>
      <path d="M${X-6} ${Y-2}h12l-6 9Z" class="arrowhead"/></g>`;
  }
  function mount({area,r,status,save,finish}){
    const fx=soundtrack.play;
    if(!r.picks.length){r.picks=early.slice();save()}
    let selected=6,drag=null;
    area.innerHTML=`<div class="gantt" tabindex="0" aria-label="甘特图，左右滑动日期，拖动色条排期">
      <div class="timeline">
        <div class="g-row dates"><b>日期 ↔</b>${Array.from({length:horizon},(_,i)=>`<span>${i+1}</span>`).join('')}</div>
        ${tasks.map((t,i)=>`<div class="g-row task-row ${early[i]===late[i]?'critical':''}">
          <button class="task-name">${early[i]===late[i]?'★':''}${id(i)} ${t.name}</button>
          <button class="task-bar">${t.crew}人</button>
        </div>`).join('')}
        <div class="g-row load"><b>用人 / ${capacity}</b>${'<span></span>'.repeat(horizon)}</div>
        <svg class="links" viewBox="0 0 ${32*horizon} ${32*tasks.length}" preserveAspectRatio="none" aria-hidden="true"></svg>
      </div></div>
      <div class="task-info" aria-live="polite"></div>
      <div class="g-controls"><button>−1 天</button><button>＋1 天</button><button>重置</button><button>提交排期</button></div>`;
    const chart=area.querySelector('.gantt'),dates=chart.querySelector('.dates');
    const rows=[...chart.querySelectorAll('.task-row')],cells=chart.querySelectorAll('.load span');
    const info=area.querySelector('.task-info'),links=chart.querySelector('.links');
    const [left,right,reset,submit]=area.querySelectorAll('.g-controls button');
    function render(starts=r.picks){
      const {duration,loads,excess,blocked,feasible}=review(starts);
      cells.forEach((cell,i)=>{
        cell.textContent=loads[i]||'·';
        cell.classList.toggle('overload',loads[i]>capacity);
      });
      rows.forEach((row,i)=>{
        const t=tasks[i],bar=row.lastElementChild,start=starts[i];
        row.classList.toggle('selected',i===selected);
        row.classList.toggle('conflict',blocked[i].length>0||excess.some(d=>d>=start&&d<start+t.days));
        bar.style.gridColumn=`${start+1} / span ${t.days}`;
        bar.setAttribute('aria-label',`${t.name}，第 ${start} 至 ${start+t.days-1} 天，${t.crew} 人`);
      });
      const t=tasks[selected],day=starts[selected];
      const period=t.days===1?day:`${day}–${day+t.days-1}`;
      const next=successors[selected];
      links.innerHTML=t.after.map(j=>link(starts,j,selected,'incoming')).reverse().join('')+
        next.map(j=>link(starts,selected,j,'outgoing')).reverse().join('');
      info.innerHTML=`<span class="incoming">紧前 ${t.after.map(id).join('、')||'无'} →</span>
        ${id(selected)} ${t.name} <span class="outgoing">→ 紧后 ${next.map(id).join('、')||'无'}</span>
        <small>第${period}天　·　工期 ${t.days} 天　·　每天 ${t.crew} 人</small>`;
      left.disabled=day===1;right.disabled=day===limit(selected);submit.disabled=!feasible||!!drag;
      const conflicts=[];
      blocked.forEach((list,i)=>{
        if(list.length)conflicts.push({related:i===selected||list.includes(selected),text:`${id(i)} 须等 ${list.map(id).join('、')} 完工`});
      });
      for(const d of excess)conflicts.push({related:d>=day&&d<day+t.days,text:`第 ${d} 天超 ${loads[d-1]-capacity} 人`});
      conflicts.sort((a,b)=>Number(b.related)-Number(a.related));
      const message=feasible?(duration===optimum?'最快方案！全员准点开演。':'排期可行！可提交，或再缩短工期。'):
        conflicts.slice(0,2).map(c=>c.text).join('；');
      status(`排期 ${duration} 天`,`最快 ${optimum} 天`,message,feasible?`${points(duration)} 分`:`${conflicts.length} 处冲突`);
    }
    function reveal(){
      const rect=rows[selected].lastElementChild.getBoundingClientRect();
      const min=dates.firstElementChild.getBoundingClientRect().right,max=chart.getBoundingClientRect().right;
      if(rect.left<min)chart.scrollLeft+=rect.left-min;
      else if(rect.right>max)chart.scrollLeft+=rect.right-max;
    }
    function commit(day){
      const changed=r.picks[selected]!==day;
      r.picks[selected]=day;
      render();reveal();fx(changed?'fit':'tap');
      if(changed)save();
    }
    function cancel(){
      if(drag){drag=null;render()}
    }
    rows.forEach((row,i)=>{
      const bar=row.lastElementChild;
      row.firstElementChild.onclick=bar.onclick=e=>{
        if(drag||e.currentTarget===bar&&e.detail)return;
        selected=i;render();reveal();fx('tap');
      };
      bar.onpointerdown=e=>{
        if(drag||e.button!==0||!e.isPrimary)return;
        bar.setPointerCapture(e.pointerId);selected=i;
        drag={pointer:e.pointerId,x:e.clientX,day:r.picks[i],unit:cells[0].getBoundingClientRect().width};
        render();
      };
      function dateAt(x){
        const shift=Math.round((x-drag.x)/drag.unit);
        return Math.max(1,Math.min(limit(i),r.picks[i]+shift));
      }
      bar.onpointermove=e=>{
        if(drag?.pointer!==e.pointerId)return;
        const day=dateAt(e.clientX);
        if(drag.day===day)return;
        drag.day=day;
        const preview=r.picks.slice();preview[i]=day;render(preview);
      };
      bar.onpointerup=e=>{
        if(drag?.pointer!==e.pointerId)return;
        const day=dateAt(e.clientX);drag=null;commit(day);
      };
      bar.onpointercancel=bar.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId)cancel()};
    });
    left.onclick=()=>{if(!drag)commit(r.picks[selected]-1)};
    right.onclick=()=>{if(!drag)commit(r.picks[selected]+1)};
    reset.onclick=()=>{
      cancel();r.picks=early.slice();selected=6;chart.scrollLeft=0;render();save();fx('paper');
    };
    submit.onclick=()=>{if(!drag&&review(r.picks).feasible)finish()};
    render();
    return {pause:cancel,assist:cancel};
  }
  const points=duration=>Math.round(1000*optimum/duration)/10;
  return {mount,review,points,valid,baseline,critical,optimum,capacity};
})();
