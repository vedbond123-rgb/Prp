// playful proposal interaction
(function () {
  const yesBtn = document.getElementById('yesBtn');
  const noBtn = document.getElementById('noBtn');
  const buttonsWrap = document.getElementById('buttons');
  const card = document.getElementById('card');

  const YT_URL = 'https://youtu.be/Cu3QpWEfqgg?si=svbuMobbzUGIw6PS';

  // redirect on YES
  yesBtn.addEventListener('click', () => {
    // small animation before redirect
    yesBtn.disabled = true;
    yesBtn.innerText = 'YAY! Taking us there... 😍';
    setTimeout(() => {
      window.location.href = YT_URL;
    }, 600);
  });

  // helper: get bounding sizes
  function getBounds(el) {
    const r = el.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      right: r.right,
      bottom: r.bottom
    };
  }

  // Move the NO button to a random position inside the buttonsWrap
  function moveNoButton() {
    const wrapRect = buttonsWrap.getBoundingClientRect();
    const noRect = noBtn.getBoundingClientRect();

    // compute available area inside wrapper (padding considered minimal)
    const padding = 8; // safe margin
    const maxX = Math.max(0, wrapRect.width - noRect.width - padding * 2);
    const maxY = Math.max(0, wrapRect.height - noRect.height - padding * 2);

    // choose a random position
    const randX = Math.floor(Math.random() * (maxX + 1)) + padding;
    const randY = Math.floor(Math.random() * (maxY + 1)) + padding;

    // apply position (absolute relative to wrapper)
    noBtn.style.transition = 'transform 220ms cubic-bezier(.2,.9,.2,1)';
    noBtn.style.left = randX + 'px';
    noBtn.style.top = randY + 'px';
    noBtn.style.transform = 'translate(0,0)';
  }

  // On initial load, place NO on the right-ish side
  function initialPlace() {
    const wrapRect = buttonsWrap.getBoundingClientRect();
    const noRect = noBtn.getBoundingClientRect();
    // center vertically, slightly right horizontally
    const startX = Math.min(wrapRect.width - noRect.width - 10, Math.round(wrapRect.width * 0.58));
    const startY = Math.round((wrapRect.height - noRect.height) / 2);
    noBtn.style.left = startX + 'px';
    noBtn.style.top = startY + 'px';
    noBtn.style.transform = 'translate(0,0)';
  }

  // When mouse enters the NO button, move it away
  noBtn.addEventListener('mouseenter', () => {
    moveNoButton();
  });

  // Also move when user tries to click (mousedown), to avoid fast clicks
  noBtn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    moveNoButton();
  });

  // For touch devices: on touchstart, move it (so it's hard to tap)
  noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNoButton();
  }, {passive:false});

  // Extra trick: if mouse moves close to the NO button, move it away
  document.addEventListener('mousemove', (e) => {
    const pointer = { x: e.clientX, y: e.clientY };
    const noRect = noBtn.getBoundingClientRect();
    // compute distance to center of no button
    const center = { x: noRect.left + noRect.width / 2, y: noRect.top + noRect.height / 2 };
    const dx = pointer.x - center.x;
    const dy = pointer.y - center.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // If cursor gets within 110px, make the button jump
    if (dist < 110) {
      // small randomized chance to avoid constant jitter
      if (Math.random() > 0.35) moveNoButton();
    }
  });

  // On window resize, reposition NO to keep it visible
  window.addEventListener('resize', () => {
    // re-place to ensure no overflow
    setTimeout(() => {
      initialPlace();
    }, 120);
  });

  // make sure NO always stays inside the card even if layout changes:
  // if the button somehow goes outside, snap it back on an interval
  const keepInside = setInterval(() => {
    try {
      const wrapRect = buttonsWrap.getBoundingClientRect();
      const noRect = noBtn.getBoundingClientRect();
      let left = parseFloat(noBtn.style.left || 0);
      let top = parseFloat(noBtn.style.top || 0);

      let changed = false;
      if (left + noRect.width > wrapRect.width) {
        left = Math.max(8, wrapRect.width - noRect.width - 8);
        changed = true;
      }
      if (top + noRect.height > wrapRect.height) {
        top = Math.max(8, wrapRect.height - noRect.height - 8);
        changed = true;
      }
      if (left < 0) { left = 8; changed = true; }
      if (top < 0) { top = 8; changed = true; }

      if (changed) {
        noBtn.style.left = left + 'px';
        noBtn.style.top = top + 'px';
      }
    } catch (err) {
      // ignore while layout not ready
    }
  }, 500);

  // kickoff
  document.addEventListener('DOMContentLoaded', () => {
    // small delay so measurements are correct
    setTimeout(() => {
      initialPlace();
    }, 80);
  });

})();