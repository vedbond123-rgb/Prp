// Basic interactive logic for the proposal site
// Works on desktop & mobile: NO buttons jump away on pointer/touch events
(function(){
  const levels = Array.from(document.querySelectorAll('.card'));
  const questions = document.querySelectorAll('.question');
  const musicToggle = document.getElementById('musicToggle');
  const bgMusic = document.getElementById('bgMusic');

  // Typewriter-ish effect for question headings
  function typeQuestion(el){
    const text = el.dataset.text || el.textContent;
    el.textContent = '';
    let i = 0;
    function step(){
      if(i <= text.length){
        el.textContent = text.slice(0,i);
        i++;
        setTimeout(step, 18 + Math.random()*12);
      }
    }
    step();
  }

  // Initialize typewriter on the active card
  document.querySelectorAll('.card').forEach(card=>{
    const q = card.querySelector('.question');
    if(card.classList.contains('active')){
      typeQuestion(q);
    }
  });

  // Simple navigation: show target level
  function showLevel(n, style){
    levels.forEach(l=>{
      const id = Number(l.dataset.level);
      if(id === Number(n)){
        l.classList.add('active');
        l.setAttribute('aria-hidden','false');
        const q = l.querySelector('.question');
        typeQuestion(q);
        applyStyle(style || null, l);
      } else {
        l.classList.remove('active');
        l.setAttribute('aria-hidden','true');
      }
    });
  }

  // Apply chosen style (bollywood vs simple) -- adjust small UI things
  function applyStyle(style, levelEl){
    document.body.classList.remove('style-bollywood','style-simple');
    if(style === 'bollywood'){
      document.body.classList.add('style-bollywood');
      // dramatic: spawn some hearts
      spawnHearts(6);
    } else if(style === 'simple'){
      document.body.classList.add('style-simple');
    }
    // Optionally, change emoji or animations based on style.
  }

  // Click handlers for first-level image cards & style choices
  document.querySelectorAll('.image-card, .style-card').forEach(btn=>{
    btn.addEventListener('click', e=>{
      const target = btn.dataset.target;
      const style = btn.dataset.style;
      if(target){
        showLevel(target, style);
      }
    });
  });

  // YES buttons to progress
  document.querySelectorAll('.btn-yes').forEach(yes=>{
    yes.addEventListener('click', e=>{
      const target = yes.dataset.target;
      // special final YES behaviour
      if(yes.id === 'yes-final'){
        // little celebration
        spawnHearts(24);
        setTimeout(()=> location.href = 'https://youtu.be/Cu3QpWEfqgg?si=svbuMobbzUGIw6PS', 900);
        return;
      }
      if(target) showLevel(target);
    });
  });

  // NO button behaviour: impossible to click
  function makeNoButtonRun(btn){
    // ensure it can't be keyboard focused
    btn.setAttribute('tabindex','-1');
    // We'll position it absolutely inside its card's .actions area.
    const parent = btn.closest('.actions');
    if(!parent) return;
    parent.style.position = parent.style.position || 'relative';

    // Move function - compute container bounds and set left/top
    function moveAway(){
      const containerRect = parent.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const padding = 12;
      const maxLeft = Math.max(0, containerRect.width - btnRect.width - padding);
      const maxTop = Math.max(0, containerRect.height - btnRect.height - padding);

      const left = Math.floor(Math.random() * (maxLeft + 1));
      const top = Math.floor(Math.random() * (maxTop + 1));

      btn.classList.add('floating');
      // Convert to relative positions w.r.t parent
      btn.style.left = left + 'px';
      btn.style.top = top + 'px';
      // small bounce
      btn.style.transition = 'transform 180ms ease';
      btn.style.transform = 'translateY(-6px)';
      setTimeout(()=> btn.style.transform = 'translateY(0)', 200);
    }

    // Events to trigger the escape before click registers
    btn.addEventListener('pointerenter', (e)=> {
      moveAway();
    }, {passive:true});

    // pointerdown will fire on touch devices before click; move immediately
    btn.addEventListener('pointerdown', (e)=> {
      e.preventDefault();
      moveAway();
    }, {passive:false});

    // For added safety on touchstart (older browsers)
    btn.addEventListener('touchstart', (e)=> {
      moveAway();
    }, {passive:true});
  }

  // initialize NO buttons
  document.querySelectorAll('.btn-no').forEach(makeNoButtonRun);

  // Hearts/confetti: simple heart emoji floats
  const heartsLayer = document.getElementById('hearts-layer');
  function spawnHearts(n){
    for(let i=0;i<n;i++){
      const h = document.createElement('div');
      h.className = 'heart';
      h.textContent = Math.random() > 0.4 ? '💖' : '💕';
      const size = 14 + Math.random()*30;
      h.style.fontSize = size + 'px';
      const left = Math.random()*80 + 10;
      h.style.left = left + '%';
      h.style.bottom = Math.random()*10 + 'px';
      heartsLayer.appendChild(h);
      // remove after animation
      setTimeout(()=> h.remove(), 2400 + Math.random()*600);
    }
  }

  // Music toggle (optional): place an mp3 at /images/music.mp3
  musicToggle.addEventListener('click', ()=>{
    const playing = musicToggle.getAttribute('aria-pressed') === 'true';
    if(playing){
      bgMusic.pause();
      musicToggle.setAttribute('aria-pressed','false');
    } else {
      bgMusic.play().catch(()=>{/* ignore autoplay blocked */});
      musicToggle.setAttribute('aria-pressed','true');
    }
  });

  // Friendly tiny flourish when landing
  window.addEventListener('load', ()=>{
    setTimeout(()=> spawnHearts(4), 700);
  });

  // Make sure NO button remains inside if viewport resized
  window.addEventListener('resize', ()=>{
    document.querySelectorAll('.btn-no.floating').forEach(btn=>{
      // reset floating so it can be recalculated
      btn.classList.remove('floating');
      btn.style.left = '';
      btn.style.top = '';
      btn.style.transition = '';
    });
  });

  // Prevent contextmenu on NO (avoid long-press selecting it)
  document.querySelectorAll('.btn-no').forEach(b => b.addEventListener('contextmenu', e=>e.preventDefault()));

})();