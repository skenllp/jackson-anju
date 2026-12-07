/* ============================================================
   JACKSON & ANJU — WEDDING INVITATION
   ============================================================ */

/* ---------- CONFIGURATION (edit here) ---------- */
const CONFIG = {
  // Countdown target: 07 January 2027, 10:30 AM India time (Asia/Kolkata, UTC+05:30)
  weddingDate: '2027-01-07T10:30:00+05:30',

  // Engagement: 02 January 2027, 11:00 AM India time
  engagementDate: '2027-01-02T11:00:00+05:30',

  // "View Location" buttons (Google Maps share links). An empty string hides that button.
  engagementMapUrl: 'https://maps.app.goo.gl/FCjZ2546YYEBXGKD9?g_st=iw',
  ceremonyMapUrl: 'https://maps.app.goo.gl/iK4DD3PoRg2rr6be8?g_st=iw',
  jacksonAddressMapUrl: 'https://maps.app.goo.gl/rEw7ou9k5zjGdpje8?g_st=iw'
};

/* ---------- OPENING SEQUENCE TIMING ---------- */
const OPENING = {
  namesLeadSeconds: 1.4,   // names fade in during the final 1.4 s of the opening video
  holdMs: 2000,            // hold the final frame (names visible) this long before the hero
  fallbackNamesMs: 600,    // if the video cannot play, show the names after this delay
  startTimeoutMs: 12000,   // give up waiting if the video has not started playing by then
  maxWaitMs: 30000         // absolute safety net (e.g. video never loads / never ends)
};

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- OPEN INVITATION -> OPENING VIDEO -> HERO ---------- */
  const openSection   = document.getElementById('open');
  const openBtn       = document.getElementById('openBtn');
  const openingVideo  = document.getElementById('openingVideo');
  const skipBtn       = document.getElementById('skipVideo');
  const openingNames  = document.getElementById('openingNames');
  const heroVideo     = document.getElementById('heroVideo');

  let opened = false;

  // Track a failed/unsupported opening video from page load (errors on <source> children fire early,
  // before the guest clicks, because the clip preloads).
  let openingVideoFailed = false;
  openingVideo.addEventListener('error', () => { openingVideoFailed = true; });
  openingVideo.querySelectorAll('source').forEach(src => {
    src.addEventListener('error', () => { openingVideoFailed = true; });
  });

  function primeHeroVideo(){
    // Load and attempt to play the hero video muted; fall back to poster silently.
    heroVideo.load();
    const playPromise = heroVideo.play();
    if (playPromise !== undefined){
      playPromise.then(() => {
        heroVideo.style.opacity = '1';
      }).catch(() => {
        // Autoplay blocked — keep poster visible, try again on first user scroll/tap.
        const retry = () => {
          heroVideo.play().then(() => { heroVideo.style.opacity = '1'; }).catch(()=>{});
          window.removeEventListener('scroll', retry);
          window.removeEventListener('touchstart', retry);
        };
        window.addEventListener('scroll', retry, { once:true, passive:true });
        window.addEventListener('touchstart', retry, { once:true, passive:true });
      });
    }
  }

  function finishOpening(){
    openSection.classList.add('opened');
    setTimeout(() => {
      openSection.style.display = 'none';
      document.body.style.overflow = 'auto';
      document.getElementById('hero').scrollIntoView({ behavior: 'auto' });
    }, 1200);
  }

  function openInvitation(){
    if (opened) return;
    opened = true;

    // Fade the overlay text/button away first, letting the opening video take over the screen.
    openSection.classList.add('revealing');

    let namesShown = false;
    let settled = false;
    let rafId = 0;

    const showNames = () => {
      if (namesShown) return;
      namesShown = true;
      openingNames.classList.add('show');
    };

    // Video is over (or failed): make sure the names are up, hold the last frame, then go to the hero.
    const proceed = () => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(rafId);
      showNames();
      setTimeout(finishOpening, OPENING.holdMs);
    };

    skipBtn.addEventListener('click', () => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(rafId);
      openingVideo.pause();
      finishOpening();
    }, { once: true });

    // Watch the playhead and reveal the names during the last namesLeadSeconds of the clip.
    const watch = () => {
      const d = openingVideo.duration;
      if (isFinite(d) && d > 0 && d - openingVideo.currentTime <= OPENING.namesLeadSeconds){
        showNames();
      }
      if (!settled) rafId = requestAnimationFrame(watch);
    };

    openingVideo.style.display = 'block';
    openingVideo.muted = true;
    try { openingVideo.currentTime = 0; } catch (e) { /* metadata not ready yet */ }

    openingVideo.addEventListener('ended', proceed, { once: true });

    // Errors from <source> children fire on the <source> element, not on the <video>.
    const onFail = () => setTimeout(proceed, OPENING.fallbackNamesMs);
    openingVideo.addEventListener('error', onFail, { once: true });
    openingVideo.querySelectorAll('source').forEach(src => src.addEventListener('error', onFail, { once: true }));
    if (openingVideoFailed || openingVideo.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) onFail();

    // If playback has not actually started after a while (very slow network), don't leave the guest waiting.
    let started = false;
    openingVideo.addEventListener('playing', () => { started = true; }, { once: true });
    setTimeout(() => { if (!started) proceed(); }, OPENING.startTimeoutMs);

    const playPromise = openingVideo.play();
    if (playPromise !== undefined){
      playPromise.then(() => {
        rafId = requestAnimationFrame(watch);
      }).catch(() => {
        // Could not play the opening clip (e.g. blocked) — show the names on the poster, then the hero.
        setTimeout(proceed, OPENING.fallbackNamesMs);
      });
    } else {
      rafId = requestAnimationFrame(watch);
    }

    // Prime the hero video while the opening clip plays so it's ready the instant we arrive.
    setTimeout(primeHeroVideo, 1500);

    // Absolute safety net — the sequence can never get stuck on the opening screen.
    setTimeout(proceed, OPENING.maxWaitMs);
  }

  // Lock scroll until opened (mobile-first single-gesture invitation)
  document.body.style.overflow = 'hidden';
  openBtn.addEventListener('click', openInvitation);
  openBtn.setAttribute('tabindex', '0');

  /* ---------- SCROLL REVEAL ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-scale');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------- LIVE COUNTDOWN ---------- */
  const weddingDate = new Date(CONFIG.weddingDate).getTime();
  const cdDays  = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins  = document.getElementById('cd-mins');
  const cdSecs  = document.getElementById('cd-secs');
  const pad = n => String(n).padStart(2, '0');

  function updateCountdown(){
    let diff = weddingDate - Date.now();
    if (!isFinite(diff) || diff < 0) diff = 0;   // never show negative values
    const days  = Math.floor(diff / (1000*60*60*24));
    const hours = Math.floor((diff / (1000*60*60)) % 24);
    const mins  = Math.floor((diff / (1000*60)) % 60);
    const secs  = Math.floor((diff / 1000) % 60);
    if (cdDays)  cdDays.textContent  = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMins)  cdMins.textContent  = pad(mins);
    if (cdSecs)  cdSecs.textContent  = pad(secs);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- VENUE MAP LINKS (engagement + wedding ceremony) ---------- */
  function bindMapLink(id, url){
    const link = document.getElementById(id);
    if (!link) return;
    if (url){
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener';
    } else {
      link.style.display = 'none'; // no map URL supplied
    }
  }
  bindMapLink('engagementMapLink', CONFIG.engagementMapUrl);
  bindMapLink('ceremonyMapLink', CONFIG.ceremonyMapUrl);
  bindMapLink('jacksonAddressMapLink', CONFIG.jacksonAddressMapUrl);

  /* ---------- BACKGROUND MUSIC ---------- */
  const bgMusic     = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  let musicStarted = false;

  function startMusic(){
    if (musicStarted) return;
    musicStarted = true;
    bgMusic.volume = 0.55;
    bgMusic.play().then(() => {
      musicToggle.classList.add('playing');
    }).catch(() => { /* autoplay blocked — guest can start via the toggle */ });
    musicToggle.classList.add('show');
  }

  musicToggle.addEventListener('click', () => {
    if (bgMusic.paused){
      bgMusic.play().then(() => musicToggle.classList.add('playing')).catch(()=>{});
    } else {
      bgMusic.pause();
      musicToggle.classList.remove('playing');
    }
  });

  // Start music the moment the guest opens the invitation (counts as a user gesture).
  openBtn.addEventListener('click', startMusic);

});
