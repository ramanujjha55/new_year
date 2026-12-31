// Personalize the text and quiz answers below before sharing the website.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const starsCanvas = $('#stars');
const starCtx = starsCanvas.getContext('2d');
let stars = [];
function resizeStars(){
  starsCanvas.width = innerWidth * devicePixelRatio;
  starsCanvas.height = innerHeight * devicePixelRatio;
  starCtx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);
  stars = Array.from({length: Math.min(150, Math.floor(innerWidth/8))},()=>({
    x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.5+.25,
    a:Math.random()*.65+.15,s:Math.random()*.012+.003,p:Math.random()*6
  }));
}
function drawStars(){
  starCtx.clearRect(0,0,innerWidth,innerHeight);
  stars.forEach(st=>{st.p+=st.s;const alpha=st.a*(.55+.45*Math.sin(st.p));starCtx.beginPath();starCtx.arc(st.x,st.y,st.r,0,Math.PI*2);starCtx.fillStyle=`rgba(255,215,239,${alpha})`;starCtx.shadowBlur=st.r*5;starCtx.shadowColor='#ff9bcf';starCtx.fill();});
  requestAnimationFrame(drawStars);
}
resizeStars();addEventListener('resize',resizeStars);drawStars();

// Gentle reveal animations.
const observer = new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(el=>observer.observe(el));
$('#enterBtn').addEventListener('click',()=>$('#welcome').scrollIntoView({behavior:'smooth'}));

// New Year greeting changes after Jan 1, so the page remains useful later too.
const now = new Date();
$('#yearNote').textContent = now.getFullYear() >= 2027 ? 'A little wish for every day of 2027 ✨' : 'A little wish for the year ahead ✨';

// Reasons cards.
const reasons = [
  'Because your smile can make a regular day feel magical. ♡',
  'Because your kindness shows up in the little things.',
  'Because your cute, silly side is impossible not to adore.',
  'Because you make memories feel warmer just by being in them.',
  'Because you deserve to be celebrated — today and every day.',
  'Because being yourself is already more than enough. ✨'
];
$$('.reason-card').forEach((card,i)=>card.addEventListener('click',()=>{
  $$('.reason-card').forEach(c=>c.classList.remove('active'));card.classList.add('active');
  $('#reasonResult').textContent=reasons[i] || reasons[0];
}));
$('#randomReason').addEventListener('click',()=>{
  $('#reasonResult').textContent=reasons[Math.floor(Math.random()*reasons.length)];
  $$('.reason-card').forEach(c=>c.classList.remove('active'));
});

// A tiny quiz. Edit the questions/options to match your real memories.
const quiz = [
  {q:'When did we meet?',a:['13 August 2026','1 January 2026','25 December 2026'],correct:0,why:'Yes! 13 August 2026 — the beginning of our story. ♡'},
  {q:'What is my favourite nickname for you?',a:['Boss lady','CUTIE','Professor'],correct:1,why:'CUTIE, obviously! You own that name. 💗'},
  {q:'What should we collect more of in 2027?',a:['Beautiful memories','Unread messages','Boring days'],correct:0,why:'Exactly. More laughter, adventures and memories together. ✨'}
];
let quizIndex=0,quizLocked=false;
function renderQuiz(){
  const q=quiz[quizIndex];quizLocked=false;
  $('#quizCount').textContent=`QUESTION ${quizIndex+1} / ${quiz.length}`;
  $('#quizProgress').style.width=`${(quizIndex+1)/quiz.length*100}%`;
  $('#quizQuestion').textContent=q.q;$('#quizFeedback').textContent='';$('#nextQuestion').hidden=true;
  $('#quizOptions').innerHTML='';
  q.a.forEach((answer,i)=>{
    const b=document.createElement('button');b.className='quiz-option';b.textContent=answer;
    b.addEventListener('click',()=>{
      if(quizLocked)return;quizLocked=true;
      [...$('#quizOptions').children].forEach((el,j)=>{el.disabled=true;if(j===q.correct)el.classList.add('correct');else if(j===i)el.classList.add('wrong')});
      $('#quizFeedback').textContent=i===q.correct?q.why:'Aww, close! The answer is: '+q.a[q.correct]+' ♡';
      $('#nextQuestion').hidden=false;
    });$('#quizOptions').appendChild(b);
  });
}
$('#nextQuestion').addEventListener('click',()=>{quizIndex++;if(quizIndex>=quiz.length){$('#quizQuestion').textContent='You finished our little quiz!';$('#quizOptions').innerHTML='';$('#quizFeedback').textContent='Your prize: one giant virtual hug. And unlimited smiles. ♡';$('#nextQuestion').textContent='Play again ↻';$('#nextQuestion').onclick=()=>{quizIndex=0;$('#nextQuestion').textContent='Next question →';$('#nextQuestion').onclick=null;renderQuiz()};}else renderQuiz();});
renderQuiz();

// Envelope / letter.
$('#openLetter').addEventListener('click',()=>{
  $('#openLetter').classList.toggle('open');$('#letterPaper').classList.toggle('open');
  $('#openLetter').querySelector('.envelope-label').textContent=$('#letterPaper').classList.contains('open')?'SEALED WITH LOVE':'OPEN ME';
});

// Photo lightbox.
$$('.photo-card').forEach(card=>card.addEventListener('click',()=>{
  const img=card.querySelector('img');
  if(!img.complete || !img.naturalWidth){showToast('Add your photo in assets/photos first ♡');return;}
  $('#modalImage').src=img.src;$('#photoModal').classList.add('open');
}));
function closeModal(){$('#photoModal').classList.remove('open')}
$('#closeModal').addEventListener('click',closeModal);
$('#photoModal').addEventListener('click',e=>{if(e.target.id==='photoModal')closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

// Wish reveal.
$('#wishBtn').addEventListener('click',()=>{
  const wish=$('#wishInput').value.trim();
  if(!wish){showToast('Write a little wish first, CUTIE ✨');$('#wishInput').focus();return;}
  $('#wishResponse').textContent='Sending your wish to the stars… ✧';
  launchFireworks(45);
  setTimeout(()=>$('#wishResponse').textContent='May your wish find its way to you. ♡',900);
  $('#wishInput').value='';
});

// Canvas fireworks.
const fw=$('#fireworks'),ctx=fw.getContext('2d');let particles=[],fwRunning=false;
function fitFireworks(){fw.width=innerWidth*devicePixelRatio;fw.height=innerHeight*devicePixelRatio;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
fitFireworks();addEventListener('resize',fitFireworks);
function launchFireworks(count=70){
  const x=Math.random()*innerWidth,y=innerHeight*(.18+Math.random()*.45);
  for(let i=0;i<count;i++){const angle=Math.PI*2*i/count,speed=1+Math.random()*4;particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:50+Math.random()*25,max:75,hue:Math.random()<.65?330:270})}
  if(!fwRunning){fwRunning=true;animateFireworks()}
}
function animateFireworks(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles=particles.filter(p=>p.life>0);
  particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.025;p.vx*=.985;p.life--;ctx.globalAlpha=Math.max(0,p.life/p.max);ctx.fillStyle=`hsl(${p.hue},90%,75%)`;ctx.beginPath();ctx.arc(p.x,p.y,2,0,Math.PI*2);ctx.fill()});
  ctx.globalAlpha=1;
  if(particles.length){requestAnimationFrame(animateFireworks)}else{fwRunning=false;ctx.clearRect(0,0,innerWidth,innerHeight)}
}
$('#finalBtn').addEventListener('click',()=>{for(let i=0;i<5;i++)setTimeout(()=>launchFireworks(90),i*220);showToast('A universe of hugs for you, Mahi ♡')});

// Music button: add your own licensed audio file at assets/audio/our-song.mp3.
const audio=new Audio('assets/audio/our-song.mp3');audio.loop=true;audio.volume=.45;
let musicOn=false;
$('#musicToggle').addEventListener('click',async()=>{
  try{
    if(!musicOn){await audio.play();musicOn=true;$('#musicLabel').textContent='Playing';$('#musicToggle').firstChild.textContent='♫ '}
    else{audio.pause();musicOn=false;$('#musicLabel').textContent='Music';$('#musicToggle').firstChild.textContent='♫ '}
  }catch(err){showToast('Add your song as assets/audio/our-song.mp3 first ♡')}
});
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2400)}

// Small welcome sparkle burst on first load.
setTimeout(()=>launchFireworks(38),900);