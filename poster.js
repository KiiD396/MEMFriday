'use strict';
const poster=(()=>{
  const publicURL='https://kiid396.github.io/MEMFriday/';
  // Regenerate with publicURL: one pixel per module, including a four-module quiet zone.
  const qrImage='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACUAAAAlAQAAAADt5R2uAAAA0ElEQVR42mP8z8DA8JOJgYGBgQGZZPggcNOhgvH78ylvJZn+VnkUMTAx/JvNwMDE8N+EgYHh+xWR+xWMH1QdXlsw/P/gWP+D8XuANeNXpv8f7vMyMP2avOY/A8NPNcVfFYxfn94/WsX0+4wHUwMT090nlgyMX9j8/xox/D8h9+8H4/djKgu/MbEzr7jNwPRPRcKTgeGjjz5zBeP/73zFjEwfpWJuMTB+f/xtGRPDl2Axph9MDFzdfxtYGP7vF2dg/P443pKN4YNgfNQPRhy+AADWBU6aiGdU1QAAAABJRU5ErkJggg==';
  const url=publicURL.startsWith('https://')?publicURL:'';
  const invite=end=>`我在《周五，别再改了！》拿了 ${end.score} 分，成了「${end.title}」。${end.quote} 换你来救场！${url?'\n'+url:''}`;
  function share(end,open,track){
    open(`<p class="overline">邀请好友 · 海边音乐节</p><h2>换你来，能准点下班吗？</h2>
      ${url?`<a class="play-link" href="${url}" target="_blank" rel="noopener noreferrer">${url}<span aria-hidden="true">↗</span></a>`:''}
      <p class="fine">复制文案，或点微信「···」转发。</p>
      <textarea aria-label="邀请文案" rows="6" readonly></textarea>
      <p class="fine" id="copy-info" role="status">${url?'分享成绩和网址，不分享存档。':'预览版暂未配置公开地址，文案不含本机链接。'}</p>
      <button class="gold" id="copy-invite">复制邀请文案</button><button class="secondary" data-do="close">回到票根</button>`);
    const field=document.querySelector('dialog textarea');
    field.value=invite(end);
    document.getElementById('copy-invite').onclick=async()=>{
      const note=document.getElementById('copy-info');
      try{
        await navigator.clipboard.writeText(field.value);
        note.textContent='已复制，粘贴到聊天窗口即可发送。';
        track?.('share_copy');
      }catch{
        field.focus();field.select();field.setSelectionRange(0,field.value.length);
        note.textContent='复制受限，请长按文案手动复制。';
      }
    };
  }
  function create(end,qr){
    const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
    sheet.width=1080;sheet.height=1620;
    ctx.imageSmoothingEnabled=false;
    const ink='#182940';
    const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
    const text=(value,x,y,size,color=ink,max=970,align='center')=>{
      ctx.font=`900 ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;
      ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(value,x,y,max);
    };
    if(end.photo){
      rect(0,222,1080,660,ink);
      ctx.drawImage(art.graduation(end.photo),0,228,1080,648);
    }else{
      const scene=document.createElement('canvas');
      scene.width=216;scene.height=384;
      art.cover(scene.getContext('2d'),1);
      ctx.drawImage(scene,0,103,216,180,0,0,1080,900);
    }
    rect(0,0,1080,138,ink);text('周五，别再改了！',540,98,82,'#ffda45');
    rect(0,138,1080,84,'#ffe9b3');text('厦大 MEM 奇遇记  /  海边音乐节',540,197,46);
    rect(0,882,1080,738,ink);rect(26,908,1028,684,'#fff3d4');
    text('我的打工人称号',76,997,40,'#126b66',550,'left');
    text(end.title,73,1100,85,ink,600,'left');
    text(end.score+' 分',848,1080,98,'#ba4332',345);
    for(let x=70;x<1000;x+=33)rect(x,1146,17,5,'#ab7960');
    text('“'+end.quote+'”',540,1251,49,ink,955);
    const center=qr?412:540;
    text(end.score>60?'很有学 MEM 的天赋！':'把“不可能”变成了开场！',center,1350,52,'#11655c',682);
    text(qr?'长按识别，换你来救场！':'同一个周五，你能改写结局吗？',center,1426,39,ink,680);
    text('By KID.',center,1493,36,'#865332');
    if(qr){
      const size=Math.floor(228/qr.naturalWidth)*qr.naturalWidth;
      rect(778,1290,228,228,'white');
      ctx.drawImage(qr,892-Math.floor(size/2),1404-Math.floor(size/2),size,size);
    }
    text('同学原创 · 非官方趣味体验 · 得分不代表报考资格或录取结果',540,1561,30,'#5c5350');
    return sheet.toDataURL('image/png');
  }
  async function show(end,open,track){
    open(`<h2>你的周五纪念票</h2><p id="poster-tip" class="fine">正在本机绘制…</p>
      <img id="poster" alt="海边音乐节得分海报" hidden>
      <a class="btn" id="save-img" hidden download="周五别再改了-厦大MEM.png">保存图片</a>
      <button class="secondary" data-do="close">回到票根</button>`);
    const tip=document.getElementById('poster-tip'),img=document.getElementById('poster'),save=document.getElementById('save-img');
    let qr,warning='';
    if(url){
      const code=new Image();
      try{
        if(!qrImage.startsWith('data:image/png;base64,'))throw Error('Expected an embedded QR code');
        code.src=qrImage;
        await code.decode();
        if(code.naturalWidth!==code.naturalHeight||code.naturalWidth>228)throw Error('Invalid QR size');
        qr=code;
      }catch{warning='二维码不可用，已省略。'}
    }
    try{
      img.src=save.href=create(end,qr);
      img.hidden=save.hidden=false;
      tip.textContent=warning+'微信中长按图片保存，也可以截屏分享。';
      track?.('poster_generate');
    }catch{
      tip.textContent='图片生成失败，请返回后截屏保存票根。';
    }
  }
  return {show,share};
})();
