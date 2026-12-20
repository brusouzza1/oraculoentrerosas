const wa=(msg)=>'https://wa.me/5511915885178?text='+encodeURIComponent(msg);
document.querySelectorAll('.choose').forEach(a=>{let n=Number(a.dataset.count);a.href=wa('Olá, Bruna! Gostaria de agendar uma consulta de '+n+' '+(n===1?'pergunta':'perguntas')+' (R$ '+n*5+',00). Podemos combinar o atendimento e o pagamento?')});
const panel=document.getElementById('chatPanel'), launch=document.getElementById('chatLaunch'), input=document.getElementById('chatInput'), messages=document.getElementById('messages');
function openChat(){panel.hidden=false;launch.setAttribute('aria-expanded','true');input.focus({preventScroll:true});}
function closeChat(){panel.hidden=true;launch.setAttribute('aria-expanded','false');launch.focus();}
launch.addEventListener('click',()=>panel.hidden?openChat():closeChat());document.getElementById('heroChat').addEventListener('click',openChat);document.getElementById('chatClose').addEventListener('click',closeChat);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)closeChat()});
function addBubble(text,who=''){let b=document.createElement('div');b.className='bubble '+who;b.textContent=text;messages.appendChild(b);messages.scrollTop=messages.scrollHeight}
function linkBruna(){let a=document.createElement('a');a.className='chat-link';a.href=wa('Olá, Bruna! Vim pelo seu site e gostaria de conversar sobre uma consulta.');a.textContent='Conversar com Bruna pelo WhatsApp';messages.appendChild(a);messages.scrollTop=messages.scrollHeight}
function reply(q){addBubble(q,'user');let s=q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let response='',link=false;
if(/valor|preco|custa|quanto|tabela/.test(s)){response='Os valores são: 1 pergunta — R$ 5,00; 2 perguntas — R$ 10,00; 3 perguntas — R$ 15,00. Você pode escolher seu pacote na seção Consultas.';}
else if(/pag|pix|cartao|dinheiro|boleto/.test(s)){response='O pagamento é combinado diretamente com Bruna pelo WhatsApp. Não é preciso inserir dados bancários no site.';link=true;}
else if(/agend|marcar|contrat|horario|disponib|whats|falar|contato|quero/.test(s)){response='Vamos marcar? Entre em contato com Bruna para confirmar o melhor horário e combinar seu atendimento.';link=true;}
else if(/funciona|como|online|leitura|tiragem|baralho|padilha/.test(s)){response='Escolha o número de perguntas e chame Bruna pelo WhatsApp. Ela realiza pessoalmente a leitura do Oráculo de Maria Padilha e combina a entrega com você.';}
else if(/amor|trabalho|relacionamento|futuro|perguntar|traic/.test(s)){response='Você pode conversar com Bruna sobre sentimentos, trabalho, relacionamentos e escolhas pessoais. A leitura é simbólica, não uma previsão garantida.';link=true;}
else if(/oi|ola|boa tarde|bom dia|boa noite/.test(s)){response='Olá! Posso ajudar com preços, pagamento, dúvidas e agendamento. Qual informação você procura?';}
else{response='Não tenho uma resposta automática para essa dúvida. Bruna pode te orientar pessoalmente pelo WhatsApp.';link=true;}
addBubble(response);if(link)linkBruna();}
document.querySelectorAll('.quick button').forEach(b=>b.addEventListener('click',()=>reply(b.dataset.q)));document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();let q=input.value.trim();if(q){input.value='';reply(q);input.focus();}});

// A locally deformable portrait: facial depth and perspective, fixed shoulders.
(function(){
 const image=document.getElementById('avatarPortrait');
 const canvas=document.getElementById('avatarFace');
 const stage=document.getElementById('avatarStage');
 const render=document.getElementById('avatarRender');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let ctx,original,output,coeffs,ready=false,raf=0,x=0,y=0,tx=0,ty=0;
 const clamp=v=>Math.max(-1,Math.min(1,v));
 const W=canvas.width,H=canvas.height,headHeight=Math.ceil(H*.57);
 const smooth=(a,b,v)=>{let t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
 function restoreStill(){ready=false;canvas.hidden=true;render.classList.remove('is-live');if(raf)cancelAnimationFrame(raf);raf=0;}
 function init(){
  if(reduced.matches||!image.complete||!image.naturalWidth)return;
  try{
    ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
    if(!ctx)return;
    ctx.clearRect(0,0,W,H);ctx.drawImage(image,0,0,W,H);
    original=ctx.getImageData(0,0,W,H);
    output=ctx.createImageData(W,headHeight);output.data.set(original.data.subarray(0,output.data.length));
    // Facial depth approximation: each pixel has a smooth head-only displacement.
    // The lower part of the original portrait is never redrawn or transformed.
    coeffs=new Float32Array(W*headHeight*5);
    for(let py=0;py<headHeight;py++)for(let px=0;px<W;px++){
      const u=px/W,v=py/H;
      const hx=(u-.505)/.315,hy=(v-.245)/.345;
      const head=(1-smooth(.70,1.12,Math.hypot(hx,hy)))*(1-smooth(.46,.57,v));
      const fx=(u-.515)/.158,fy=(v-.285)/.203;
      const face=Math.exp(-1.5*(fx*fx+fy*fy))*head;
      const core=Math.exp(-4.2*(fx*fx+(fy-.08)*(fy-.08)))*head;
      const k=(py*W+px)*5;
      coeffs[k]=W*(.020*head+.047*face+.015*core+.012*fx*fx*face-(v-.43)*.048*head);
      coeffs[k+1]=W*(-.19*(u-.515)*face);
      coeffs[k+2]=H*(.012*head+.032*face+.010*core);
      coeffs[k+3]=H*(-.12*(v-.285)*face);
      coeffs[k+4]=H*((u-.505)*.048*head);
    }
    ready=true;canvas.hidden=false;render.classList.add('is-live');draw();
  }catch(e){restoreStill();console.warn('Avatar: using still portrait.',e);}
 }
 function draw(){
  if(!ready)return;
  const src=original.data,dst=output.data,c=coeffs,ax=Math.abs(x),ay=Math.abs(y);
  for(let py=0;py<headHeight;py++)for(let px=0;px<W;px++){
    const i=py*W+px,j=i*4,k=i*5;
    if(c[k]===0&&c[k+2]===0){dst[j]=src[j];dst[j+1]=src[j+1];dst[j+2]=src[j+2];dst[j+3]=src[j+3];continue;}
    const sx=Math.max(0,Math.min(W-1.001,px-x*c[k]-ax*c[k+1]));
    const sy=Math.max(0,Math.min(H-1.001,py-y*c[k+2]-ay*c[k+3]-x*c[k+4]));
    const ix=Math.floor(sx),iy=Math.floor(sy),dx=sx-ix,dy=sy-iy;
    const p0=(iy*W+ix)*4,p1=p0+4,p2=p0+W*4,p3=p2+4;
    const a=(1-dx)*(1-dy),b=dx*(1-dy),cc=(1-dx)*dy,d=dx*dy;
    for(let n=0;n<4;n++)dst[j+n]=src[p0+n]*a+src[p1+n]*b+src[p2+n]*cc+src[p3+n]*d;
  }
  ctx.putImageData(output,0,0);
 }
 function tick(){raf=0;x+=(tx-x)*.16;y+=(ty-y)*.16;if(Math.abs(tx-x)<.002)x=tx;if(Math.abs(ty-y)<.002)y=ty;draw();if(x!==tx||y!==ty)raf=requestAnimationFrame(tick);}
 function aim(e){
  if(!ready||reduced.matches)return;
  const box=render.getBoundingClientRect();
  if(box.bottom<0||box.top>window.innerHeight)return;
  tx=clamp((e.clientX-(box.left+box.width*.51))/Math.max(105,box.width*.62));
  ty=clamp((e.clientY-(box.top+box.height*.29))/Math.max(115,box.height*.65));
  if(!raf)raf=requestAnimationFrame(tick);
 }
 function reset(){tx=0;ty=0;if(ready&&!raf)raf=requestAnimationFrame(tick);}
 window.addEventListener('pointermove',aim,{passive:true});
 window.addEventListener('pointerdown',aim,{passive:true});
 window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')reset();},{passive:true});
 window.addEventListener('pointercancel',reset,{passive:true});
 document.documentElement.addEventListener('pointerleave',reset);
 window.addEventListener('blur',reset);
 reduced.addEventListener('change',()=>{if(reduced.matches)restoreStill();else init();});
 if(image.complete)init();else image.addEventListener('load',init,{once:true});
})();
