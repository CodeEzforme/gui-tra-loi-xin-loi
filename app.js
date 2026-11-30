import { createPlaylist } from './playlist.js?v=autostart-2';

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

  // Each part of the letter has its own song. Browser autoplay policy is respected.
  const soundButton = document.getElementById('sound');
  let autoplayBlocked = false;
  let manuallyPaused = false;
  let playbackActive = false;
  let resumeAfterHidden = false;
  let needsAutoStart = true;
  let playRequested = false;
  const musicPrompt = document.getElementById('music-prompt');
  const playlist = createPlaylist(document.getElementById('background-music'), [
    { src: './assets/music/loi-xin-loi-vung-ve.mp3', title: 'Lời Xin Lỗi Vụng Về — Quân A.P' },
    { src: './assets/music/don-gian-anh-yeu-em.mp3', title: 'Đơn Giản Anh Yêu Em — Hồ Quốc Việt' }
  ], ({ playing, requested, pending, title, error, blocked }) => {
    playbackActive = playing;
    playRequested = requested;
    autoplayBlocked = blocked;
    if (playing) { needsAutoStart = false; musicPrompt.hidden = true; }
    else if (blocked || error) musicPrompt.hidden = false;
    soundButton.setAttribute('aria-pressed', String(playing));
    soundButton.setAttribute('aria-label', `${playing ? 'Tắt' : 'Bật'} nhạc: ${title}`);
    soundButton.title = title;
    document.getElementById('sound-label').textContent = blocked ? 'Chạm để bật nhạc' : error ? 'Thử bật lại nhạc' : playing ? 'Tắt nhạc' : pending ? 'Đang mở nhạc…' : 'Bật nhạc';
  });
  soundButton.addEventListener('click', () => {
    manuallyPaused = playRequested;
    if (manuallyPaused) musicPrompt.hidden = true;
    void playlist.toggle();
  });
  document.getElementById('start-music').addEventListener('click', () => {
    manuallyPaused = false;
    void playlist.play();
  });
  function resumeOnGesture(event) {
    if (event.target.closest?.('#sound, #start-music') || (!needsAutoStart && !autoplayBlocked) || manuallyPaused || document.hidden) return;
    void playlist.play();
  }
  // A tap or key press can unlock sound when the initial autoplay attempt is denied.
  document.addEventListener('click', resumeOnGesture, { capture: true });
  document.addEventListener('touchend', resumeOnGesture, { capture: true, passive: true });
  document.addEventListener('keydown', resumeOnGesture, { capture: true });
  document.addEventListener('pointerdown', resumeOnGesture, { capture: true, passive: true });
  // Scrolling alone does not unlock sound on every browser, but retry when it is allowed.
  let scrollRetryAt = 0;
  window.addEventListener('scroll', event => {
    if (Date.now() - scrollRetryAt < 1200 || playRequested) return;
    scrollRetryAt = Date.now();
    resumeOnGesture(event);
  }, { passive: true });

  let reachedQuietSection = false;
  function switchToQuietSong() {
    if (reachedQuietSection) return;
    reachedQuietSection = true;
    const retryOnGesture = autoplayBlocked;
    playlist.select(1);
    // Keep the autoplay fallback armed after selecting a different song.
    if (retryOnGesture && !manuallyPaused) autoplayBlocked = true;
  }
  const quietHeading = document.getElementById('little-title');
  if ('IntersectionObserver' in window) {
    const musicObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        switchToQuietSong();
        musicObserver.disconnect();
      }
    }, { rootMargin: '0px 0px -35% 0px', threshold: 0 });
    musicObserver.observe(quietHeading);
  } else {
    const checkQuietSection = () => {
      const bounds = quietHeading.getBoundingClientRect();
      if (bounds.top < window.innerHeight * 0.65 && bounds.bottom > 0) {
        switchToQuietSong();
        window.removeEventListener('scroll', checkQuietSection);
      }
    };
    window.addEventListener('scroll', checkQuietSection, { passive: true });
    checkQuietSection();
  }
  void playlist.play();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { resumeAfterHidden = playbackActive; playlist.stop(); }
    else if (resumeAfterHidden && !manuallyPaused) { resumeAfterHidden = false; void playlist.play(); }
  });
  window.addEventListener('pagehide', () => { playlist.stop(); clearInterval(petalTimer); });
})();
