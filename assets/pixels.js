'use strict';
// Original sprites and tile art. All coordinates are in low-resolution world pixels.
const art = (() => {
  const ink='#192c49', dark='#203f62', white='#fff6d9', pale='#cce3db',
    red='#e25444', gold='#ffbd38', wood='#b55742', green='#168975';
  let c;
  const r=(x,y,w,h,color)=>{
    c.fillStyle=color; c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  function box(x,y,w,h,color,edge=ink){
    r(x,y,w,h,edge); r(x+1,y+1,w-2,h-2,color);
  }
  function oval(x,y,w,h,color){
    for(let i=-h;i<=h;i++){
      const span=Math.round(w*Math.sqrt(1-i*i/(h*h)));
      r(x-span,y+i,span*2+1,1,color);
    }
  }
  function line(x,y,X,Y,color,size=1){
    const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
    for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,color);
  }
  function at(x,y,scale,fn){
    c.save(); c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);fn();c.restore();
  }
  const palette={x:ink,h:'#3d3852',H:'#745069',s:'#ffa467',f:'#ffd398',p:'#f77e63',
    w:white,b:'#85d1da',B:'#3177a4',t:'#138c96',r:red,R:'#ac393f',y:gold,o:wood,g:'#58c29a'};
  const sprites={
    player:[
      '      xxx    xx','    xxhhhxxxxhx','   xhHHhhhhhxx','  xhHhhhhhhhxhx',' xhhhhhhxhhhxhx',' xhhhhhxsxhhxxhx',
      ' xhxhxxfffxsffxx',' xxhxfsfffsfffx','  xsfxwxfffxwxx','  xffxxxfffxxxf','  xsppffxxffppx','   xxssfffffsx',
      '     xxxssxxx','    xbwxyxwwx','   xwwbxrxwbwx','   xbbwxrxwbxx','   xfsbwRwbxfx','    xxBBBBBxx','     xxxxxxx'
    ],
    egret:[
      '    xxxx','   xwwwwx','   xwwxwx','   xbwwsyyy','    xbwxx','     xwx','xxxxxbwx','xbwwwwxx',
      ' xbbwbx','  xxxx','   x x','   x x','  yy yy'
    ],
    boss:[
      '    xxxxxxx','   xhHhhhhhx','  xhhhhhhhhhx','  xhsssssffhx','  xfffffffffx',
      '  xxxxxfxxxxxx','  xxbwxfxbwxx','  xxxxxxxxxxx','  xfffsfsfffx','   xshhhhhfx','    xxsssxx',
      '   xxBwrwBxx','  xBBxwrwxBBx','  xBBBxrxBBBx','  xsxBBxBBxsx','   xxxxxxxx','    xBBxBBx','    xxxx xx'
    ],
    dolphin:['     xx','    xBbx','  xxxBbbxxxx',' xBBbbbbbbBBxx','xBbbbbbbxbwbBxxx','xBBBbbbbbbbbbbbBx','xBxxxBttwwwwwwxx','xBx xBBxwwwwwx',' x   xxx xxxx'],
    coin:['  xxxx',' xyyysx','xywwyysx','xywyrssx','xywyrssx','xywyrssx',' xyyysx','  xxxx'],
    umbrella:['     x','   xxxxx','  xrryyxx',' xrwwyyyrx','xrrryyyrrrx',' x x x x x','     x','     x','   x x','    xx'],
    clock:['  xxxxx',' xwwwwwx','xwwwxwwwx','xwwwxwwwx','xwwwxxwwx','xwwwwwrwx','xbwwwwwbx',' xbbwbxx','  xxxxx'],
    paper:['xxxxxxx','xwwwwwx','xwxxxwx','xwwwwwx','xwxxxwx','xwwwwwx','xbwbwbx','xxxxxxx'],
    ticket:['xxxxxxxxxxx','xyyyyyyxyyx','xyrrryyyyxx',' xryryyxyx','xyrrryyyyxx','xyyyyyyxyyx','xxxxxxxxxxx'],
    phone:[' xxxxxx','xbwwwwbx','xwttttwx','xwttttwx','xwttttwx','xwttttwx','xwttttwx','xwttttwx','xbbyybbx',' xxxxxx'],
    bag:['    xxxx','   xssssx','xxxxxxxxxxxx','xyyyyyyyyyyx','xssssssssssx','xoooxyxxooox','xrrrxssxrrrx','xoooooooooox','xxxxxxxxxxxx']
  };
  function sprite(id,x,y,scale=1){
    at(x,y,scale,()=>sprites[id].forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(palette[row[i]])r(i,j,1,1,palette[row[i]]);
    }));
  }
  function star(x,y,n,color=white){
    r(x-n,y,2*n+1,1,color);r(x,y-n,1,2*n+1,color);
    if(n>=3)r(x-1,y-1,3,3,color);
  }
  function player(x,y,s,t,walk=false,left=false,crouch=0){
    const step=walk?Math.sin(t*12):0;
    oval(x,y,7*s,Math.round(1.4*s),'#162e4b55');
    at(x,y,s,()=>{
      if(left)c.scale(-1,1);
      for(const i of [-1,1]){
        const stride=i*(3+Math.round(step*2)+Math.round(2*crouch)),lift=step*i>.2?2:0;
        line(i*2-1,-5,stride-1,-3-lift,ink,3);
        if(crouch)r(stride-2,-3,5,2,'#3177a4');
        r(stride-1,-2-lift,4,2,ink);r(stride,-2-lift,2,1,white);
      }
      const bob=Math.round(walk?Math.abs(step):Math.sin(t*3)*.6);
      if(crouch){
        c.translate(2*crouch,-crouch);
        c.scale(1+.09*crouch,1-.32*crouch);
        c.rotate(.12*crouch);
      }
      sprite('player',-8,-23-bob);
      sprite('bag',-13,-9-bob);
    });
  }
  function cloud(x,y,s){
    at(x,y,s,()=>{
      r(-26,1,53,3,'#febf96');r(-22,4,36,2,'#f69080');
      for(const [a,b,w,h] of [[-19,-1,7,3],[-11,-4,9,6],[-1,-7,10,9],[8,-3,7,6],[17,0,8,3]]){
        oval(a,b,w,h,'#ffce9f');oval(a-1,b-2,w,h,'#fff0be');
      }
      r(-27,-1,52,3,'#ffdcaa');r(-15,-5,13,2,'#ffe0ab');
    });
  }
  function sky(t,h){
    const ramp=['#1876ae','#298bc0','#36a3ce','#53bed2','#84d6d0','#b5e0ce','#ffe4ac','#ffc389','#fc9577'];
    ramp.forEach((col,i)=>r(0,Math.floor(i*h/9),216,Math.ceil(h/9)+1,col));
    for(let i=0;i<18;i++){
      const y=Math.floor(h*(i%8+1)/9);
      r((i*53+3)%216,y-2,6+i%13,2,ramp[i%8+1]);
    }
    const drift=Math.round(Math.sin(t*.16)*4);
    cloud(7+drift,h*.43,1);cloud(209+drift,h*.31,1);
    cloud(35+drift,h*.78,2);cloud(182-drift,h*.82,2);
    cloud(104+drift,h*.91,1);
    for(const [x,y] of [[18,18],[184,8],[55,13],[109,19],[160,16]]){
      line(x-3,y-1,x,y+1,dark);line(x,y+1,x+3,y-2,dark);
    }
  }
  function ocean(t,y,h){
    r(0,y,216,h,'#2d9fb2');r(0,y+4,216,h*.4,'#4ecec3');r(0,y+h*.55,216,h*.45,'#217fa3');
    r(0,y,216,1,'#fff0b3');
    for(let i=0;i<95;i++){
      const a=i*37%h, b=(i*i*3+i*13+Math.round(Math.sin(t+i)*2))%216;
      r(b,y+a,i%10+2,1,i%4?'#84e2cb':white);
      if(i%3===0)r(94+Math.sin(i*4)*a*.48,y+a,i%14+3,1,'#ffe3a5');
    }
  }
  function skyline(y){
    for(let i=0;i<33;i++){
      const h=(i*13%7+3)*2;
      r(i*7,y-h,6,h,'#596a91');r(i*7,y-h,2,h,'#f19b83');
    }
    for(const [x,h] of [[156,48],[174,55]]){
      for(let j=0;j<h;j++){
        const w=2+Math.round(Math.sin(j/h*2.2)*14);
        r(x+15-w,y-h+j,w,1,j%4?'#365e82':'#528da5');
        r(x+15-w,y-h+j,2,1,j%4?'#ffb882':'#ffe5aa');
        r(x+14,y-h+j,1,1,ink);
      }
    }
    r(0,y-2,216,3,dark);
  }
  function gateGarden(side){
    const lift=side===1?3:0;
    function leaves(x,y,size){
      oval(x,y,size,size-1,'#164943');
      oval(x,y-2,size-1,size-2,'#207059');
      oval(x-1,y-3,size-2,size-3,'#479553');
      r(x-2,y-size,3,1,'#a3c85a');r(x+2,y-3,2,1,'#78b853');
    }
    c.save();c.scale(side,1);
    oval(61,52,24,1,'#183c4777');
    r(58,24,4,27,'#563b37');line(60,39,72,29,wood,2);
    for(const [x,y,size] of [[73,37,7],[65,34,11],[55,30,11],[71,28,7],[48,23,6],[63,23,9],[55,18,8]]){
      leaves(x,y-(x<60?lift:3-lift),size);
    }
    for(const [x,y] of [[49,17],[54,12],[61,18],[69,22],[57,24],[48,27],[65,29],[73,32],[54,34]]){
      const top=y-(x<60?lift:3-lift);
      r(x,top,4,2,'#c73324');r(x+2,top-2,3,3,'#ff4f25');
      r(x-1,top-1,2,1,'#ff852c');r(x+2,top-1,1,1,gold);
    }
    r(44,41,25,1,ink);r(44,46,25,1,ink);
    for(let i=45;i<=69;i+=3)r(i,40,1,10,ink);
    box(44,48,26,5,wood,'#583a40');
    for(const [x,y,size] of [[75,45,7],[66,44,8],[58,47,6],[51,49,4],[72,49,5],[81,49,4]]){
      leaves(x,y,size);
    }
    for(const x of [54,62,64,73,79])r(x,46+x%4,2,1,x%2?'#ff8151':'#ffdc6b');
    c.restore();
  }
  function gateArt(){
    const stone='#e7a66e',shade='#945748',edge='#583a40',sun='#ffda98';
    gateGarden(-1);gateGarden(1);
    box(-45,21,91,32,stone,edge);
    for(let y=24;y<52;y+=4)r(-44,y,89,1,'#cb855e');
    box(-47,20,95,4,sun,edge);r(-44,24,89,2,shade);
    box(-24,15,49,38,stone,edge);
    for(let y=21;y<51;y+=4)r(-23,y,47,1,'#cb855e');
    const profile=[2,6,10,14,14,24,24,24,24,24,28,28,28,28,28,28,28,28,28,28];
    profile.forEach((w,y)=>{
      r(-w,y,2*w+1,1,edge);
      if(y>0)r(1-profile[y-1],y,2*profile[y-1]-1,1,sun);
      if(y>1)r(2-profile[y-2],y,2*profile[y-2]-3,1,shade);
      if(y>2)r(3-profile[y-3],y,2*profile[y-3]-5,1,stone);
    });
    for(const x of [-10,0,10])r(x,7,1,13,'#d69564');
    for(let y=9;y<20;y+=4)r(-21,y,43,1,'#d69564');
    box(-28,20,57,3,sun,edge);r(-25,21,51,1,white);
    // One pixel per stroke so the inscription also works without a Chinese system font.
    const name=[
      '.########  .#.......  ....#....  .#..#..#.',
      '.#...#...  ..#.#####  ....#....  ..#.#.#..',
      '.#.######  #.......#  ....#....  #########',
      '.#.#....#  #.......#  #########  #.......#',
      '.#.######  #.......#  ....#....  ..#####..',
      '.#.#....#  #.......#  ...#.#...  .....#...',
      '.#.######  #.......#  ...#.#...  ....#....',
      '.#..#....  #.......#  ..#...#..  #########',
      '.#.#####.  #.......#  ..#...#..  ....#....',
      '.##.#.#..  #.......#  .#.....#.  ....#....',
      '#.##.#.##  #.....###  #.......#  ..###....'
    ];
    for(const shadow of [1,0])name.forEach((row,y)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='#')r(i-21+shadow,8+y+shadow,1,1,shadow?'#703722':'#ffef40');
    });
    function portal(cx,top,w){
      [edge,sun,shade].forEach((color,i)=>{
        const radius=w+3-i;
        for(let dx=-radius;dx<=radius;dx++){
          const y=top+w-Math.round(Math.sqrt(radius*radius-dx*dx));
          r(cx+dx,y,1,53-y,color);
        }
      });
      c.save();c.beginPath();
      for(let dx=-w;dx<=w;dx++){
        const y=top+w-Math.round(Math.sqrt(w*w-dx*dx));
        c.rect(cx+dx,y,1,53-y);
      }
      c.clip();
      r(-45,21,91,32,'#9ce0ed');
      r(-44,34,89,11,'#f5c186');r(-44,33,89,3,'#cc5032');
      for(let i=-42;i<=42;i+=3)r(i,37,1,4,dark);
      box(-5,33,11,13,sun,shade);r(-2,31,5,14,'#fff1be');
      for(let i=0;i<3;i++)r(-i-1,28+i,3+2*i,1,i===2?wood:'#ed622f');
      r(-6,34,13,1,wood);
      for(let y=32;y<43;y+=3)for(const x of [-4,-1,1,3])r(x,y,1,2,dark);
      for(const x of [-38,-28,-14,-10,10,14,28,38]){
        r(x,37,2,12,edge);oval(x,39,6,6,'#224c3d');oval(x-1,37,5,4,'#5d853e');
        r(x,36,2,1,'#f86631');
      }
      r(-45,45,91,8,'#637848');
      for(const x of [-41,-24,24,41])r(x,38,2,15,shade);
      for(const x of [-32,32])r(x-8,51,17,2,'#393c53');
      for(let i=0;i<8;i++){
        r(-4-i*2,45+i,9+i*4,1,sun);r(-3-i*2,45+i,7+i*4,1,'#65607a');
        if(i%3===0)r(0,45+i,1,2,gold);
      }
      r(-11,43,22,1,'#cc3926');r(-12,49,25,1,white);
      for(let i=-11;i<=11;i+=4)r(i,49,2,1,red);
      c.restore();
    }
    portal(-32,30,8);portal(32,30,8);portal(0,25,13);
    for(const sign of [-1,1]){
      for(const a of [16,21,43]){
        const x=sign*a,y=a===43?26:23;
        box(x-2,y,5,31-(y-21),sun,shade);r(x-1,y+2,1,47-y,white);
        r(x-2,y,5,2,'#ffb54a');r(x-3,y,7,1,'#fff5ae');
        for(let j=y+5;j<48;j+=7)r(x-1,j,3,1,stone);
        box(x-3,48,7,6,'#8b6a5a',edge);r(x-3,48,7,1,sun);
      }
    }
    r(-1,21,3,5,edge);r(-2,22,5,1,ink);r(0,23,1,2,gold);
  }
  let gateTile;
  function campusGate(x,base,width=128,height=54){
    if(!gateTile){
      const scene=c;
      gateTile=document.createElement('canvas');gateTile.width=176;gateTile.height=54;
      c=gateTile.getContext('2d');c.translate(gateTile.width/2,0);gateArt();c=scene;
    }
    // The garden extends beyond the original 128-pixel frame, not into the doorway.
    const fullWidth=width*gateTile.width/128;
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(gateTile,x-fullWidth/2,base-height,fullWidth,height);c.restore();
  }
  function tree(x,y,s=1){
    at(x,y,s,()=>{
      line(-2,0,2,-16,wood,4);line(-1,-1,3,-14,'#ec9860');
      for(const [a,b] of [[-8,-15],[6,-16],[0,-23]]){
        oval(a,b,10,8,'#136464');oval(a,b-3,10,7,green);oval(a-2,b-5,7,5,'#4eb56c');
        for(let i=0;i<6;i++)r(a+i*3%11-6,b+i*5%8-8,3,2,i%2?'#ff663f':'#ffb436');
      }
    });
  }
  function palm(x,y,s,flip=false){
    at(x,y,s,()=>{
      if(flip)c.scale(-1,1);
      for(let i=0;i<40;i++){
        const dx=Math.round(i*i/120);
        r(dx,-i,6,1,dark);r(dx+3,-i,3,1,i%5?'#b36251':'#e98f66');
      }
      for(const [dx,dy,bend] of [[24,7,14],[17,-9,8],[-13,-9,6],[-24,3,11],[-16,15,9],[10,15,11]]){
        for(let i=0;i<=20;i++){
          const f=i/20, a=15+dx*f, b=-39+dy*f-bend*Math.sin(Math.PI*f);
          const w=1+Math.round(3*Math.sin(Math.PI*f));
          r(a,b,w,w+(i%3===0?3:1),dark);r(a,b,w,2,green);
        }
      }
    });
  }
  function cover(ctx,t){
    c=ctx;sky(t,201);
    oval(105,174,31,31,'#ffdb90');oval(105,174,27,27,'#fff7be');
    for(let i=0;i<4;i++)r(75,177+4*i,60,1,'#ffc989');
    skyline(201);campusGate(63,203);
    ocean(t,204,68);
    for(const [x,y] of [[37,223],[175,212]]){
      const a=x+Math.sin(t*.5)*6;
      r(a-6,y,13,2,red);r(a-4,y+2,9,1,ink);r(a,y-10,1,10,ink);
      for(let i=0;i<9;i++)r(a+1,y-9+i,Math.ceil((i+1)*.55),1,white);
    }
    palm(-18,256,1.5);palm(232,270,2,true);
    for(let i=0;i<9;i++){
      r(i*28-6,242,6,34,ink);r(i*28-5,242,4,31,'#a15348');
      r(i*28-6,240,6,3,'#f99c5b');
    }
    r(0,246,216,6,ink);r(0,247,216,2,'#e28b59');
    r(0,270,216,114,'#6e4046');
    for(let i=0;i<8;i++){
      r(0,270+i*16,216,15,i<2?'#c67552':'#975145');
      r(0,270+i*16,216,2,i<2?'#ffb465':'#ce7754');
      for(let j=0;j<4;j++){
        const x=j*63+(i%2?0:28);
        r(x,270+i*16,2,16,'#743f48');r(x+7,275+i*16,22,1,'#8d4e45');r(x+4,280+i*16,2,2,'#703d43');
      }
    }
    player(103,278,4,t,true);
    sprite('egret',143,248+Math.sin(t*3),2);
    for(const [i,x,y] of [[0,42,222],[1,160,186],[2,120,151]]){
      c.save(); c.translate(x+Math.sin(t+i)*4,y+Math.cos(t+i)*5); c.rotate(.35*Math.cos(t+i));
      sprite('paper',-6,-8,2); c.restore();
    }
    for(const [i,x,y] of [[0,34,80],[1,174,53],[2,65,199],[3,143,228],[4,180,262],[5,30,260]]){
      star(x,y,Math.sin(t*3+i)>0?3:1);
    }
  }
  function plant(x,y){
    box(x-5,y-9,11,10,'#ff8a57');box(x-7,y-11,15,4,white);
    for(let i=-2;i<=2;i++)line(x-1,y-11,x+i*4-1,y-24+Math.abs(i)*3,i%2?green:'#3abe76',3);
  }
  function desk(x,y,id,fixed){
    r(x-24,y-10,49,12,'#53343d66');
    box(x-22,y-18,46,18,wood);r(x-17,y-7,36,7,dark);
    box(x-24,y-24,50,14,'#ffbd71');r(x-22,y-23,46,3,white);
    if(id===1){
      box(x-10,y-36,22,19,'#97afc6');box(x-8,y-42,18,12,white);
      r(x-7,y-25,16,3,ink);sprite('paper',x-2,y-23);
    }else{
      box(x-9,y-28,19,10,ink);
      box(x-13,y-38,27,16,fixed?'#73d89d':'#75c4d5');r(x-10,y-34,10,2,white);
      r(x-10,y-30,16,1,white);box(x-8,y-18,16,4,pale);
      sprite(id===0?'coin':'phone',x+15,y-26);
    }
    if(fixed){sprite('ticket',x-17,y-28);star(x+19,y-36,3,gold)}
  }
  function office(t,showBoss=true){
    r(0,0,216,200,'#c18670');
    for(let y=52;y<200;y+=12){
      r(0,y,216,11,(y/12|0)%2?'#f4ba86':'#faca97');
      for(let x=(y%24?y:1)%37;x<216;x+=44){
        r(x,y,1,11,'#db9674');r(x+3,y+4,12,1,'#efac7d');
      }
    }
    r(0,0,216,50,'#8ca8ad');r(0,0,216,38,'#ffe1aa');r(0,48,216,4,dark);
    for(let i=0;i<3;i++){
      const x=i*69+6;
      box(x,2,65,36,'#ffa581');
      for(let j=0;j<8;j++){
        const h=6+j*17%13;
        r(x+1+j*8,37-h,7,h,'#77869b');r(x+3+j*8,38-h,2,2,white);
      }
      r(x+31,3,2,34,dark);r(x,10,64,2,dark);r(x-1,36,67,3,dark);
    }
    box(1,112,95,72,'#58a5a7','#237382');box(5,116,87,64,'#39869a','#87c5af');
    for(let i=0;i<5;i++)r(10,121+i*13,77,2,'#519bac');
    if(showBoss)sprite('boss',100,33);
    for(const [x,y] of [[27,123],[75,166]]){
      box(x-6,y-6,17,13,'#dc9859');r(x-4,y-5,13,3,'#ffda8f');
      r(x,y-5,3,11,'#ffeeb6');r(x+5,y,4,2,ink);
    }
    r(116,195,40,3,'#b57d63');
    plant(13,55);plant(205,54);plant(14,193);plant(203,191);
    r(0,197,216,3,dark);
  }
  const spots=[[45,94],[165,94],[161,165]];
  function controlRoom(t){
    r(0,0,216,200,'#132a49');
    for(let y=52;y<200;y+=16)for(let x=0;x<216;x+=18)r(x,y,17,15,(x+y)%5?'#30536a':'#2b4b65');
    for(let i=0;i<3;i++){
      const x=4+70*i;
      box(x,3,67,39,'#10626c');
      for(let j=0;j<10;j++){
        const h=8+Math.round(10*(1+Math.sin(t*2+j+i)));
        r(x+5+j*6,37-h,4,h,j%4?'#59d4ae':'#ffd277');
      }
    }
    for(let i=0;i<16;i++)r(9+i*13,45,7,2,i%3?'#6fd6cd':gold);
    for(let y of [104,175]){
      r(0,y,216,2,'#579b9e');for(let x=0;x<216;x+=9)r(x,y,4,2,gold);
    }
    box(11,127,54,39,'#172b48');
    for(let i=0;i<6;i++){
      r(16+8*i,131,2,30,'#789baf');box(14+8*i,132+i*13%22,6,5,i%2?red:white);
    }
    sprite('boss',100,33);plant(203,191);plant(12,191);
  }
  function campusLine(t){
    r(0,0,216,200,'#f5bd85');r(0,0,216,52,'#ed906c');
    oval(47,24,17,17,'#ffdf87');cloud(174,21,1);skyline(51);
    for(let x=0;x<216;x+=14)r(x,52,1,123,'#e5a774');
    for(let y=54;y<174;y+=12)r(0,y,216,1,'#e5a774');
    campusGate(107,54);
    for(const x of [6,54,155,204]){
      box(x,17,6,45,'#80555b');r(x+1,23,2,30,'#ffd681');
    }
    for(const x of [2,151]){
      box(x,8,63,10,'#ac3948');r(x+3,10,57,3,'#ffc07d');
      for(let i=0;i<3;i++)box(x+1+i*20,19,20,5,white);
    }
    box(14,15,37,18,dark);sprite('clock',22,14,2);
    for(let x=0;x<216;x+=9)r(x,170,6,4,gold);
    for(let y of [124,147]){box(10,y,54,7,wood);r(15,y+7,3,3,dark);r(57,y+7,3,3,dark)}
    tram(t);sprite('egret',99,54);
  }
  function tram(t){
    for(let i=0;i<19;i++)r(10+i*11,180,5,17,wood);
    for(let y of [182,192])r(0,y,216,3,dark);
    const x=Math.floor(220-(t*17)%324);
    at(x,174,1,()=>{
      for(const a of [5,31,54,82])oval(a,16,4,4,ink);
      for(const a of [0,47]){
        box(a,-1,44,18,white);r(a+1,11,42,4,red);
        for(let i=0;i<4;i++)box(a+3+10*i,1,8,8,'#71c8ca');
        r(a+1,-3,42,3,ink);r(a+3,-3,38,1,red);
      }
      r(43,10,4,3,ink);r(0,11,3,3,gold);
    });
  }
  function pond(t){
    oval(49,151,31,18,'#ffe094');oval(49,150,29,16,'#227d98');oval(49,152,28,14,'#42b8bf');
    for(let i=0;i<15;i++)r(27+i*7%39+Math.sin(t+i)*1.5,144+i*11%15,5,1,'#9eeddb');
    for(const x of [39,52]){
      oval(x,151,6,3,white);r(x+3,146,3,6,white);r(x+3,145,6,4,ink);
      line(x+3,145,x+6,150,ink);r(x+8,147,3,1,gold);
    }
  }
  function stage(t,lights,costume){
    r(0,0,216,200,'#3f3967');
    for(let i=0;i<70;i++)r(i*67%216,i*23%193,2,2,i%2?'#ffc764':'#f58975');
    box(18,12,180,94,ink);box(26,17,164,75,'#394275');
    for(let i=0;i<6;i++){
      const x=i*30+33;
      if(lights.includes(i%3))line(x,16,x+Math.sin(t*2+i)*23,85,i%2?'#ce69b9':'#41a0ae',7);
      box(x-3,14,11,8,lights.includes(i%3)?gold:dark);r(x-1,19,7,2,white);
    }
    for(const x of [20,175]){
      box(x,50,22,43,dark);
      for(let j=0;j<2;j++){oval(x+11,61+j*19,8,8,ink);oval(x+11,61+j*19,4,4,'#706799')}
    }
    if(costume)player(108,91,2,t,true);
    sprite('dolphin',85,40+Math.sin(t*3)*3,3);
    for(const [i,x] of [61,103,148].entries()){
      if(lights.includes(i))star(x,28+Math.cos(t*3+i)*6,4,gold);
    }
    for(let i=0;i<3;i++)r(14-i*3,94+i*5,188+i*6,4,'#ea775d');
    for(let i=0;i<15;i++){
      const x=i%2?i*5-8:224-i*5;
      oval(x,137+i*4,9,9,ink);r(x-9,144+i*4,18,36,dark);
    }
    sprite('egret',118,126,2);
  }
  function station(t){
    sky(t,76);skyline(76);ocean(t,78,29);
    r(0,104,216,96,'#f7c888');
    for(let i=0;i<6;i++)r(0,108+i*16,216,1,'#da9866');
    r(0,69,216,48,dark);
    for(let i=0;i<10;i++)r((i*28+Math.floor(t*12))%270-28,93,16,2,white);
    r(0,114,216,4,gold);
    palm(2,118,1);tree(205,124);
    box(49,70,4,52,white);box(35,60,32,23,green);
    r(40,65,22,9,white);r(43,67,16,4,dark);
    for(const x of [42,58])r(x,74,3,4,ink);
    for(const x of [114,167]){oval(x,106,7,7,ink);oval(x,106,3,3,pale)}
    box(98,72,87,34,'#f77841');r(99,71,84,4,gold);r(99,94,85,5,white);
    for(let i=0;i<5;i++){box(103+i*16,77,14,15,'#7be2d5');r(105+i*16,78,8,2,white)}
    box(151,77,12,28,'#467995');r(168,98,12,5,gold);
    sprite('paper',35,152);sprite('egret',178,154);
  }
  function map(ctx,t,chapter,done,hero,aim,lights,costume,commute){
    c=ctx;
    if(commute){
      station(t);player(hero.x,hero.y,1,t,Boolean(aim),hero.left);return;
    }
    const room=chapter===0||chapter===3;
    if(chapter===0)office(t);
    else if(chapter===3)controlRoom(t);
    else if(chapter===2)campusLine(t);
    else if(chapter===4)stage(t,lights,costume);
    else{
      sky(t,36);ocean(t,36,23);campusGate(107,53);
      r(0,52,216,148,'#5ec089');
      for(let i=0;i<75;i++)r(7+i*37%205,53+i*29%147,3,2,i%3?'#43a876':'#fae590');
      for(const [x,y,w,h] of [[87,51,39,149],[0,96,216,24],[73,140,116,27]]){
        r(x,y,w,h,'#f5d095');for(let i=0;i<w;i+=12)r(x+i,y,1,h,'#eabe85');
      }
      tree(15,58);tree(200,62);tree(12,162);tree(202,194);
      pond(t);
      sprite('egret',99,54);
    }
    if(chapter!==4)spots.forEach(([x,y],i)=>{
      if(room){
        desk(x,y,i,done.includes(i));
        if(i===1)sprite('clock',x-9,y-35,2);
        if(i===2)sprite('phone',x-9,y-37,2);
      }
      else{
        box(x-19,y-24,39,24,wood);box(x-17,y-22,35,18,'#fde4a0');r(x-21,y-26,43,5,dark);
        sprite(chapter===1?['coin','clock','umbrella'][i]:['ticket','player','paper'][i],x-10,y-21,i===1&&chapter===2?1:2);
        if(i===2&&chapter===2){
          box(x-11,y-19,23,15,dark);r(x-8,y-21,8,3,ink);
          oval(x,y-12,6,6,white);oval(x,y-12,4,4,ink);r(x+7,y-17,2,2,gold);
        }
        if(i===2)sprite('player',x+20,y-21);
      }
      if(!done.includes(i))star(x-24,y-29,Math.sin(t*4+i)>0?3:2);
    });
    if(aim){
      oval(aim.x,aim.y,6,3,white);oval(aim.x,aim.y,4,2,'#ff9540');
    }
    player(hero.x,hero.y,1,t,Boolean(aim),hero.left);
    if(chapter===4)for(let i=0;i<24;i++)r((i*61+Math.sin(t+i)*5)%216,(t*28+i*15)%200,2,3,i%2?gold:'#52ded0');
  }
  const landmarks=['bag','egret','ticket','clock','dolphin'];
  function journey(ctx,chapter,t,progress){
    c=ctx;
    sky(t,64);ocean(t,63,137);
    oval(103,120,105,65,'#ffda91');oval(103,119,101,61,'#55b783');
    campusGate(108,64);palm(5,88,.8);tree(169,142);tree(64,169);
    const stops=[[-10,157],[33,141],[65,90],[112,124],[153,81],[194,111]];
    for(let i=1;i<stops.length;i++){
      const [a,b]=stops[i-1],[x,y]=stops[i];
      line(a-3,b-3,x-3,y-3,ink,7);
      line(a-2,b-2,x-2,y-2,i<=chapter+1?'#ffcf54':'#ffe8b4',5);
      oval(x,y,7,7,ink);oval(x,y,5,5,i<=chapter+1?gold:white);
      sprite(landmarks[i-1],x-7,y-21);
    }
    const [a,b]=stops[chapter],[x,y]=stops[chapter+1];
    player(a+(x-a)*progress,b+(y-b)*progress,1.4,t,progress<1);
    for(let i=0;i<5;i++)r(77+13*i,189,10,4,i<=chapter?gold:dark);
  }
  function runner(ctx,x,y,t,slide){
    c=ctx;
    at(x,y,1.9,()=>{
      if(slide){
        r(-9,-3,20,3,ink);r(6,-5,7,3,'#3177a4');r(12,-6,3,5,ink);
        c.translate(-6,-1);c.rotate(-.93);c.scale(.82,.72);
      }else{
        for(const side of [-1,1]){
          const foot=side*Math.round(3+Math.sin(t*17)*4);
          line(side,-6,foot,-3,ink,3);r(foot,-2,5,2,ink);r(foot+1,-2,3,1,white);
        }
      }
      sprite('player',-7,-23);
      box(-12,-15,8,12,'#e76a42');box(-13,-10,8,6,gold);r(-11,-9,4,1,white);
      r(-4,-10,2,4,wood);
    });
  }
  function classmate(id,x,y,s){
    const hair=['#3c3048','#784636','#283a54','#a95537','#342941'][id%5];
    const coat=['#28779a','#e06345','#19795f','#7053a0','#bb4361','#be7c1d'][Math.floor(id/5)];
    at(x,y,s,()=>{
      r(3,18,4,4,ink);r(9,18,4,4,ink);box(2,11,12,9,coat);
      r(1,14,2,4,coat);r(13,14,2,4,coat);r(0,17,3,2,'#ffbc86');r(13,17,3,2,'#ffbc86');
      r(6,12,4,2,white);
      if(id%2)r(7,14,2,5,white);else r(3,16,10,1,white);
      box(2,2,12,11,'#ffd59b');r(2,2,12,3,hair);r(4,1,8,2,hair);
      r(1,4,2,5,hair);r(13,4,2,5,hair);
      switch(id%5){
        case 0:r(3,4,7,2,hair);r(3,5,3,2,hair);break;
        case 1:r(0,5,3,9,hair);r(13,5,3,9,hair);r(10,4,3,3,hair);break;
        case 2:r(5,0,4,3,hair);r(10,0,2,3,hair);r(3,4,10,2,hair);break;
        case 3:r(0,2,4,4,hair);r(12,2,4,4,hair);r(5,4,6,2,hair);break;
        case 4:r(2,3,12,3,coat);r(7,5,9,1,white);break;
      }
      r(5,7,2,2,ink);r(10,7,2,2,ink);r(7,10,3,1,wood);
      if(id%3===0){r(4,6,9,1,ink);r(4,9,4,1,ink);r(9,9,4,1,ink)}
    });
  }
  function student(id){
    const canvas=document.createElement('canvas');canvas.width=16;canvas.height=22;
    c=canvas.getContext('2d');classmate(id,0,0,1);return canvas;
  }
  function graduation(ids){
    const canvas=document.createElement('canvas');
    canvas.width=1200;canvas.height=720;canvas.className='class-photo';
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label','厦大 MEM 毕业合影 · 三十位同学');
    c=canvas.getContext('2d');c.scale(4,4);
    r(0,0,300,180,'#83dadd');cloud(27,24,1.5);cloud(268,29,1.5);
    tree(18,65,1.5);tree(282,65,1.5);campusGate(150,49,132,48);
    c.textAlign='center';c.font='bold 12px sans-serif';
    for(const [x,title] of [[47,'厦大 MEM'],[253,'毕业合影']]){
      box(x-36,21,72,21,'#a13f38');r(x-34,23,68,1,gold);
      c.fillStyle=white;c.fillText(title,x,36);
    }
    for(let row=0;row<3;row++){
      const top=49+38*row;
      r(0,top,300,38,['#a5efcc','#ffdc88','#d6c1fd'][row]);
      r(0,top+34,300,5,dark);
      for(let i=0;i<10;i++)classmate(ids[row*10+i],8+i*29,top+1,1.5);
    }
    r(0,163,300,17,ink);c.fillStyle=white;c.font='bold 10px sans-serif';
    c.fillText('凤凰花开　·　我们毕业啦！',150,175);
    return canvas;
  }
  function portrait(ctx,id){
    c=ctx;c.clearRect(0,0,32,32);
    if(id==='白鹭')sprite('egret',3,3,2);
    else if(id==='海豚')sprite('dolphin',0,6,2);
    else if(id==='老板')sprite('boss',0,1,2);
    else if(id==='财务')sprite('coin',4,4,3);
    else if(id==='厦大 MEM 学长'){
      sprite('player',0,2,2);box(3,2,26,6,green);r(12,0,11,2,ink);r(25,6,2,7,gold);
      r(5,17,22,2,ink);box(6,16,8,6,pale);box(17,16,8,6,pale);
    }
    else if(id==='实习生'){
      sprite('player',0,2,2);box(5,1,21,7,red);box(0,6,26,4,'#ff9866');
      r(13,3,5,3,white);r(2,17,3,7,gold);
    }
    else sprite('player',0,1,2);
  }
  function waterfront(ctx,night,offset){
    c=ctx;
    at(0,0,1.5,()=>{
      const colors=night?['#182e59','#324c7a','#64598b','#ad79a3']:['#ff9172','#ffaa76','#ffc483','#ffe5b1'];
      colors.forEach((color,i)=>r(0,i*30,216,30,color));
      if(night){
        for(let i=0;i<32;i++)star(i*83%215,i*53%83,1,i%2?gold:pale);
        oval(28,24,12,12,white);oval(32,20,10,10,colors[0]);
        skyline(116);
        for(let i=0;i<28;i++)r(i*53%215,109+i%5,2,2,gold);
      }else{
        oval(37,54,20,20,'#fff3be');cloud(66,51,1);cloud(163,32,1);
        tree(27,115,1.3);tree(200,115,1);campusGate(108,116);
      }
      ocean(offset,116,60);
      if(night)r(0,116,216,60,'#18265788');
    });
  }
  function showDolphin(x,y,scale,angle){
    at(x,y,scale,()=>{
      const blue='#398ad0',aqua='#83e3ee';
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        for(let i=0;i<8;i++){
          r(6+i,3+Math.floor(i/2),5-Math.floor(i/2),4,ink);
          r(7+i,4+Math.floor(i/2),4-Math.floor(i/2),2,i<4?aqua:blue);
        }
        c.restore();
      }
      oval(0,5,8,5,ink);oval(0,5,7,4,blue);oval(0,6,5,3,white);
      c.rotate(angle);
      oval(0,-3,9,8,ink);oval(0,-3,8,7,blue);oval(0,-4,8,6,aqua);
      oval(0,0,6,3,white);
      r(-2,-13,5,6,ink);r(-1,-12,3,6,pale);
      r(-2,-10,5,4,aqua);r(-1,-13,3,1,white);
      for(const i of [-5,5]){
        r(i-1,-6,3,4,ink);r(i,-6,1,2,white);r(i-1,-2,3,1,'#ff9e86');
      }
      r(-3,-2,1,2,ink);r(3,-2,1,2,ink);r(-2,0,5,1,ink);
    });
  }
  function actor(ctx,id,x,y,scale,pose=0){
    c=ctx;
    if(id==='player')return player(x,y,scale,0,false,false,pose);
    if(id==='dolphin')return showDolphin(x,y,scale,pose);
    at(x,y,scale,()=>{
      r(-10,1,7,1,ink);r(-9,3,6,1,ink);
      oval(-2,1,5,3,ink);oval(-2,1,4,2,white);
      box(1,-4,4,7,pale);box(1,-6,7,6,white);
      r(5,-4,1,2,ink);r(7,-3,5,2,ink);r(7,-3,4,1,gold);
      c.scale(1,pose?1:-1);
      for(let i=0;i<6;i++)r(-8+i,i-6,i+3,2,ink);
      for(let i=1;i<6;i++)r(-7+i,i-6,i+1,1,i<3?pale:white);
    });
  }
  function miniRoute(ctx,act,p){
    c=ctx;c.clearRect(0,0,128,32);
    r(9,26,108,2,'#5d758e');r(9,26,(act-1+p)*27,2,gold);
    landmarks.forEach((id,i)=>{
      const x=9+i*27;
      oval(x,27,3,3,i<act||i===act&&p===1?gold:'#708ca6');
      if(i!==act-1&&i!==act)sprite(id,x-5,10);
    });
    player(9+(act-1+p)*27,24,1,p*1.5,p<1);
  }

  // The film canvas extends above and below the action to frame both tall and short phones.
  const ease=v=>{const n=Math.min(1,Math.max(0,v));return n*n*(3-2*n)};
  function caption(text,x,y,size,color=ink){
    c.fillStyle=color;c.textAlign='center';c.font=`bold ${size}px "Microsoft YaHei",sans-serif`;
    c.fillText(text,x,y);
  }
  function stars(t){
    ['#111834','#1e2853','#344477','#595b98','#a16c99','#ffac82'].forEach((col,i)=>r(0,i*60-60,216,60,col));
    for(let i=0;i<75;i++){
      const x=(i*73+i*i*13+17)%216,y=(i*43+i*i*7)%254-60;
      if(i%9===0)star(x,y,Math.sin(t+i)>0?2:1,gold);
      else r(x,y,1,1,i%4?'#c9dcff':white);
    }
  }
  function petals(p){
    for(let i=0;i<24;i++){
      const x=(i*61+Math.sin(i+p*6)*14+240-p*65)%240-10;
      const y=(i*47+160*p)%310-35;
      r(x,y,i%3+2,2,i%3?'#ff653e':gold);r(x+1,y+2,1,1,'#f04747');
    }
  }
  function badge(x,y){
    line(x-4,y-7,x,y,red,2);line(x+4,y-7,x,y,red,2);
    box(x-4,y,10,12,white);r(x-3,y+1,8,3,'#298e9d');r(x-1,y+5,4,3,gold);r(x-2,y+9,6,1,dark);
  }
  function flying(x,y,t,left=false){
    at(x,y,1,()=>{
      if(left)c.scale(-1,1);
      actor(c,'egret',0,0,3,Math.sin(t*25)>0);
      badge(7,11+Math.sin(t*12)*2);
    });
  }
  function bedroom(id,p){
    const worry=id==='insomnia',wings=id==='wings',dawn=id==='dawn',warm=id==='sleep'||dawn;
    const turn=worry?Math.sin(p*12):0,asleep=id==='sleep'&&p>.28||wings||dawn&&p<.38;
    const lift=wings?ease(p*1.5):0;
    r(0,-60,216,360,dawn?'#ffddaa':warm?'#925562':'#36456f');
    for(let x=0;x<216;x+=12)r(x,-60,2,360,'#251e451b');
    box(18,-26,128,113,warm?'#edaa6c':'#8186b0');
    c.save();c.beginPath();c.rect(24,-20,116,100);c.clip();
    stars(p*4);oval(100,20,14,14,white);oval(94,15,13,13,'#1e2853');
    if(dawn||wings){
      c.globalAlpha=ease(p*2.5);
      at(0,-20,1,()=>sky(p,102));oval(99,66-45*ease(p*1.8),13,13,'#fff2ac');
      c.globalAlpha=1;
    }
    skyline(80);c.restore();
    r(80,-20,4,100,ink);r(24,39,116,4,ink);
    for(const side of [-1,1])for(let j=0;j<7;j++){
      const x=82+side*(51+j*4-10*(1-ease((p-.12)*1.8)*(dawn?1:0)));
      r(x,-32,5,126-j%3*3,warm?['#ad4256','#de655d'][j%2]:['#493f78','#625694'][j%2]);
    }
    r(9,-32,146,4,ink);r(11,-31,142,1,gold);
    oval(179,41,23,23,ink);oval(179,41,20,20,white);
    for(let i=0;i<12;i++)r(178+Math.sin(i*Math.PI/6)*17,40+Math.cos(i*Math.PI/6)*17,2,2,dark);
    const hour=(worry?11+6*p:wings?5:dawn?8:11)*Math.PI/6;
    for(const [a,len,col] of [[hour,10,ink],[worry?p*12*Math.PI:p*.3,15,red]]){
      line(178,40,178+Math.sin(a)*len,40-Math.cos(a)*len,col,2);
    }
    r(0,185,216,115,warm?'#a35746':'#423c5c');
    for(let j=0;j<6;j++)r(0,190+j*21,216,2,'#382942');
    box(46,91,156,167,'#834556');box(51,96,146,90,'#cf7c59');
    box(43,127,162,122,warm?'#ffd594':'#98b2d6');
    box(67,104,109,57,warm?'#ffedc4':'#dae5f4');r(73,154,98,5,'#b5a4ba');
    const hx=120+Math.round(turn*11),hy=106-12*(dawn?ease((p-.35)*3):0);
    const morph=wings?ease((p-.3)*3.6):0;
    if(wings){
      const span=50*Math.sin(Math.PI*lift);
      for(const sign of [-1,1])for(let i=0;i<4;i++){
        line(hx,hy+30-lift*54,hx+sign*(18+span-3*i),hy+10-span+i*7,'#fff7ce99',4);
      }
    }
    if(morph<1)at(hx,hy-lift*54,4,()=>{
      c.globalAlpha=1-morph;
      if(turn<-.4)c.scale(-1,1);
      sprite('player',-8,0);
      if(asleep){
        for(const x of [-4,3]){r(x,8,3,2,'#ffd398');r(x,9,3,1,ink)}
      }else if(worry){r(-4,7,3,1,wood);r(3,7,3,1,wood)}
    });
    const y=157+Math.round(Math.sin(p*(worry?19:6))*3);
    box(42,y,164,95,warm?'#ec8b59':'#4971a3');
    r(44,y+2,160,10,warm?'#ffd788':'#98cde0');r(44,y+12,160,2,ink);
    for(let i=0;i<7;i++){
      r(53+22*i,y+15,5,73,'#fff8c822');
      for(let j=0;j<3;j++)star(56+22*i,y+26+j*23,2,warm?'#ffd07b':'#89b3dd');
    }
    box(1,163,40,65,'#a55f50');box(3,169,36,23,'#e59160');r(17,178,9,3,ink);
    const buzz=worry&&(p<.17||p>.74&&p<.9);
    if(warm&&(dawn||p>.25))box(7,156,28,7,dark);
    else{
      const x=11+Math.round(2*Math.sin(p*95)*(buzz?1:0));
      if(buzz)oval(x+12,146,23,22,'#ffd57d66');
      at(x+12,162,1,()=>{
        if(warm)c.rotate(ease((p-.08)*6)*1.2);
        sprite('phone',-12,-30,3);r(-7,-24,14,16,buzz?white:'#92e2d7');
      });
      if(worry){oval(x+19,134,6,6,red);caption('!',x+19,137,9,white)}
    }
    if(!dawn)r(0,-60,216,360,warm?'#26133655':'#14204e38');
    if(worry){
      for(const [i,name] of ['coin','clock','phone'].entries()){
        const x=60+i*48,y=77+Math.sin(p*9+i*2)*6;
        oval(x,y,16,16,ink);oval(x,y,14,14,'#fff0cb');sprite(name,x-8,y-10,2);
        if(i<2)line(x+15,y,x+31,76+Math.cos(p*8)*7,'#ff7962',2);
      }
      at(13,3+5*(1-ease(p*10)),1,()=>{
        box(0,0,137,35,white);sprite('boss',5,7);
        caption(p<.74?'顺便再加个烟花！':'在吗？睡了吗？',78,22,12);
      });
    }else if(wings){
      for(let i=0;i<26;i++){
        const a=i*2.4+p*4,rad=(i%9)*6+18;
        star(118+Math.sin(a)*rad,122-lift*53+Math.cos(a)*rad,morph>0?2:1,white);
      }
      if(morph<.5)badge(120,155-78*lift);
      if(morph>0){
        c.globalAlpha=morph;
        flying(118+ease((p-.58)*2.5)*60,128-59*lift,p);
        c.globalAlpha=1;
      }
    }else if(!dawn&&asleep){
      r(0,-60,216,360,`rgba(26,22,67,${.28*ease((p-.22)*5)})`);
      for(let j=0;j<3;j++)caption('z',158+j*12,113-j*14+Math.sin(5*p+j)*4,10+j*3,white);
    }else if(dawn){
      r(0,-60,216,360,`rgba(255,214,118,${.23*p})`);
      for(let i=0;i<6;i++)star(37+i*30,87+Math.sin(i+p*7)*9,2,white);
    }
  }
  function redHall(x,base){
    at(x,base,1,()=>{
      box(-79,-47,158,47,'#f4c490');
      for(let k=-72;k<75;k+=12){
        for(const y of [-40,-21]){
          box(k,y,8,14,'#699aa9');r(k+1,y+1,1,10,white);r(k+1,y+5,6,1,ink);
        }
      }
      for(let j=0;j<12;j++)r(-72-j,-58+j,144+2*j,2,j%3?'#d74b38':'#fa8150');
      box(-15,-75,31,75,'#ffe2b2');
      for(const dx of [-10,-2,6]){box(dx,-64,5,44,dark);r(dx,-60,2,35,'#639899')}
      box(-6,-16,13,16,wood);
      for(let j=0;j<18;j++)r(-4-j,-93+j,9+2*j,2,j%4?'#bf3b36':'#ff844e');
      r(-2,-102,4,10,wood);r(-1,-102,1,8,gold);
    });
  }
  function campusFlight(id,p){
    const gate=id==='gate',dx=gate?Math.round(54-108*p):Math.round(20*Math.cos(p*4));
    at(0,-60,1,()=>sky(6*p,192));
    oval(153+dx*.4,24,26,26,'#fff09f');cloud(187-50*p,48,1);
    redHall(124+dx*.6,133);
    for(let i=-1;i<8;i++)tree(i*41+dx,142,1.3+i%3*.25);
    if(gate){
      r(0,141,216,160,'#75be7c');
      for(let j=0;j<161;j++)r(88+dx-j*.5,141+j,38+j,1,'#edb674');
      campusGate(108+dx,156,174,74);
      for(const x of [-15,213])tree(x+dx*1.7,235,2.8);
      flying(32+p*138,65-33*Math.sin(Math.PI*p),p);
    }else{
      ocean(p,142,158);
      c.save();c.globalAlpha=.38;c.translate(0,214);c.scale(1,-.5);
      c.drawImage(c.canvas,0,91,216,111,0,31,216,111);c.restore();
      r(0,201,216,100,'#77c897');r(0,201,216,4,'#f9d796');
      tree(-1,214,2);tree(218,230,2.2);
      box(10,181,51,18,wood);caption('芙蓉湖',35,194,11,white);
      const u=ease(p/.76),x=153+33*Math.sin(u*4.7)-40*u,y=39+137*u-18*Math.sin(6*u);
      const landed=ease((p-.68)*7);
      if(landed<1){
        c.save();c.globalAlpha=.33;c.translate(x,198);c.scale(1,-.48);
        if(p>.61)player(0,0,2,p);
        else flying(0,17,p,p>.27);
        c.restore();
        c.globalAlpha=1-landed;flying(x,y,p,p>.27);c.globalAlpha=1;
      }
      if(landed>0){
        c.globalAlpha=landed;player(80,211,2,p);badge(83,194);c.globalAlpha=1;
      }
      for(let j=0;j<14;j++){
        const a=j*2+p*8;
        if(p>.65&&p<.9)star(80+Math.sin(a)*34,181+Math.cos(a)*32,2);
      }
      at(150,182+Math.sin(p*8),2,()=>{
        c.scale(-1,1);sprite('egret',-6,0);
        for(let i=2;i>=0;i--)sprite('paper',4+i,4+i);
      });
    }
    petals(p);
  }
  function mortarboard(x,y,s){
    at(x,y,s,()=>{
      box(-8,0,17,6,dark);
      for(let j=-4;j<=4;j++){const w=14-Math.abs(j)*3;r(-w,j,2*w+1,1,ink)}
      r(0,0,10,1,gold);r(9,0,1,7,gold);r(8,6,3,3,red);
    });
  }
  function school(id,p){
    if(id==='depart'&&p<.25){
      school('study',.8-.6*ease(p*4));
      return;
    }
    if(id==='wish'){
      at(0,-60,1,()=>sky(3*p,195));
      r(0,134,216,166,'#67c48a');campusGate(108,136,156,66);
      for(const x of [7,208])tree(x,171,2.1);
      for(const [i,x] of [20,57,159,196].entries())classmate(6*i,x-16,161,2);
      player(108,202,3,p);
      for(const [i,x] of [39,108,172].entries()){
        const u=ease((p-.05*i)*1.3);
        mortarboard(x+8*Math.sin(u*5),134-103*Math.sin(u*2.7),1.45);
      }
      petals(p);return;
    }
    const study=id==='study',classroom=id==='classroom';
    r(0,-60,216,360,study?'#29345c':'#ffd094');
    if(study)stars(p*3);
    else{
      at(0,-60,1,()=>sky(p,166));
      tree(16,123,2.8);tree(204,130,3);
      if(classroom)for(const x of [0,70,142,210])r(x,-60,6,185,wood);
    }
    r(0,109,216,191,'#b9664b');
    if(classroom){
      box(16,3,184,112,wood);box(20,7,176,104,'#175759');
      caption('厦大 MEM  ·  项目排期',108,26,12,white);
      for(let i=0;i<3;i++){
        caption(['搭台','彩排','宣传'][i],49,52+20*i,10,pale);
        r(69,43+20*i,111,11,'#0a4248');
        r(69+(i===1?54:0),43+20*i,Math.max(1,Math.round([51,42,80][i]*ease(p*3-i*.55))),11,[gold,'#ff9569','#81e4b2'][i]);
      }
      classmate(13,31,138,2);classmate(16,150,136,2);
      player(106,178,3,p);
      line(116,157,135+24*Math.sin(p*4),79+17*Math.cos(p*4),white,2);
      desk(108,212,0,true);
    }else if(study){
      box(17,12,80,82,white);r(18,13,78,19,red);caption('备考计划',57,27,11,white);
      for(let i=0;i<20;i++){
        const x=24+i%5*14,y=40+Math.floor(i/5)*13;
        r(x,y,9,9,'#b4dbcf');
        if(i%5===4&&i<22*p){oval(x+4,y+4,6,6,red);oval(x+4,y+4,4,4,white)}
      }
      player(145,158,3.6,p);
      box(-2,149,220,152,'#cd7a51');r(0,151,216,4,'#ffb964');
      badge(28+49*ease(p*2),161-14*Math.sin(Math.PI*ease(p*2)));
      for(let j=0;j<3;j++){box(11,197-j*8,44,9,[green,red,gold][j]);r(13,199-j*8,32,4,white)}
      const w=Math.round(59*ease(p*2.5));
      if(w>1)box(122-w,161,w,54,'#ffebb2');
      box(122,161,60,54,white);
      for(let j=0;j<5;j++){
        r(131,178+j*6,38-j%2*9,2,'#96b8bc');
        if(w>50)r(72,169+j*7,41,2,'#c7a889');
      }
      caption('报考条件',152,173,9,ink);
      line(158+Math.sin(p*10)*9,193,188+Math.sin(p*10)*9,162,red,4);
      r(157+Math.sin(p*10)*9,196,4,4,ink);
      if(p>.86){
        const turn=ease((p-.86)/.14);
        at(122,161-221*turn,1+turn*6,()=>{
          box(-60,0,120,55,white);r(-1,0,2,55,'#e2ce9e');
          for(let j=0;j<5;j++)for(const x of [-52,9])r(x,10+j*7,42,2,'#ccbda2');
        });
      }
    }else{
      campusGate(106,128,142,60);
      for(let j=0;j<14;j++){r(0,128+j*13,216,12,'#f3b37c');r(0,128+j*13,216,2,'#ffe1a7')}
      at(54+p*91,201,1.8,()=>runner(c,0,0,p,false));
      petals(p);
    }
  }
  function tunnel(id,p,photo){
    const shutter=id==='shutter',fall=ease((p-.1)*1.15);
    stars(p*6);
    if(shutter){
      const w=194-45*p;
      box(103-w/2,53,w+10,w*.6+13,white);
      if(photo)c.drawImage(photo,108-w/2,58,w,w*.6);
      else{campusGate(108,130);mortarboard(108,117,2)}
      for(const x of [-1,1])for(const y of [-1,1]){
        const dx=108+x*(w/2+8),dy=116+y*(w*.3+11);
        line(dx,dy,dx-x*14,dy,white,2);line(dx,dy,dx,dy-y*14,white,2);
      }
      player(108,219,2.7,p);
    }
    const radius=shutter?ease((p-.28)*1.45)*59:59+6*Math.sin(p*6);
    if(radius<1)return;
    at(108,106,1,()=>{
      for(let i=0;i<76;i++){
        const a=i*2.4+p*2,dist=radius+((i*37+400-p*120)%100);
        const dx=Math.cos(a),dy=Math.sin(a);
        line(dx*dist,dy*dist,dx*(dist+6),dy*(dist+6),i%3?'#898ce3':'#ffb486');
      }
      for(let i=0;i<6;i++){
        c.save();c.rotate(i*Math.PI/3+p*2);
        for(let j=0;j<54;j++){
          const a=j/22,d=radius*(.55+j*.018);
          r(d*Math.cos(a),d*Math.sin(a),5-j/15,4,['#949dfc','#60e2dc','#ce8cf7'][i%3]);
        }
        c.restore();
      }
      oval(0,0,Math.round(radius*.69)+1,Math.round(radius*.69)+1,'#fee6a4');
      oval(0,0,Math.round(radius*.65)+1,Math.round(radius*.65)+1,'#0e102a');
      if(!shutter){
        for(let j=0;j<5;j++){
          const a=j*1.26+fall*4,d=80-50*fall;
          at(Math.sin(a)*d,Math.cos(a)*d,2-fall*.75,()=>{
            c.rotate(-.6+fall*1.7);
            if(j<3)sprite(['paper','clock','umbrella'][j],-5,-5);
            else{box(-8,-10,17,20,white);r(-7,-9,15,5,red);caption(String(28-Math.floor(p*23)-j),0,5,9)}
          });
        }
        at(Math.sin(fall*6)*31*(1-fall),74*(1-fall),3*(1-fall)+.15,()=>{
          c.rotate(-fall*4);player(0,12,1,p,true);
        });
      }
    });
  }
  function work(id,p){
    const ready=id==='ready';
    r(0,-60,216,360,ready?'#4c4871':'#e07865');
    at(0,-39,1,()=>office(p,false));
    r(0,144,216,156,'#ac5f50');
    box(16,15,184,113,dark);box(21,20,174,103,'#102d44');
    if(ready){
      ['预算核对完毕','排期全员确认','压轴备选就绪'].forEach((label,i)=>{
        const y=34+29*i,done=p>.08+.24*i;
        box(37,y,18,18,done?'#75efbe':'#45657d');
        if(done){line(40,y+8,44,y+12,ink,2);line(44,y+12,51,y+4,ink,2)}
        caption(label,119,y+14,13,done?white:'#8da7bb');
      });
    }else{
      caption('周 五',108,43,12,pale);
      caption('17:59',108,79,34,gold);
      if(p>.14)caption('老板：三个小调整……',108,106,12,white);
    }
    player(108,191,3,p);
    box(-1,180,218,122,'#c57553');r(0,181,216,5,'#ffc273');
    plant(194,187);sprite('phone',14,190,2);
    for(const [i,id] of ['paper','clock','umbrella'].entries()){
      const y=192-(ready?0:Math.sin(ease((p-i*.13)*2)*Math.PI)*24);
      sprite(id,55+i*40,y,2);star(74+i*40,y-4,Math.sin(p*10+i)>0?3:1,white);
    }
  }
  function dream(p){
    stars(p*6);
    oval(148,33,23,23,white);oval(139,27,21,21,'#1e2853');
    skyline(178);ocean(p*4,178,122);r(0,178,216,122,'#2e265688');
    for(let j=0;j<19;j++)star(j*71%216,180+j*7%84,Math.sin(j+7*p)>0?2:1,white);
    const y=105-Math.sin(Math.PI*p)*36;
    at(103,y,1,()=>{
      c.rotate(.17*Math.sin(p*5));
      sprite('dolphin',-47,-9,6);sprite('ticket',18,16,3);
    });
    for(let j=0;j<10;j++){
      const x=22+j*19,y=177-(p*90+j*37)%124;
      oval(x,y,3,3,'#abebff');oval(x,y,2,2,'#4577b1');
    }
  }
  function film(ctx,id,p,photo,still){
    c=ctx;c.save();c.imageSmoothingEnabled=false;c.translate(0,60);
    switch(id){
      case 'insomnia':case 'wings':case 'sleep':case 'dawn':bedroom(id,p);break;
      case 'gate':case 'lake':campusFlight(id,p);break;
      case 'study':case 'classroom':case 'wish':case 'depart':school(id,p);break;
      case 'shutter':case 'vortex':tunnel(id,p,photo);break;
      case 'return':case 'ready':work(id,p);break;
      case 'dream':dream(p);break;
    }
    if(!still){
      if(id==='dawn'&&p>.8){
        c.globalAlpha=ease((p-.8)*5);
        r(0,-60,216,360,'#3f3967');at(0,12,1,()=>stage(p,[],false));
        c.globalAlpha=1;
      }
      const fade=1-ease(Math.min(p,1-p)*15);
      if(fade>0){
        c.globalAlpha=fade*(id==='study'||id==='classroom'&&p<.5 ? .65 : .4);
        r(0,-60,216,360,id==='study'&&p>.5||id==='classroom'&&p<.5?white:'#101834');
      }
    }
    c.restore();
  }
  return {cover,map,portrait,spots,actor,waterfront,journey,runner,student,graduation,film,miniRoute};
})();
