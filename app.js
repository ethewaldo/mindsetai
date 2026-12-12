'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const phone='5527999973892', waLink=text=>'https://wa.me/'+phone+'?text='+encodeURIComponent(text);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:720px)');
const clamp=x=>Math.max(0,Math.min(1,x));
function ramp(x,start,end){let k=clamp((x-start)/(end-start));return k*k*(3-2*k)}
const scene=$('.scene'),screenEl=$('.screen'),hero=$('#inicio'),layers=all('.story'),earth=$('#earth'),street=$('#street'),lit=$('#lit'),header=$('header');
const closeMenu=()=>{header.classList.remove('open');$('#toggle').setAttribute('aria-expanded','false')};
$('#toggle').onclick=()=>$('#toggle').setAttribute('aria-expanded',String(header.classList.toggle('open')));
document.addEventListener('click', event => {
 const link = event.target.closest('a[href^="#"]');
 if (!link) return;
 const target = document.querySelector(link.getAttribute('href'));
 if (!target) return;
 event.preventDefault();
 closeMenu();
 target.scrollIntoView({behavior: reduced.matches ? 'auto' : 'smooth', block: 'start'});
});
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))closeMenu()});
document.addEventListener('keydown', event => {
 if (event.key === 'Escape' && header.classList.contains('open') && !$('dialog[open]')) {
  closeMenu();
  $('#toggle').focus();
 }
});
all('[data-policy]').forEach(button => {
 button.addEventListener('click', () => document.getElementById(button.dataset.policy).showModal());
});
const done=()=>$('#loading').classList.add('done');
setTimeout(done,6000);
if(!videoFileEnabled()){if(earth.complete)done();else{earth.onload=done;earth.onerror=done}}
function videoFileEnabled(){return Boolean(document.body.dataset.film)}
const links=all('nav a'),sections=links.map(l=>$(l.hash));
const canvas=$('canvas'),ctx=canvas.getContext('2d');
let seed=1327;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const sparks=Array.from({length:500},()=>[random()-.5,random()-.5,random(),random()]);
function descent(p){
 if(!ctx)return;
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);
 if(reduced.matches)return;
 const flight=ramp(p,.14,.27)*(1-ramp(p,.36,.49));
 if(flight>0){
 const x0=w*(mobile.matches?.63:.68),y0=h*.56;
 const mist=ctx.createRadialGradient(x0,y0,0,x0,y0,Math.max(w,h)*.65);
 mist.addColorStop(0,'rgba(180,225,255,.92)');mist.addColorStop(.3,'rgba(23,120,211,.55)');mist.addColorStop(1,'rgba(1,16,49,.1)');
 ctx.globalAlpha=flight;ctx.fillStyle=mist;ctx.fillRect(0,0,w,h);
 for(const [x,y,z,l] of sparks){
 const depth=(z+2-p*3.5)%1+.02;
 const dx=x*w*.5/depth,dy=y*h*.55/depth;
 ctx.strokeStyle=l>.7?'rgb(255,220,165)':'rgb(152,222,255)';
 ctx.globalAlpha=flight*(1-depth/1.02)*.82;ctx.lineWidth=.5+l;
 ctx.beginPath();ctx.moveTo(x0+dx,y0+dy);ctx.lineTo(x0+dx*(1+.04/depth),y0+dy*(1+.04/depth));ctx.stroke()
 }
 }
 const t=ramp(p,.625,.88);
 if(t>0&&t<1){
 const radius=Math.max(4,t*w*.88),x=w*.68,y=h*(mobile.matches?.72:.6);
 ctx.globalAlpha=Math.sin(t*Math.PI)*.9;
 const glow=ctx.createRadialGradient(x,y,0,x,y,radius);
 glow.addColorStop(0,'rgba(20,170,255,0)');glow.addColorStop(.85,'rgba(20,170,255,.08)');glow.addColorStop(.98,'rgba(60,215,255,.68)');glow.addColorStop(1,'rgba(50,201,255,0)');
 ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
 }
 ctx.globalAlpha=1
}
const videoFile = document.body.dataset.film;
const film = document.createElement('video');
let filmReady = false;
let desiredTime = 0;

function seekFilm() {
 if (!filmReady || film.seeking) return;
 if (Math.abs(film.currentTime - desiredTime) >= 1 / 120) {
  film.currentTime = desiredTime;
 }
}

function initFilm() {
 if (!videoFile) return;
 film.muted = true;
 film.playsInline = true;
 film.preload = 'auto';
 film.poster = earth.getAttribute('src');
 film.setAttribute('aria-hidden', 'true');

 function ready() {
  if (film.readyState < 2 || !Number.isFinite(film.duration) || !film.videoWidth) return;
  filmReady = true;
  scene.classList.add('has-film');
  last = -1;
  update();
 }

 film.addEventListener('loadeddata', ready);
 film.addEventListener('canplaythrough', done);
 film.addEventListener('seeked', seekFilm);
 film.addEventListener('error', () => {
  filmReady = false;
  scene.classList.remove('has-film');
  last = -1;
  update();
  done();
 });
 scene.append(film);
 film.src = videoFile;
 if (film.readyState >= 2) ready();
}

function filmProgress(p) {
 // Reserva a primeira metade da rolagem para a chegada à fachada.
 const points = [[0, 0], [.14, .07], [.39, .29], [.51, .5], [.82, .89], [1, 1]];
 const end = points.findIndex(([position]) => position >= p && position > 0);
 const [startP, startTime] = points[end - 1];
 const [endP, endTime] = points[end];
 return startTime + (endTime - startTime) * (p - startP) / (endP - startP);
}
let last=-1,pending=false;
function render(p){
 if (filmReady) {
  desiredTime = Math.min(filmProgress(p) * film.duration, film.duration - 1 / 60);
  scene.style.setProperty('--arrival', ramp(p, .24, .42));
  seekFilm();
 } else {
  street.style.opacity = ramp(p, .25, .4);
  earth.style.opacity = 1 - ramp(p, .30, .42);
  lit.style.opacity = ramp(p, .655, .835);
  descent(p);
 }
 screenEl.classList.toggle('city',p>.367);
 let ranges=[[0,0,.13,.215],[.19,.25,.335,.405],[.39,.465,.595,.67],[.755,.83,1,1]];
 all('.channels span').forEach((el,i)=>{
 const a=ramp(p,.635+i*.02,.695+i*.02)*(1-ramp(p,.76,.805));
 el.style.opacity=a;el.style.transform=reduced.matches?'none':'translateY('+(1-a)*12+'px)'
 });
 layers.forEach((el,i)=>{
 const [a,b,c,d]=ranges[i],alpha=(i===0?1:ramp(p,a,b))*(i===3?1:1-ramp(p,c,d));
 el.style.opacity=alpha;el.style.visibility=alpha>.001?'visible':'hidden';el.inert=alpha<.3;el.setAttribute('aria-hidden',String(alpha<.3));
 el.style.transform='translateY(calc(-49% + '+(reduced.matches?0:(p<c?1:-1)*(1-alpha)*28)+'px))'
 });
 const alt=Math.round(408000*Math.pow(1-clamp(p/.51),3));
 $('#height').textContent=alt>=1000?Math.round(alt/1000)+' km':alt+' m';
 $('#hint').textContent=p>.91?'Veja as soluções':p>.06?'Continue rolando':'Role para explorar';
 $('#coords').textContent=p<.4?'23°33′ S  46°38′ O':'São Paulo, BR';
 $('#line').style.width=p*100+'%';$('#ticks').style.transform='scaleY('+(1-.6*p)+')';
}
function update(){
 pending=false;
 const r=hero.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-screenEl.offsetHeight));
 if(last!==p){render(p);last=p}
 header.classList.toggle('dark',window.scrollY>48);
 let n=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.36)n=i});
 links.forEach((a,i)=>a.classList.toggle('active',n===i))
}
function frame(){if(document.hidden)update();else if(!pending){pending=true;requestAnimationFrame(update)}}
function size(){const scale=Math.min(1.5,1600/innerWidth);canvas.width=innerWidth*scale;canvas.height=screenEl.offsetHeight*scale;last=-1;update()}
window.addEventListener('scroll',frame,{passive:true});window.addEventListener('resize',size);window.addEventListener('pageshow',size);document.addEventListener('visibilitychange',update);reduced.addEventListener('change',size);size();initFilm();
const services=all('article'),art=all('.art img');
services.forEach((item,i)=>item.querySelector('button').onclick=()=>{
 services.forEach((s,j)=>{s.querySelector('button').setAttribute('aria-expanded',String(i===j));s.querySelector('div').hidden=i!==j;art[j].hidden=i!==j});
 if(mobile.matches&&item.getBoundingClientRect().top<header.offsetHeight)item.scrollIntoView({block:'start'})
});
$('.compare input').oninput=e=>$('.compare').style.setProperty('--cut',e.target.value+'%');
const questions=[
 ['Sua empresa aparece no Google Maps?','Google Maps','Verifique se há um perfil no Maps e se você tem acesso a ele.'],
 ['Horários, telefone e fotos estão atualizados no Google?','Perfil atualizado','Confira o telefone, os horários e as fotos do perfil antes da próxima divulgação.'],
 ['Seu site apresenta os serviços e permite pedir orçamento pelo celular?','Site','Abra seu site no celular e teste o caminho até o orçamento. Se ainda não tiver site, priorize uma página com serviços e contato.'],
 ['Suas redes sociais mostram trabalhos recentes?','Redes sociais','Publique um trabalho recente com uma explicação do serviço e uma forma de contato.'],
 ['Seu WhatsApp tem respostas automáticas para as dúvidas mais frequentes?','WhatsApp','Liste as três perguntas que mais recebe e prepare respostas rápidas para elas.']
];
const choices=['Sim','Não','Não sei'],quiz=$('#quiz');let answers=[],step=0,company='';
function message(){return 'Olá, MindsetAI! Quero conversar sobre o diagnóstico '+(company.trim()?'da empresa '+company.trim():'da minha empresa')+'.\n\n'+questions.map((q,i)=>q[1]+': '+choices[answers[i]]).join('\n')+'\n\nPodemos conversar sobre os próximos passos?'}
function displayQuiz(focus=false){
 if(step<questions.length){
 quiz.innerHTML='<small>Pergunta '+(step+1)+' de 5</small><h3 tabindex="-1">'+questions[step][0]+'</h3><div class="answers">'+choices.map((c,i)=>'<button class="'+(answers[step]===i?'selected':'')+'">'+c+'</button>').join('')+'</div>'+(step?'<button class="link" id="back">Voltar</button>':'');
 all('.answers button').forEach((b,i)=>b.onclick=()=>{answers[step++]=i;displayQuiz(true)});
 if(step)$('#back').onclick=()=>{step--;displayQuiz(true)}
 }else{
 const score=answers.filter(x=>x===0).length,first=answers.findIndex(x=>x!==0);
 quiz.innerHTML='<small>Resultado da sua autoavaliação</small><h3 tabindex="-1">'+score+' de 5 pontos confirmados</h3><p>'+(first<0?'Todos os pontos foram confirmados. Agora, acompanhe quantas conversas se transformam em pedidos.':questions[first][2])+'</p><label>Nome da empresa (opcional)<input id="empresa" autocomplete="organization" maxlength="90"></label><label>Mensagem para a MindsetAI<textarea readonly rows="6"></textarea></label><a class="btn primary" target="_blank" rel="noopener" id="send">Continuar no WhatsApp</a><p>Você decide se quer enviar a mensagem no WhatsApp.</p><button class="link" id="back">Revisar respostas</button><button class="link" id="restart">Refazer</button>';
 const refresh=()=>{$('textarea').value=message();$('#send').href=waLink(message())};$('#empresa').value=company;$('#empresa').oninput=e=>{company=e.target.value;refresh()};refresh();
 $('#back').onclick=()=>{step=0;displayQuiz(true)};$('#restart').onclick=()=>{answers=[];step=0;company='';displayQuiz(true)}
 }
 if(focus){quiz.querySelector('h3').focus({preventScroll:true});if(quiz.getBoundingClientRect().top<header.offsetHeight||quiz.getBoundingClientRect().bottom>innerHeight)quiz.scrollIntoView({block:'start'})}
}
displayQuiz();
if('IntersectionObserver' in window&&!reduced.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{rootMargin:'0px 0px 40px'});
 all('.intro,.services,.compare,ol li,#sobre .wrap,.two>div').forEach((el,i)=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('appear','wait');el.style.transitionDelay=(i%3)*60+'ms';io.observe(el)}})
}
