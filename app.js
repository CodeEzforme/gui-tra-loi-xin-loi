(() => {
  'use strict';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stars = document.getElementById('stars');
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('i');
    star.className = 'star';
    const size = i % 5 === 0 ? 3 : 1.5;
    star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;--duration:${2 + Math.random() * 4}s;animation-delay:-${Math.random() * 5}s`;
    stars.append(star);
  }
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-motion');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
  let petalTimer;
  function petals(count = 14) {
    if (reducedMotion || document.hidden) return;
    const container = document.getElementById('petals');
    const available = Math.max(0, 32 - container.children.length);
    for (let i = 0; i < Math.min(count, available); i++) {
      const petal = document.createElement('span');
      petal.className = 'petal';
      petal.style.cssText = `left:${Math.random() * 100}%;--drift:${Math.random() * 200 - 100}px;--fall:${6 + Math.random() * 5}s;animation-delay:${Math.random() * 2}s`;
      petal.addEventListener('animationend', () => petal.remove(), { once: true });
      container.append(petal);
    }
  }
  if (!reducedMotion) { petals(6); petalTimer = setInterval(() => petals(3), 9000); }
  document.getElementById('open-letter').addEventListener('click', () => {
    document.querySelector('.hero-art').classList.add('opened');
    petals(12);
  });
  const messages = [
    'Em không cần phải ổn ngay lúc này.\nCứ cho mình một chút thời gian, Trà nhé.',
    'Cảm xúc của em xứng đáng\nđược lắng nghe thật lòng.',
    'Một ngày không vui\nkhông làm em bớt đáng được yêu thương.',
    'Anh muốn học cách thương em\ntừ cả những điều nhỏ nhất.',
    'Mong hôm nay có một điều dịu dàng\nghé đến bên em.',
    'Khi em sẵn sàng, anh sẽ nghe.\nEm cứ nói bằng nhịp của em thôi.'
  ];
  let messageIndex = 0;
  let messageTimer;
  const message = document.getElementById('gentle-message');
  message.style.whiteSpace = 'pre-line';
  const flower = document.getElementById('flower');
  flower.addEventListener('click', () => {
    clearTimeout(messageTimer);
    messageIndex = (messageIndex + 1) % messages.length;
    message.classList.add('changing');
    flower.classList.remove('bloom');
    void flower.offsetWidth;
    flower.classList.add('bloom');
    messageTimer = setTimeout(() => {
      message.textContent = messages[messageIndex];
      document.getElementById('message-count').textContent = 'Một lời dịu dàng nữa, gửi Trà';
      message.classList.remove('changing');
    }, reducedMotion ? 0 : 180);
    petals(8);
  });
  const hugDialog = document.getElementById('hug-dialog');
  document.getElementById('hug').addEventListener('click', () => {
    petals(20);
    hugDialog.showModal();
  });
  ['close-hug', 'hug-done'].forEach(id => document.getElementById(id).addEventListener('click', () => hugDialog.close()));
  hugDialog.addEventListener('click', event => { if (event.target === hugDialog) { const r = hugDialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) hugDialog.close(); } });
  document.getElementById('time').addEventListener('click', () => {
    document.getElementById('closing-response').textContent = 'Ừ, em cứ dành thời gian cho mình nhé. Anh tôn trọng điều đó. Khi em muốn nói chuyện, anh sẽ lắng nghe.';
  });

  // A quiet, original synthesized melody. Audio begins only after a deliberate tap.
  const soundButton = document.getElementById('sound');
  let context, master, playing = false, melodyTimer, nextNote = 0;
  const notes = [261.63,329.63,392,523.25,440,392,329.63,293.66,261.63,329.63,349.23,440,392,329.63,293.66,261.63];
  function playNote() {
    if (!playing || !context) return;
    const now = context.currentTime;
    const frequency = notes[nextNote++ % notes.length];
    [frequency, frequency / 2].forEach((hz, i) => {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = hz;
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(i ? 0.055 : 0.13, now + 0.035);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 2.4);
      oscillator.connect(envelope).connect(master);
      oscillator.start(now); oscillator.stop(now + 2.5);
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    });
  }
  function stopMusic() {
    playing = false; clearInterval(melodyTimer);
    if (master) { master.gain.cancelScheduledValues(context.currentTime); master.gain.setTargetAtTime(0, context.currentTime, 0.1); }
    soundButton.setAttribute('aria-pressed', 'false');
    document.getElementById('sound-label').textContent = 'Bật giai điệu';
  }
  soundButton.addEventListener('click', async () => {
    if (playing) { stopMusic(); return; }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Audio unavailable');
      context ||= new Audio();
      if (!master) { master = context.createGain(); master.connect(context.destination); }
      await context.resume();
      master.gain.cancelScheduledValues(context.currentTime);
      master.gain.setTargetAtTime(0.6, context.currentTime, 0.2);
      playing = true; playNote(); melodyTimer = setInterval(playNote, 850);
      soundButton.setAttribute('aria-pressed', 'true');
      document.getElementById('sound-label').textContent = 'Tắt giai điệu';
    } catch { document.getElementById('sound-label').textContent = 'Chưa bật được nhạc'; }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopMusic(); });
  window.addEventListener('pagehide', () => { stopMusic(); clearInterval(petalTimer); });
})();
