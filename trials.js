'use strict';
const trials=(()=>{
  const fx=soundtrack.play;
  const jumpCount=15;
  const phoneLength=11;
  const calls=[
    {name:'码头值班室',mode:'数字',seconds:10,keys:'0 1 2 3 4 5 6 7 8 9'.split(' '),
      reply:'海豚刚打卡下班。问问经纪人！'},
    {name:'海洋经纪人',mode:'英文',seconds:20,keys:'ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE'.split(' '),
      reply:'它只接海底专线，试试总机！'},
    {name:'海底总机',mode:'罗马数字',seconds:15,keys:['','I','II','III','IV','V','VI','VII','VIII','IX'],
      reply:'海豚说：「我买的是观众票，怎么还得上台？」'}
  ];
  function phoneRound({keys}){
    const digits=keys.map((_,i)=>i).filter(i=>keys[i]);
    const number=[1,3+random(7)];
    while(number.length<phoneLength)number.push(digits[random(digits.length)]);
    const keypad=[];
    while(digits.length)keypad.push(...digits.splice(random(digits.length),1));
    if(keypad.every((d,i)=>i===0||d>keypad[i-1]))keypad.reverse();
    return {number,keypad};
  }
  const supplies=['工牌','日程本','策划案','预算表','联络单','场地图','对讲机','雨衣','电池','通行证','合同','演出单'];
  const decoys={1:'假工牌',2:'旧排期',4:'废合同',7:'破雨衣',9:'过期票',11:'空电池'};
  const budget=20,spinCount=5;
  const isWheel=kind=>kind==='broke'||kind==='budget';
  const expenses=[
    ['舞台',12],['贴纸',1],['灯光',7],['饮水',3],['场租',10],
    ['印刷',2],['音响',8],['交通',4],['安保',6],['摄影',5]
  ];
  const balance=r=>budget-r.picks.reduce((sum,id)=>sum+expenses[id][1],0);
  const boosts=['并行开工','提前确认','预留缓冲','分组协作','及时验收','明确分工'];
  const delays=['反复返工','盲目插单','漏看依赖','资源冲突','需求不清','迟交物料'];
  const goodCount=15;
  const goodNotes=[
    '备用话筒','分流检票','提前彩排','核对预算','明确分工',
    '预留缓冲','确认档期','备份歌单','加固舞台','检查电源',
    '标清出口','安排候补','确认需求','备好雨衣','测试大屏',
    '演练疏散','复核合同','划分区域','跟进交付','及时复盘'
  ];
  const badNotes=[
    '临时加戏','取消彩排','口头承诺','超支不报','盲目赶工',
    '忘带备份','乱改排期','强塞需求','遗漏验收','全靠运气'
  ];
  const risks=[
    ['暴雨预警','暂停疏散','安全组暂停户外演出，组织观众有序疏散。'],
    ['话筒断声','切备用麦','音响师先切换备用麦，再排查故障。'],
    ['乐队迟到','主持暖场','主持人接棒暖场，给乐队留出时间。'],
    ['大屏黑屏','无屏合唱','导演改为全场合唱，节目不依赖屏幕。'],
    ['检票拥堵','增开检票口','票务组增开预备通道，分流排队观众。'],
    ['物料延误','调用备用库存','物资组调出备用物料，先保关键环节。'],
    ['志愿者缺岗','候补到岗','协调员联系候补，交接岗位职责。']
  ];
  const distractions=[
    ['转发天气图','转发了预报，但谁来组织观众撤离？'],
    ['等维修回电','维修可以并行，台上可不能干等。'],
    ['延长签到','时间拉长了，眼下的瓶颈还在。'],
    ['再催一次','催过不算到位。想想现场的备用资源。']
  ];
  const rules={
    broke:{title:'查预算 · 经费大转盘',
      goal:'按住蓄力，松手开转，按红指针扣款。',
      hint:'按住 4 秒蓄满，继续按住会回落。松手锁定当前百分比，0% 不消耗次数。停稳后按红指针落点扣款。每项只付一次，透支也要记满五笔。'},
    budget:{title:'救预算 · 预见每一笔',
      goal:'按住看外环，松手选中。五笔 ≤ 20 枚。',
      hint:'外环亮点标出松手后会转到红指针下的事项。等小额项目亮起再松手，0% 不扣次数。五笔合计不超过 20 枚过关。'},
    call:{title:'找海豚 · 海上总机',
      goal:'跟着黄格拨号，每位 +1，错了不扣分。',
      hint:'看上方的黄格，按下方对应的键。三通分别用数字、英文和罗马数字，每通 11 位。拨错不扣分、不重来，时间照走。任一通超时就结算，照样能继续剧情。'},
    rush:{title:'滨海路 · 顺路而已',seconds:20,
      goal:'点车道换道。黄气泡有真有假，认准有用的物资，避开路障！',
      hint:'黄气泡颜色都一样，看清文字！有用的物资 +10，假工牌、旧排期等干扰项 −5，不扣生命。每排只算一次。撞到路锥、车辆或坑洼扣一颗心，三次碰撞就要重来。'},
    cost:{title:'算盘 · 凑出 24 点',
      goal:'四张牌各用一次，三轮用时越短越好！',
      hint:'点牌、符号和括号拼算式，按「＝」才验算。先乘除后加减，可用括号先凑出 6 和 4，或 8 和 3。答错能退格修改。每轮可不限次换同难度的新题，清空算式，不扣分、不停表。答对停表，下一轮再计时。'},
    plan:{title:'日程条 · 音乐节甘特图',
      goal:`★ 关键路径 ${festivalPlan.baseline} 天，限 ${festivalPlan.capacity} 人。拖动色条调整日期。`,
      hint:`点任务看箭头：青色从紧前任务指过来，黄色指向紧后任务。紧前任务全部完工，次日才能开工。★ 关键路径 ${festivalPlan.critical} 只看任务先后。每天限 ${festivalPlan.capacity} 人，最快 ${festivalPlan.optimum} 天。先把入口布置挪到舞台搭好后，再检查灯光和联调。拖色条或选中后逐日微调，横滑日期栏看后续日期。消除红色冲突即可提交。`},
    risk:{title:'白鹭气象局 · 连连看',
      goal:'先点左边的突发状况，再点右边的预案。每轮有两张干扰牌。',
      hint:'暴雨先疏散，断声换麦，乐队没来先暖场，黑屏也能合唱。第二轮分别找通道、库存和候补。配对 +10，错配 −2。'},
    admit:{title:'去报考 · 背包冲刺',
      goal:'上划跳路障，下划过限高，冲过 20 站！',
      hint:'上划跳路障，下划过限高，也可以点按钮或按方向键。前三站练手，之后留意间距和高度。过障不停，看好下一个箭头，撞到只重试当前障碍。报考要求以当年官方通知为准。'},
    degree:{title:'拍合影 · 全班就位',
      goal:'同色同排，选人开表，30 人到齐停表。',
      hint:'绿圆、黄三角、紫菱形各有一排。把同学拖到同色位置，也可先点人再点位置。放错会弹回，放到同色同学身上可换位。越快得分越高，不限时。排好后可继续调整，别忘了按快门！'},
    team:{title:'组队练 · 离沙发远一点',
      goal:`按住下蹲蓄力，松开跳跃。连续落稳 ${jumpCount} 次，前 5 跳有星标，后面靠手感！`,
      hint:'先用星标熟悉力度。第 6 跳起只看蓄力条，第 11 跳起台面有高低。越难的任务越远、台面越小。放松约蓄四分之一，学习约蓄四分之三，别蓄满！踩空要从头再来。'},
    parallel:{title:'救排期 · 白鹭冲刺',seconds:30,
      goal:'按住上升，松开下降。穿过空隙，接「＋」避「−」。撞柱或落地扣一颗心。',
      hint:'先看下一道缺口。红泡在顺路处，绿泡靠边。每组只算先碰到的那颗：绿色 +10，红色 −5。另一颗变淡后不再计分。撞柱和触地共三次失败。'},
    backup:{title:'海豚表演 · 水枪收信',seconds:40,
      goal:'看海豚嘴前的短线，稍提前点画面喷水。绿色 +5，红色 −5，漏掉不扣分。',
      hint:'海豚会左右摇头，点画面任意位置都沿当时的朝向喷水。瞄准气球将要飘到的地方，可以连续点射。每发只打破先碰到的气球，纸条自动落入收信箱后计分。'}
  };
  const has=kind=>Object.prototype.hasOwnProperty.call(rules,kind);
  const initial=()=>({picks:[],errors:0,hits:0,elapsed:0,assisted:false});
  function passed(kind,r){
    if(r.assisted)return true;
    if(isWheel(kind))return r.picks.length===spinCount&&(kind==='broke'||balance(r)>=0);
    if(kind==='cost')return r.picks.length===twentyFour.count(r);
    if(kind==='plan')return !!r.picks.length&&festivalPlan.review(r.picks).feasible;
    if(kind==='admit')return r.picks.length===arcade.stops;
    if(kind==='degree')return arcade.validSeats(r.picks,true);
    if(kind==='backup'&&r.legacyShow)return r.elapsed===30;
    if(kind==='call'){
      const n=r.picks.length;
      return r.elapsed===calls[n-1]?.seconds||n===calls.length&&r.picks[n-1]===phoneLength;
    }
    if(kind==='team')return r.picks.length===jumpCount;
    if(kind==='risk')return r.picks.length===risks.length;
    return r.hits<3&&r.elapsed===rules[kind].seconds;
  }
  function valid(kind,r,ended,teamLimit=jumpCount){
    const count=n=>Number.isSafeInteger(n)&&n>=0;
    if(!r||!Array.isArray(r.picks)||!r.picks.every(count)||!count(r.errors)||!count(r.hits)||
      !Number.isFinite(r.elapsed)||typeof r.assisted!=='boolean'||(!ended&&r.assisted))return false;
    const {picks,errors,hits,elapsed,assisted}=r,n=picks.length;
    if(kind==='cost')return twentyFour.valid(r,ended);
    if(kind==='plan')return festivalPlan.valid(r,ended);
    if(isWheel(kind))return !hits&&!errors&&!elapsed&&n<=spinCount&&new Set(picks).size===n&&
      picks.every(i=>i<expenses.length)&&ended===(assisted||n===spinCount);
    if(kind==='admit')return !hits&&!elapsed&&n<=arcade.stops&&picks.every((v,i)=>v===i)&&
      (!ended||assisted||n===arcade.stops);
    if(kind==='degree'){
      if(hits||errors||elapsed<0||(r.timing!==undefined&&typeof r.timing!=='boolean'))return false;
      if(!n)return !ended&&!elapsed&&!r.timing;
      return arcade.validSeats(picks,ended)&&(!r.timing||!arcade.validSeats(picks,true));
    }
    if(kind==='call'){
      // Keep only the count of correctly dialled digits per call, never the phone numbers.
      if(hits||n>calls.length||ended!==passed(kind,r))return false;
      if(!n)return !elapsed&&!errors;
      return picks.every((v,i)=>i===n-1?v<=phoneLength:v===phoneLength)&&
        elapsed>=0&&elapsed<=calls[n-1].seconds&&!(picks[n-1]===phoneLength&&elapsed===calls[n-1].seconds);
    }
    if(kind==='team')return !hits&&!elapsed&&!errors&&n<=(ended?teamLimit:teamLimit-1)&&picks.every(i=>i<=1);
    if(kind==='risk')return !hits&&!elapsed&&new Set(picks).size===n&&
      picks.every((id,i)=>i<4?id<4:id>=4&&id<7)&&(ended?assisted||n===7:n<7);
    const {seconds}=rules[kind];
    if(kind==='backup'){
      const limit=r.legacyShow?30:seconds;
      return (!r.legacyShow||ended)&&!hits&&elapsed>=0&&elapsed<=limit&&ended===(assisted||elapsed===limit)&&
        n<=(r.legacyShow?goodNotes.length:goodCount)&&errors<=badNotes.length&&
        new Set(picks).size===n&&picks.every(i=>i<goodNotes.length);
    }
    return elapsed>=0&&elapsed<=seconds&&hits<=3&&ended===(assisted||hits===3||elapsed===seconds)&&
      (kind==='rush'?new Set(picks).size===n&&picks.every(i=>i<supplies.length)&&
        errors<=Object.keys(decoys).filter(i=>!picks.includes(+i)).length:
        n+errors<=12&&picks.every(i=>i<boosts.length));
  }
  function points(kind,r){
    if(kind==='admit')return r.picks.length*5;
    if(kind==='degree'||kind==='cost')return r.assisted||!passed(kind,r)?0:Math.round(100000/(100+r.elapsed))/10;
    if(kind==='plan')return r.assisted||!passed(kind,r)?0:festivalPlan.points(festivalPlan.review(r.picks).duration);
    if(kind==='call')return r.picks.reduce((sum,n)=>sum+n,0);
    if(kind==='team')return r.picks.reduce((sum,i)=>sum+(i?5:-2),0);
    if(kind==='backup')return (r.picks.length-r.errors)*5;
    return r.picks.length*10-r.errors*(kind==='risk'?2:5);
  }
  function report(kind,r,pad,quick=false){
    const win=passed(kind,r),n=r.picks.length,{title,seconds}=rules[kind];
    const twist='<small class="twist">（剧情杀🤭）</small>';
    let stats,remark,detail='',headline=win?'挑战成功！':'挑战失败';
    if(isWheel(kind)){
      const left=balance(r);
      headline=left<0?'预算不足！':left===0?'预算刚好用完！':'预算有结余！';
      if(kind==='broke'&&left<0)headline+=twist;
      stats=[['初始预算',`${budget} 枚`],['支出合计',`${budget-left} 枚`],
        ['已定事项',`${n} / ${spinCount} 项`],[left<0?'资金缺口':'剩余预算',`${Math.abs(left)} 枚`]];
      if(n)detail=r.picks.map(id=>`<span>${expenses[id].join(' ')} 枚</span>`).join(' ');
      remark=!win?`还差 ${-left} 枚。试试先锁定贴纸、印刷、饮水，把余额留给后两笔。`:
        left<0?`还差 ${-left} 枚！老板说「想想办法」。小周：下次先算总价，再答应加戏。`:
        left===0?'不多不少，连一瓶水的余量都没有。下次先留一笔应急费！':
        `还剩 ${left} 枚！小周火速把它写成「应急备用金」，抢在老板加戏之前。`;
    }else if(kind==='cost'){
      headline='全答对了，算盘冒烟了！';
      stats=[['答对题数',`${n} / ${twentyFour.count(r)}`],['累计用时',`${r.elapsed.toFixed(1)} 秒`]];
      remark='小周：以前凑满减，现在凑 24。数没变，组合一换就有新解！';
    }else if(kind==='plan'){
      const {duration,loads,feasible}=festivalPlan.review(r.picks);
      headline=duration===festivalPlan.optimum?'准点开演，排期满分！':'排期通过，全员就位！';
      stats=[['项目工期',feasible?`${duration} 天`:'尚有冲突'],['最短工期',`${festivalPlan.optimum} 天`],
        ['最高用人',`${Math.max(...loads)} 人`],['人力上限',`${festivalPlan.capacity} 人`]];
      remark=`只看关键路径要 ${festivalPlan.baseline} 天，但人不能分身。${duration===festivalPlan.optimum?'错峰安排，已经是最快排期！':`再错开几项，还能省 ${duration-festivalPlan.optimum} 天。`}`;
    }else if(kind==='admit'){
      headline='抵达成长专线终点！';
      stats=[['通过障碍',`${n} / ${arcade.stops}`],['原地重试',`${r.errors} 次`]];
      remark='小周：书包里最重的不是书，是我的日程表。报考、录取与培养要求请以当年官方规定为准。';
    }else if(kind==='degree'){
      headline='毕业啦，咔嚓！';
      stats=[['合影人数','30 人'],['排位用时',r.assisted?'白鹭协助':`${r.elapsed.toFixed(1)} 秒`]];
      remark='三排同学，一张毕业照。下次再见，可别只在项目群里！';
    }else if(kind==='call'){
      const connected=r.picks.filter(v=>v===phoneLength).length;
      const complete=connected===calls.length;
      headline=complete?'三通全接通！':`第 ${n} 通 · 时间到${twist}`;
      stats=[['拨对位数',`${points(kind,r)} / ${phoneLength*calls.length}`],['接通电话',`${connected} / ${calls.length} 通`],
        [n?calls[n-1].name:'本通进度',`${n?r.picks[n-1]:0} / ${phoneLength} 位`],['误按',`${r.errors} 次`]];
      remark=complete?calls[n-1].reply:[
        '码头的电话没通，老板的催办倒是秒到。先把「确认档期」记下来！',
        '联系上了码头，没追上经纪人。下回签合同前，先确认谁能拍板！',
        '只差海底总机了！白鹭提醒：压轴嘉宾还没确认，得留个备选节目。'
      ][connected];
    }else if(kind==='team'){
      const hard=r.picks.filter(Boolean).length;
      stats=[['成功落地',`${n} / ${jumpCount}`],['努力学习',`${hard} 次`],['偷懒放松',`${n-hard} 次`]];
      remark=!win?`第 ${n+1} 跳踩空了。队友已把你从湖里捞起！`:
        hard>=11?'同学：你是来组队的，还是来带飞我们的？':'白鹭：你和沙发的默契，我先记在小组报告里。';
    }else if(kind==='backup'){
      headline='演出谢幕！';
      const total=r.legacyShow?goodNotes.length:goodCount;
      stats=[['好纸条',`${n} / ${total}`],['坏纸条',`${r.errors} / ${badNotes.length}`],
        ['共收集',`${n+r.errors} 张`],[r.assisted?'未收好纸条':'漏掉好纸条',`${total-n} 张`]];
      if(n)detail='收信箱：'+r.picks.map(i=>goodNotes[i]).join(' · ');
      const net=n-r.errors;
      remark=net===total?'满分控场！海豚申请把你写进自己的应急预案。':
        net>=total*.75?'金牌制作人！好点子捞了一大网，连老板都忘了加戏。':
        net>=total*.4?'靠谱搭档！音乐节按时开场，白鹭已经在排队要签名了。':
        r.errors>=n&&r.errors?'水花很准，方向很勇。下次让红气球自己飘走吧！':
        n?'见习导演！先抓稳绿色「＋」，别替老板收下所有临时需求。':'海豚：看我嘴前的短线！朝着绿气球下方，提前一点喷水。';
    }else if(kind==='risk'){
      stats=[['预案接通',`${n} / 7`],['误选',`${r.errors} 次`]];
      detail=risks.filter((_,i)=>r.picks.includes(i)).map(([a,b])=>`${a} → ${b}`).join('　·　');
      remark=r.errors?'踩过的坑，现在都能写进应急手册了。':'七次突发，零次串台。你才是幕后总导演！';
    }else{
      const road=kind==='rush';
      stats=[[road?'通勤':'飞行',`${r.elapsed.toFixed(1)} / ${seconds} 秒`],['碰撞',`${r.hits} 次`],
        ['剩余生命',`${3-r.hits} / 3`],[road?'有用物资':'有利气泡',`${n} 个`]];
      stats.push([road?'误捡干扰项':'不利气泡',`${r.errors} 个`]);
      if(road&&n)detail=r.picks.map(i=>supplies[i]).join(' · ');
      remark=road?(win?'成功打卡！老板说，明天顺路接一下海豚。':'小巴申请调休。下一趟咱们看远一点！'):
        (win?'白鹭准点交班，今晚不当加班鸟。':'工期还没落地，白鹭先落地了。试试轻按短放！');
    }
    pad.innerHTML=`<article class="card recap ${win?'won':'lost'} ${kind}">
      <div class="overline">${title}　/　本关成绩</div>
      <h2>${r.assisted?'白鹭帮过':headline}</h2>
      ${kind==='degree'?'<div class="print"></div>':''}
      <div class="local-score">${r.assisted&&['cost','plan'].includes(kind)?'<small>协助完成 · 不计本关分数</small>':
        kind==='degree'&&r.assisted?'<small>协助排位 · 不计时评分</small>':isWheel(kind)?`${balance(r)} <small>枚 · 预算余额</small>`:
        `${points(kind,r)} <small>分 · 不计入最终总分</small>`}</div>
      <dl>${stats.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${detail?`<p class="fine">${detail}</p>`:''}
      <p class="callout">${r.assisted?'白鹭接班！只记录你亲手完成的部分，剩下的由我搞定。':remark}</p>
      ${quick?`<button class="gold" data-do="retry">再玩一次</button>
        ${quick.fromStory?'<button class="secondary" data-do="resume">继续冒险</button>':''}
        <button class="secondary" data-do="pick">换个小游戏</button>`:
        `<button class="gold" data-do="${win?'claim':'retry'}">${win?'下一步　›':'重试本关'}</button>
        <button class="secondary" data-do="${win?'retry':'rescue'}">${win?'再玩一次':'白鹭帮我过'}</button>`}
    </article>`;
    if(kind==='degree')pad.querySelector('.print').append(art.graduation(r.picks));
  }
  function mount(kind,r,pad,save,finish,still){
    const rule=rules[kind];
    pad.innerHTML=`<article class="card arcade trial ${kind}">
      <h2>${rule.title}</h2><p class="goal">${rule.goal}</p>
      <div class="meters"><span></span><b></b><strong></strong></div>
      <div id="arcade"></div><p class="tip" id="feedback" role="status"></p>
      <div class="util"><button data-do="hint">看提示</button><button data-do="assist">白鹭帮我过</button></div>
    </article>`;
    const area=pad.querySelector('#arcade'),feedback=pad.querySelector('#feedback');
    const [progress,extra,score]=pad.querySelector('.meters').children;
    function status(label,info,text,summary){
      progress.textContent=label;extra.textContent=info;
      score.textContent=summary??(isWheel(kind)?`余额 ${balance(r)} 枚`:
        kind==='cost'?`答对 ${r.picks.length} 题`:
        kind==='degree'&&!passed(kind,r)?'待合影':points(kind,r)+' 分');
      if(text)feedback.textContent=text;
    }
    const opts={area,r,status,finish,save,still,kind};
    const controller=({broke:wheel,budget:wheel,call:dial,cost:twentyFour.mount,plan:festivalPlan.mount,risk:match,team:jump,
      admit:arcade.runner,degree:arcade.arrange}[kind]||timed)(opts);
    return {...controller,hint:rule.hint};
  }

  function dial({area,r,status,finish}){
    Object.assign(r,initial());
    area.innerHTML=`<div class="dial-panel"></div>
      <button class="begin-trial" hidden><span>继续挑战　▶</span></button>`;
    const panel=area.firstElementChild,resume=area.lastElementChild;
    panel.innerHTML=`<div class="dial-book">
      <strong>☎　海豚线索簿</strong>
      ${calls.map((call,i)=>`<div><b>0${i+1}　${call.name}</b><span>${call.mode}</span><b>${call.seconds} 秒</b></div>`).join('')}
      <button class="gold">开始拨号　▶</button></div>`;
    status('共 3 通','每通 11 位','接通自动换号，超时按已拨对的位数结算。');
    let running=false,reply=false,remaining,deadline,bar,timer;
    function startClock(){
      deadline=performance.now()+remaining;
      running=true;
    }
    function end(){
      running=false;
      finish();
    }
    function nextCall(){
      const index=r.picks.length,call=calls[index],{number,keypad}=phoneRound(call);
      r.picks.push(0);
      r.elapsed=0;reply=false;remaining=call.seconds*1000;
      panel.innerHTML=`<div class="dial-info"><b>☎ ${call.name}</b><span>${call.mode}</span><strong role="timer">${call.seconds}.0 秒</strong></div>
        <div class="dial-time"><i></i></div>
        <div class="dial-number">${number.map(d=>`<span>${d}</span>`).join('')}</div>
        <div class="dial-keys ${index===1?'english':''}">${keypad.map(d=>`<button data-digit="${d}">${call.keys[d]}</button>`).join('')}</div>`;
      bar=panel.querySelector('.dial-time i');
      timer=panel.querySelector('[role="timer"]');
      const slots=panel.querySelector('.dial-number').children;
      slots[0].className='current';
      const update=text=>status(`第 ${index+1} / ${calls.length} 通`,`已拨 ${r.picks[index]} / ${phoneLength}`,text);
      update(['按顺序点数字，重复的键可以连按。','换成英文啦！同一通电话里键位不变。','海底只认罗马数字，这一通没有 0！'][index]);
      panel.querySelectorAll('[data-digit]').forEach(button=>button.onclick=()=>{
        if(!running||reply||!button.isConnected)return;
        // A tap can arrive after the deadline but before the next animation frame.
        tick();
        if(!running)return;
        const pos=r.picks[index];
        if(+button.dataset.digit!==number[pos]){
          r.errors++;fx('miss');update(`拨错啦！从黄格继续。误按 ${r.errors} 次`);
          return;
        }
        slots[pos].className='dialled';
        if(++r.picks[index]<phoneLength){
          slots[pos+1].className='current';
          fx('tap');update(`✓ 已接通 ${index} 通，本通还差 ${phoneLength-pos-1} 位。`);
          return;
        }
        if(index===calls.length-1){end();return}
        fx('ring');update(`✓ 已接通 ${index+1} 通，马上自动换号。`);
        panel.innerHTML=`<div class="dial-reply" role="status"><b>✓ ${call.name} · 已接通</b>
          <strong>“${call.reply}”</strong><span>下一通：${calls[index+1].mode}键盘 · ${calls[index+1].seconds} 秒</span></div>`;
        reply=true;remaining=1600;startClock();
      });
      startClock();
    }
    function tick(){
      if(!running)return;
      remaining=Math.max(0,deadline-performance.now());
      if(reply){
        if(!remaining)nextCall();
        return;
      }
      const limit=calls[r.picks.length-1].seconds;
      r.elapsed=limit-remaining/1000;
      if(!remaining){end();return}
      bar.style.transform=`scaleX(${remaining/(limit*1000)})`;
      const label=(Math.ceil(remaining/100)/10).toFixed(1)+' 秒';
      if(timer.textContent!==label)timer.textContent=label;
    }
    panel.querySelector('button').onclick=()=>{fx('arrive');nextCall()};
    resume.onclick=()=>{
      resume.hidden=true;panel.inert=false;
      fx('arrive');startClock();
    };
    return {frame:tick,leaveWarning:()=>r.picks.length?'切换后本关要从第一通电话重新拨号。':'',pause(){
      tick();
      if(!running)return;
      running=false;panel.inert=true;resume.hidden=false;
    }};
  }

  // A cancelled touch (including a trip to the menu) must not launch a jump or spin.
  function hold(button,press,release){
    let pointer=null;
    button.oncontextmenu=e=>e.preventDefault();
    button.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0||pointer!==null)return;
      pointer=e.pointerId;button.setPointerCapture(pointer);press();
    };
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
      if(e.pointerId!==pointer)return;
      pointer=null;release(e.type==='pointerup');
    };
    button.onkeydown=e=>{
      if(e.code!=='Space'&&e.code!=='Enter')return;
      e.preventDefault();
      if(!e.repeat&&pointer===null){pointer='key';press()}
    };
    button.onkeyup=e=>{
      if(pointer==='key'&&(e.code==='Space'||e.code==='Enter')){pointer=null;release(true)}
    };
    button.onblur=()=>{if(pointer==='key'){pointer=null;release(false)}};
    return ()=>{pointer=null;release(false)};
  }
  function canvas(area){
    area.innerHTML='<canvas width="640" height="520" aria-hidden="true"></canvas>';
    const c=area.firstChild.getContext('2d');
    c.scale(2,2);c.textAlign='center';c.textBaseline='middle';
    return c;
  }
  function rect(c,x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);
  }
  function label(c,text,x,y,size,color='#172a41'){
    c.fillStyle=color;c.font=`bold ${size}px "Microsoft YaHei",sans-serif`;c.fillText(text,x,y);
  }
  function wheel({area,r,status,save,finish,still,kind}){
    const preview=kind==='budget';
    area.innerHTML=`<canvas width="600" height="600" aria-hidden="true"></canvas>
      <div class="rev"><i></i></div><div class="rev-label"></div>
      <button class="hold" aria-label="按住蓄力，松手转动预算转盘"></button>
      <button class="begin-trial" hidden><span>继续转动　▶</span></button>`;
    const c=area.querySelector('canvas').getContext('2d');
    c.scale(2,2);c.textAlign='center';c.textBaseline='middle';
    const bar=area.querySelector('.rev i'),caption=area.querySelector('.rev-label');
    const control=area.querySelector('.hold'),resume=area.querySelector('.begin-trial');
    const tau=2*Math.PI,colors=['#ffe4a0','#8ae3cc','#ffaf85','#a7d8ff','#ffeec9'];
    const available=()=>expenses.map((_,i)=>i).filter(i=>!r.picks.includes(i));
    const chargeMs=preview?16000:4000;
    const power=ms=>Math.round(100*(1-Math.abs(1-(ms/chargeMs)%2)));
    let ids=available(),pressed=null,spin=null,pausedAt=0,percent=0;
    // Sectors are centered at integer offsets. Resolve exact edges in the direction of travel.
    const landing=offset=>(ids.length-Math.round(offset)%ids.length)%ids.length;
    function update(message){
      status(`已转 ${r.picks.length}/${spinCount}`,`已花 ${budget-balance(r)}`,message);
    }
    function meter(level,text){
      bar.style.transform=`scaleX(${level})`;
      caption.textContent=text;
    }
    function disc(x,y,radius,fill){
      c.beginPath();c.arc(x,y,radius,0,tau);c.fillStyle=fill;c.fill();
    }
    function paint(offset,selected=-1,forecast=false){
      const slice=tau/ids.length,ink='#182940';
      c.clearRect(0,0,300,300);c.save();c.translate(150,154);
      disc(0,3,141,ink);disc(0,0,138,'#e99635');disc(0,0,134,'#ffd56b');
      c.strokeStyle=ink;c.lineWidth=2;
      ids.forEach((id,i)=>{
        const angle=(i+offset)*slice-Math.PI/2;
        const x=Math.cos(angle),y=Math.sin(angle);
        c.beginPath();c.moveTo(0,0);c.arc(0,0,126,angle-slice/2,angle+slice/2);c.closePath();
        c.fillStyle=i===selected?'#ffcf39':colors[id%colors.length];c.fill();c.stroke();
        disc(x*130,y*130,2.5,'#fffbe3');
        const [name,cost]=expenses[id];
        label(c,name,90*x,90*y-9,16);
        label(c,`${cost}枚`,90*x,90*y+10,15,'#76331f');
      });
      disc(0,0,39,ink);disc(0,0,34,'#ffce43');disc(0,0,29,'#ffed93');
      label(c,'￥',0,1,35,'#994329');
      c.beginPath();c.moveTo(-15,-148);c.lineTo(15,-148);c.lineTo(0,-111);c.closePath();
      c.fillStyle='#fa574c';c.fill();c.stroke();disc(0,-139,4,'#fff9cd');
      if(forecast){
        const start=-Math.PI/2,angle=start-tau*(percent%10)/10;
        c.beginPath();c.arc(0,0,143,start,percent%10?angle:start-tau,true);
        c.lineWidth=6;c.strokeStyle='#62ffdf';c.stroke();
        const mark=start+selected*slice,x=137*Math.cos(mark),y=137*Math.sin(mark);
        disc(x,y,10,ink);disc(x,y,7,'#62ffdf');disc(x,y,3,ink);
      }
      c.restore();
    }
    function ready(){
      meter(0,preview?'按住预看落点　·　松手开转':'按住蓄力　·　松手开转');
      const last=r.picks[r.picks.length-1];
      update(last===undefined?(preview?'看外环亮点和费用，挑便宜的再松手。':`预算 ${budget} 枚，透支也要转满 ${spinCount} 次。`):
        `第 ${r.picks.length} 笔：${expenses[last][0]} −${expenses[last][1]} 枚。${balance(r)<0?'已透支！':`还剩 ${spinCount-r.picks.length} 次。`}`);
    }
    paint(0);ready();
    const cancel=hold(control,()=>{
      if(spin)return;
      percent=0;pressed=performance.now();meter(0,'0%　·　松手不计次');fx('tap');
    },released=>{
      if(pressed===null)return;
      pressed=null;
      if(!released||!percent){
        paint(0);ready();
        if(released)update('蓄力为 0%，不扣次数。再按久一点！');
        return;
      }
      // Lock the displayed value, not a later sample taken between animation frames.
      const sectors=percent*ids.length/10,turns=percent/10;
      const duration=still?600:900+650*turns;
      spin={sectors,duration,level:percent/100,start:performance.now()};
      control.disabled=true;
      if(preview)paint(0);
      meter(spin.level,`${percent}%　·　转动中…`);fx('jump');
    });
    function frame(){
      if(!resume.hidden)return;
      const now=performance.now();
      if(pressed!==null){
        const value=power(now-pressed);
        if(value===percent)return;
        percent=value;
        const index=landing(percent*ids.length/10);
        if(preview)paint(0,percent?index:-1,percent>0);
        const target=preview?expenses[ids[index]].join(' ')+' 枚':'松手开转';
        meter(percent/100,percent?`${percent}%　·　${target}`:'0%　·　松手不计次');
      }
      if(!spin)return;
      const elapsed=now-spin.start,t=Math.min(1,elapsed/spin.duration);
      const offset=spin.sectors*t*(2-t);
      if(t<1){bar.style.transform=`scaleX(${spin.level*(1-t)})`;if(!still)paint(offset);return}
      if(!spin.stopped){
        const index=landing(spin.sectors);
        spin.item=ids[index];
        paint(spin.sectors,index);spin.stopped=true;fx('coin');
        const [name,cost]=expenses[spin.item];
        meter(0,`指针选中：${name}　−${cost} 枚`);
        update(`第 ${r.picks.length+1} 笔：余额 ${balance(r)} → ${balance(r)-cost} 枚。`);
      }
      if(elapsed<spin.duration+600)return;
      r.picks.push(spin.item);spin=null;
      if(r.picks.length===spinCount){finish();return}
      save();ids=available();paint(0);ready();control.disabled=false;
    }
    resume.onclick=()=>{
      spin.start+=performance.now()-pausedAt;
      resume.hidden=true;fx('tap');
    };
    return {frame,leaveWarning:()=>spin?'本次转动还未入账，切换后需要重转。已入账的费用会保留。':'',pause(){
      cancel();
      if(spin&&resume.hidden){pausedAt=performance.now();resume.hidden=false}
    }};
  }
  function timed(opts){
    const {area,r,status,finish,kind}=opts,road=kind==='rush',show=kind==='backup',limit=rules[kind].seconds;
    // Reloading a timed challenge always starts a fresh run, not a new course with old points.
    Object.assign(r,initial());
    const c=canvas(area);
    let running=false,last=0,protectedUntil=0;
    function update(text){
      const info=show?`好 ${r.picks.length}/${goodCount} · 坏 ${r.errors}`:'♥'.repeat(3-r.hits)+'♡'.repeat(r.hits);
      status(`剩 ${Math.ceil(limit-r.elapsed)} 秒`,info,text);
    }
    function crash(text){
      if(r.elapsed<protectedUntil)return false;
      r.hits++;protectedUntil=r.elapsed+1.35;fx('bump');update(text+' · 生命 −1');
      return true;
    }
    const play=show?dolphin(area,c,r,update,opts.still):(road?drive:fly)(area,c,r,crash,update,opts.still);
    const controls=area.querySelectorAll('button');
    const start=document.createElement('button');
    start.className='begin-trial';
    area.append(start);
    function ready(resume){
      running=false;play.cancel?.();start.hidden=false;
      controls.forEach(node=>node.disabled=true);
      start.innerHTML=`<span>${resume?'继续挑战':`开始${road?'通勤':show?'表演':'飞行'} · ${limit} 秒`}　▶</span>`;
      play.paint(false);
    }
    ready(false);
    update(road?'有用物资 +10，误捡干扰项 −5。只有撞障碍才扣生命。':show?`${goodCount} 张好主意，${badNotes.length} 张馊主意。点哪里都能发射！`:'红泡在顺路处，绿泡靠边。变淡的标签不计分。');
    start.onclick=()=>{
      last=performance.now();running=true;start.hidden=true;fx('arrive');
      controls.forEach(node=>node.disabled=r.hits===3);
    };
    function frame(ms){
      if(!running||ms<=last)return;
      // Finish the last impact without advancing the course or scoring another row.
      if(road&&r.hits===3){
        play.settle((ms-last)/1000);last=ms;
        if(play.shaking())play.paint(true);
        else{running=false;finish()}
        return;
      }
      const next=Math.min(limit,r.elapsed+(ms-last)/1000);
      last=ms;
      const before=Math.ceil(limit-r.elapsed);
      // Keep the clock in real foreground seconds, but substep collisions on slow frames.
      while(r.elapsed<next){
        const dt=Math.min(1/90,next-r.elapsed);
        r.elapsed=Math.min(next,r.elapsed+dt);
        play.step(dt);
        if(road&&r.hits===3&&play.shaking()){
          controls.forEach(node=>node.disabled=true);
          area.parentElement.querySelector('[data-do="assist"]').disabled=true;
          play.paint(true);return;
        }
        if(r.hits===3||r.elapsed>=limit){running=false;finish();return}
      }
      if(before!==Math.ceil(limit-r.elapsed))update();
      play.paint(r.elapsed<protectedUntil);
    }
    return {frame,leaveWarning:()=>last?'切换后本次倒计时挑战要从头开始，已完成的任务不受影响。':'',pause(){if(running)ready(true)}};
  }
  function drive(area,c,r,crash,update,still){
    const centers=[64,160,256],hazards=['路锥','小轿车','坑洼'];
    const shakeLength=.28;
    let lane=1,x=centers[lane],shake=0;
    function settle(dt){shake=Math.max(0,shake-dt)}
    const waves=[0,2,1,0,1,2,0,2,1,0,1,2].map((safe,i)=>({
      safe,item:i,at:2.1+1.56*i,type:i%3,blocked:(safe+(i%2?2:1))%3,double:i>=6&&i%2===0
    }));
    const lanes=['左','中','右'].map((name,i)=>{
      const button=document.createElement('button');
      button.className='lane';button.dataset.lane=i;button.style.left=i*100/3+'%';
      button.innerHTML=`<span>${name}</span>`;button.setAttribute('aria-label',name+'车道');
      button.onclick=()=>{lane=i;fx('lane')};
      area.append(button);
      return button;
    });
    const height=row=>195+(r.elapsed-row.at)*115;
    const obstacle=(row,i)=>row.blocked===i||row.double&&i!==row.safe;
    const itemAt=(row,i)=>i===row.safe?supplies[row.item]:obstacle(row,i)?null:decoys[row.item];
    function step(dt){
      settle(dt);
      x+=Math.sign(centers[lane]-x)*Math.min(Math.abs(centers[lane]-x),dt*590);
      for(const row of waves){
        if(row.taken!==undefined||Math.abs(height(row)-195)>28)continue;
        const i=centers.findIndex(center=>Math.abs(x-center)<36);
        if(i<0)continue;
        const item=itemAt(row,i);
        if(!item&&!obstacle(row,i))continue;
        row.taken=i;
        if(!item){
          if(crash(`碰到${hazards[row.type]}了`)&&!still)shake=shakeLength;
        }
        else if(i===row.safe){
          r.picks.push(row.item);fx('pickup');
          update(`${item} +10　·　已收集 ${r.picks.length} 个`);
        }else{
          r.errors++;fx('miss');update(`误捡${item} −5　·　不扣生命`);
        }
      }
    }
    function vehicle(a,b,body){
      rect(c,a-21,b-22,42,44,'#101e33');
      rect(c,a-18,b-24,36,46,body);
      rect(c,a-14,b-18,28,15,'#1b354f');rect(c,a-12,b-16,24,10,'#8de7e1');
      rect(c,a-15,b+3,30,4,'#fff3c9');rect(c,a-8,b+12,16,6,'#ffdc77');
      for(const sign of [-1,1])rect(c,a+sign*13-3,b+12,6,6,'#bc3354');
    }
    function paint(shield){
      rect(c,0,0,320,260,'#1f999c');rect(c,16,0,288,260,'#2d4054');
      for(let j=0;j<9;j++){
        const y=(j*34+(still?0:r.elapsed*115))%306-32;
        for(const a of [110,206])rect(c,a,y,4,18,'#9db6bc');
        for(const a of [14,301])rect(c,a,y,5,20,'#ffc767');
        rect(c,2,y+5,8,2,'#9ce3d3');rect(c,310,y+15,7,2,'#9ce3d3');
      }
      for(const row of waves){
        const y=height(row);
        if(y< -28||y>288)continue;
        centers.forEach((a,i)=>{
          const item=itemAt(row,i);
          if(item){
            if(row.taken!==i)bubble(c,item,a,y,'#ffdc69');
          }else if(obstacle(row,i)){
            if(row.type===0){
              for(let j=0;j<9;j++)rect(c,a-2*j-2,y-20+j*4,j*4+4,4,j===4||j===5?'#fff7d7':'#ff7434');
              rect(c,a-23,y+16,46,6,'#162138');
            }else if(row.type===1)vehicle(a,y,'#ec5064');
            else{
              rect(c,a-25,y-9,50,20,'#ed9a5a');rect(c,a-17,y-15,34,32,'#ed9a5a');
              rect(c,a-22,y-6,44,14,'#101a2a');rect(c,a-14,y-12,28,25,'#101a2a');
              rect(c,a-11,y-9,12,4,'#5a5964');
            }
          }
        });
      }
      if(shield)rect(c,x-25,166,50,56,'#96ffe4aa');
      const remaining=shake/shakeLength;
      const bodyX=x+Math.round(5*remaining*Math.sin((1-remaining)*5*Math.PI));
      vehicle(bodyX,195,'#ff9034');
      label(c,'我',bodyX,187,13);
      lanes.forEach((node,i)=>node.classList.toggle('steering',i===lane));
    }
    return {step,paint,settle,shaking:()=>shake>0};
  }
  function bubble(c,text,x,y,fill,scale=1){
    c.save();c.translate(x,y);c.scale(scale,scale);
    const w=Math.max(64,18+text.length*15);
    c.beginPath();c.lineWidth=2;c.strokeStyle='#1b2b41';c.fillStyle=fill;
    c.moveTo(16-w/2,-17);c.lineTo(w/2-16,-17);
    c.arc(w/2-16,0,17,-Math.PI/2,Math.PI/2);
    c.lineTo(16-w/2,17);c.arc(16-w/2,0,17,Math.PI/2,Math.PI*1.5);
    c.fill();c.stroke();
    rect(c,10-w/2,-13,16,3,'#fff9db');label(c,text,0,2,15);
    c.restore();
  }
  function coast(c,offset){
    rect(c,0,0,320,260,'#8cddd9');rect(c,0,83,320,86,'#ffc989');
    rect(c,250,29,38,47,'#fff0b3');rect(c,245,35,48,35,'#fff0b3');
    for(let i=0;i<4;i++){
      const x=(i*118+420-offset*.35%420)%420-60,y=24+i%3*21;
      rect(c,x,y,54,7,'#fff9df');rect(c,x+10,y-6,26,8,'#fff9df');
    }
    for(let i=0;i<12;i++){
      const h=19+i*17%46,x=i*30-5;
      rect(c,x,160-h,26,h,'#bd8e78');rect(c,x+3,160-h,23,h,'#ffe3a1');
      rect(c,x-2,155-h,30,6,'#c5664e');rect(c,x+3,151-h,20,4,'#d56a48');
      for(let j=0;j<3;j++)rect(c,x+6+j*6,165-h,3,8,'#58748a');
    }
    rect(c,0,156,320,104,'#248fa9');rect(c,0,156,320,7,'#75cecc');
    for(let i=0;i<32;i++)rect(c,(i*73+360-offset%360)%360-28,166+i*23%92,8+i%16,3,'#83d7cf');
  }
  function fly(area,c,r,crash,update,still){
    const birdX=54,ground=223,speed=119;
    let y=112,vy=0,up=false;
    // Arrival, opening center and half-height. Put each pair halfway to the next gate.
    const gates=[
      [2.5,117,66],[4.6,77,56],[7.25,147,59],[9.15,170,48],
      [11.65,99,62],[13.8,68,46],[16.5,148,53],[18.35,119,63],
      [20.85,166,51],[23.15,90,54],[25.05,67,45],[28.1,145,56]
    ].map(([at,center,gap],i,layout)=>{
      const [next,nextY]=layout[i+1]||[rules.parallel.seconds,center];
      const badY=(center+nextY)/2;
      const goodY=badY<115?Math.max(29,badY-72):Math.min(202,badY+72);
      return {at,center,gap,id:i%boosts.length,offset:(next-at)*speed/2,goodY,badY};
    });
    const control=document.createElement('button');
    control.className='hold';control.setAttribute('aria-label','按住白鹭上升，松开下降');
    area.append(control);
    const cancel=hold(control,()=>{up=true;fx('wing')},()=>{up=false});
    const pos=gate=>birdX+(gate.at-r.elapsed)*speed;
    function step(dt){
      vy+=((up?-114:90)-vy)*dt*8;
      y+=vy*dt;
      if(y<15){y=15;vy=0}
      if(y>=ground){
        crash('白鹭落水啦');y=117;vy=0;
      }
      for(const gate of gates){
        const x=pos(gate);
        if(!gate.hit&&Math.abs(x-birdX)<24&&Math.abs(y-gate.center)>gate.gap-10){
          gate.hit=true;crash('排期撞车啦');y=gate.center;vy=0;
        }
        if(gate.taken||Math.abs(x+gate.offset-birdX)>37)continue;
        if(Math.abs(y-gate.goodY)<19){
          gate.taken='good';r.picks.push(gate.id);fx('pickup');update(`${boosts[gate.id]} +10　·　好办法 ${r.picks.length} 个`);
        }else if(Math.abs(y-gate.badY)<19){
          gate.taken='bad';r.errors++;fx('miss');update(`${delays[gate.id]} −5　·　扣分不扣命`);
        }
      }
    }
    function paint(shield){
      coast(c,still?0:r.elapsed*26);
      for(const gate of gates){
        const x=pos(gate);
        if(x+gate.offset< -40||x>340)continue;
        const top=gate.center-gate.gap,bottom=gate.center+gate.gap;
        for(const [a,h] of [[0,top],[bottom,240-bottom]]){
          rect(c,x-12,a,24,h,'#1e354f');rect(c,x-8,a,15,h,'#52677a');
          rect(c,x-6,a,4,h,'#7a93a0');
        }
        for(const edge of [top-12,bottom]){
          rect(c,x-17,edge,34,12,'#192c49');
          for(let i=-14;i<15;i+=11)rect(c,x+i,edge+2,6,8,'#ffb43f');
        }
        c.save();
        if(gate.taken)c.globalAlpha=.6;
        if(gate.taken!=='good')bubble(c,'+'+boosts[gate.id],x+gate.offset,gate.goodY,'#85f5b7',.8);
        if(gate.taken!=='bad')bubble(c,'−'+delays[gate.id],x+gate.offset,gate.badY,'#ff9985',.8);
        c.restore();
      }
      rect(c,0,236,320,24,'#17546f');rect(c,0,234,320,3,'#bafae8');
      label(c,up?'▲  上升':'▼  松开下降',160,248,14,'#fff6d8');
      if(shield){
        c.beginPath();c.arc(birdX,y,23,0,Math.PI*2);
        c.fillStyle='#fffad588';c.fill();c.lineWidth=3;c.strokeStyle='#fff7af';c.stroke();
      }
      art.actor(c,'egret',birdX,y,2,still?up:Math.sin(r.elapsed*(up?19:8))>0);
    }
    return {step,paint,cancel};
  }
  function dolphin(area,c,r,update,still){
    const balloons=[],jets=[],bag=goodNotes.map((_,i)=>i);
    const interval=(rules.backup.seconds-9)/(goodCount+badNotes.length-1);
    const pivotX=160,pivotY=215,scale=2,speed=640,fall=still ? .24 : .56;
    // Mix three useful notes and two decoys per wave. Leave time for the last paper to land.
    for(let i=0;i<badNotes.length;i+=2){
      const wave=[true,true,true,false,false];
      let badId=i;
      while(wave.length){
        const good=wave.splice(random(wave.length),1)[0],id=good?bag.splice(random(bag.length),1)[0]:badId++;
        balloons.push({good,id,lane:balloons.length%3,at:balloons.length*interval,y:-41});
      }
    }
    // Leave the central aiming guide clear of hanging notes.
    const onStage=b=>b.y>=-38&&b.y<=(b.lane===1?128:175);
    function aim(){
      const angle=-52*Math.PI/180*Math.cos(2*Math.PI*r.elapsed/3.5);
      const dx=Math.sin(angle),dy=-Math.cos(angle),nose=13*scale;
      return {angle,dx,dy,x:pivotX+dx*nose,y:pivotY+dy*nose};
    }
    area.insertAdjacentHTML('beforeend','<button class="hold" aria-label="看海豚朝向，点按或按回车、空格发射水柱"></button>');
    area.querySelector('button').onclick=()=>{
      const start=aim();
      jets.push({start,x:start.x,y:start.y});
      fx('shoot');
    };
    // Sweep the tip relative to the moving balloon. The first entry in [0,1] wins.
    function contact(jet,b,dx,dy){
      const x=jet.x-b.prevX,y=jet.y-(b.prevY-2);
      const u=dx-(b.x-b.prevX),v=dy-(b.y-b.prevY);
      const distance=x*x+y*y-24*24;
      if(distance<=0)return 0;
      const approach=-(x*u+y*v);
      if(approach<=0)return Infinity;
      const discriminant=approach*approach-(u*u+v*v)*distance;
      return discriminant<0?Infinity:distance/(approach+Math.sqrt(discriminant));
    }
    function step(dt){
      for(const b of balloons){
        if(b.collected||r.elapsed<b.at)continue;
        if(!b.burstAt){
          const age=r.elapsed-b.at;
          b.prevX=b.x;b.prevY=b.y;
          b.x=58+b.lane*102+(still?0:Math.sin(age*2+b.id)*8);
          b.y=-41+age*(b.lane===1?23:26);
          continue;
        }
        if(r.elapsed-b.burstAt<fall)continue;
        b.collected=true;
        if(b.good){r.picks.push(b.id);fx('pickup')}
        else{r.errors++;fx('miss')}
        update(b.good?`收到「${goodNotes[b.id]}」+5！`:`「${badNotes[b.id]}」−5，别让老板看到这张！`);
      }
      for(let i=jets.length-1;i>=0;i--){
        const jet=jets[i];
        if(jet.stopped){
          if(r.elapsed-jet.stopped>.09)jets.splice(i,1);
          continue;
        }
        const dx=jet.start.dx*speed*dt,dy=jet.start.dy*speed*dt;
        let first=1,target;
        for(const b of balloons){
          if(b.burstAt||b.y<0||!onStage(b))continue;
          const t=contact(jet,b,dx,dy);
          if(t<=first){target=b;first=t}
        }
        jet.x+=dx*first;jet.y+=dy*first;
        if(target){
          jet.stopped=target.burstAt=r.elapsed;
          fx('pop');
        }else if(jet.x<0||jet.x>320||jet.y<0){
          jet.stopped=r.elapsed;
          update('水花扑空！试试对着气球下方提前喷水。');
        }
      }
    }
    function paper(b,x,y){
      rect(c,x-37,y-11,74,23,'#122843');
      rect(c,x-35,y-9,70,19,b.good?'#d4ffdf':'#ffe1c9');
      rect(c,x+29,y-9,6,6,b.good?'#51c995':'#ff896a');
      label(c,(b.good?goodNotes:badNotes)[b.id],x,y+1,14);
    }
    function paint(){
      art.waterfront(c,true,still?0:r.elapsed*1.5);
      for(const b of balloons){
        if(b.collected||!onStage(b))continue;
        const {x,y,good}=b,color=good?'#74f6bb':'#ff867d';
        if(b.burstAt){
          const t=(r.elapsed-b.burstAt)/fall;
          if(!still&&t<.45)for(let i=0;i<8;i++){
            const d=15+58*t;
            rect(c,x+Math.cos(i*Math.PI/4)*d-2,y+Math.sin(i*Math.PI/4)*d-2,4,4,i%2?color:'#fff8cd');
          }
          paper(b,x+(160-x)*t*t+(still?0:7*Math.sin(t*Math.PI*2)),y+27+(219-y)*t*t);
          continue;
        }
        rect(c,x-1,y+11,3,12,'#fff6db');
        c.beginPath();c.ellipse(x,y-2,17,19,0,0,Math.PI*2);
        c.fillStyle=color;c.fill();c.strokeStyle='#152d49';c.lineWidth=2;c.stroke();
        rect(c,x-10,y-14,6,4,'#fffcee');
        label(c,good?'+':'−',x,y-1,23);
        paper(b,x,y+28);
      }
      for(const jet of jets){
        c.beginPath();c.moveTo(jet.start.x,jet.start.y);c.lineTo(jet.x,jet.y);
        c.strokeStyle='#2cd6ff';c.lineWidth=7;c.stroke();
        c.strokeStyle='#e1ffff';c.lineWidth=3;c.stroke();
        rect(c,jet.x-4,jet.y-4,8,8,'#dcffff');
      }
      const facing=aim();
      rect(c,pivotX-34,232,69,3,'#83fff7');rect(c,pivotX-42,236,84,2,'#39b5ce');
      art.actor(c,'dolphin',pivotX,pivotY,scale,facing.angle);
      c.save();c.translate(facing.x,facing.y);c.rotate(facing.angle);
      rect(c,-2,-16,4,14,'#16324e');rect(c,-1,-15,2,12,'#ffed8d');
      rect(c,-2,-21,4,4,'#fff6cb');c.restore();
      rect(c,112,236,96,24,'#132d45');rect(c,116,238,88,3,'#ffd367');
      label(c,'收 信 箱',160,251,13,'#fff9cd');
    }
    return {step,paint};
  }
  function jump({area,r,status,save,finish,still}){
    const c=canvas(area),origin=30,base=160;
    const near=[['躺沙发',0],['刷视频',1],['去逛吃',2],['发呆',0],['摸鱼',1]];
    const far=[
      ['分个组',0],['拆任务',1],['算成本',2],['查瓶颈',3],['做建模',4],
      ['对需求',1],['排进度',2],['记要点',0],['控风险',3],['调资源',4],
      ['做调研',2],['组队复盘',1],['方案比选',3],['收反馈',0],['模拟答辩',4]
    ];
    const coaching=['海滨早课 · 跟着星标找手感，别蓄满！','校园黄昏 · 收起星标，记住刚才的力度。','港湾夜课 · 台面有高低，看准远近再松手。'];
    area.insertAdjacentHTML('beforeend','<button class="hold" aria-label="按住蓄力，松手跳跃"></button>');
    let pressed=null,flight=null,last=0;
    const distance=ms=>60+Math.min(1,ms/1250)*242;
    function targets(){
      const n=r.picks.length,dy=n<10?0:[22,-20,28,-25,18][n-10];
      const [rest,easy]=near[n%near.length],[lesson,level]=far[n];
      return [
        {x:108+easy*8,y:base+dy,w:84-easy*4,name:rest,type:0},
        {x:212+level*14,y:base-dy,w:74-level*5,name:lesson,type:1}
      ];
    }
    let platforms=targets();
    function update(text){
      const n=r.picks.length;
      status(`落稳 ${n} / ${jumpCount}`,`放松 ${r.picks.filter(i=>!i).length} 次`,!text||n%5===0?coaching[Math.floor(n/5)]:text);
    }
    update();
    const cancel=hold(area.querySelector('button'),()=>{
      if(flight)return;
      pressed=performance.now();fx('tap');
    },released=>{
      if(pressed===null)return;
      if(released){
        const x=distance(performance.now()-pressed);
        flight={x,time:0,goal:platforms.find(p=>Math.abs(x-p.x)<=p.w/2)};
        fx('jump');
      }
      pressed=null;
    });
    function pillar(x,y,w,paint){
      rect(c,x-w/2+4,y,w-8,260-y,'#182c42');
      rect(c,x-w/2+8,y,w-16,260-y,'#456780');
      rect(c,x-w/2+9,y,6,260-y,'#77aab3');
      rect(c,x-w/2,y,w,17,'#192c49');rect(c,x-w/2+2,y+2,w-4,10,paint);
    }
    function frame(ms){
      const dt=last?Math.min(.06,(ms-last)/1000):0;last=ms;
      const charge=pressed===null?0:Math.max(0,ms-pressed);
      const duration=still ? .18 : .49,pan=still ? .03 : .21,peak=still?38:76;
      let x=origin,y=base,scroll=0,lift=0;
      if(flight){
        flight.time+=dt;
        const t=Math.min(1,flight.time/duration);
        const rise=flight.goal?flight.goal.y-base:0;
        x+=(flight.x-origin)*t;
        y+=rise*t-4*t*(1-t)*peak;
        if(t===1){
          const after=flight.time-duration;
          if(!flight.goal){
            y+=after*440;
            if(y>265){finish();return}
          }else{
            const shift=Math.min(1,after/pan);
            scroll=shift*(flight.goal.x-origin);
            lift=shift*rise;
            x+=(flight.goal.x-flight.x)*shift;
            if(after>=pan){
              const {type,name}=flight.goal;
              r.picks.push(type);flight=null;scroll=lift=0;x=origin;y=base;
              if(r.picks.length===jumpCount){finish();return}
              fx(type?'land':'lazy');save();platforms=targets();
              update(type?`${name} +5！队友发来一个赞。`:`${name} −2！这块沙发有点贵。`);
            }
          }
        }
      }
      const stage=Math.floor(r.picks.length/5);
      if(stage===0)coast(c,still?0:scroll*.35+r.picks.length*35);
      else art.waterfront(c,stage===2,still?0:ms/800);
      pillar(origin-scroll,base-lift,43,'#ffedcf');
      for(const p of platforms){
        const a=p.x-scroll,color=p.type?'#81efc1':'#ffca77';
        pillar(a,p.y-lift,p.w,color);
        bubble(c,p.name,a,31,color);
        rect(c,a-33,51,66,21,'#17304b');
        label(c,p.type?'学习 +5':'放松 −2',a,62,14,color);
        for(let i=79;i<p.y-lift-5;i+=13)rect(c,a,i,2,5,stage===2?'#ffffd799':'#173d5a77');
      }
      if(pressed!==null&&stage===0){
        const aim=distance(charge);
        const hit=platforms.find(p=>Math.abs(aim-p.x)<=p.w/2);
        for(let i=1;i<14;i++){
          const t=i/14;
          rect(c,origin+(aim-origin)*t,base-4*t*(1-t)*peak,4,4,'#fffad5');
        }
        label(c,'★',aim,base-12,25,hit?'#194969':'#bf3637');
      }
      art.actor(c,'player',x-scroll,y-lift,1.9,Math.min(1,charge/380));
      rect(c,0,219,320,41,'#132d45');
      rect(c,16,225,288,9,'#465f78');rect(c,16,225,288*Math.min(1,charge/1250),9,'#ffca42');
      label(c,flight?'起跳！':pressed===null?'按住这里或画面蓄力':'松手起跳　'+Math.min(100,Math.floor(charge/12.5))+'%',160,248,14,'#fff3d0');
    }
    return {frame,leaveWarning:()=>flight?'本次跳跃还未落稳，切换后需要重跳。已完成的跳跃会保留。':'',pause(){cancel();last=0}};
  }
  function match({area,r,status,save,finish}){
    function round(text){
      const second=r.picks.length>=4;
      const left=second?[4,5,6]:[0,1,2,3],right=second?[9,6,4,10,5]:[2,7,3,0,8,1];
      const answered=id=>r.picks.includes(id);
      const reply=id=>id<7?risks[id][1]:distractions[id-7][0];
      const column=(side,ids)=>`<div>${ids.map(id=>`<button data-${side}="${id}" ${answered(id)?'disabled':''}>${side==='left'?risks[id][0]:reply(id)}</button>`).join('')}</div>`;
      // The columns have unequal row counts. Equal grid tracks keep the wire ends on button centers.
      area.innerHTML=`<div class="wires">${column('left',left)}${column('right',right)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${left.map((id,i)=>{
            if(!answered(id))return '';
            const a=(i+.5)*100/left.length,b=(right.indexOf(id)+.5)*100/right.length,x=42+4*i;
            return `<polyline points="36,${a} ${x},${a} ${x},${b} 62,${b}" stroke="${['#ffc458','#72f5cb','#ff907d','#87daff'][i]}" stroke-width="1.3" fill="none"/>`;
          }).join('')}
        </svg></div>`;
      let selected;
      const update=message=>status(`第 ${second?2:1} 轮 · ${r.picks.length}/7`,`误选 ${r.errors}`,message);
      update(text||'一对 +10 分，误选 −2 分，可以再选。');
      const buttons=area.querySelectorAll('[data-left]');
      buttons.forEach(btn=>btn.onclick=()=>{
        buttons.forEach(b=>b.classList.toggle('chosen',b===btn));
        selected=+btn.dataset.left;fx('tap');update(`${risks[selected][0]}！右边哪一招能解决？`);
      });
      area.querySelectorAll('[data-right]').forEach(btn=>btn.onclick=()=>{
        if(selected===undefined){fx('miss');update('先选左边的一项突发状况。');return}
        const id=+btn.dataset.right;
        if(id!==selected){
          r.errors++;fx('miss');save();
          update(id>=7?distractions[id-7][1]:`「${reply(id)}」能应对${risks[id][0]}，但现在是${risks[selected][0]}！`);
          return;
        }
        r.picks.push(id);fx('link');
        if(r.picks.length===7){finish();return}
        save();round((r.picks.length===4?'换一组！':'')+risks[id][2]);
      });
    }
    round();
    return {};
  }
  return {has,initial,valid,passed,mount,report,jumpCount,callLimit:i=>calls[i]?.seconds};
})();
