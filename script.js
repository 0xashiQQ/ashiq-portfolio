/**
 * 0xashiQ Unified Tactical Cyber Engine (v3.0.0)
 * Dual-Architecture Engine powering:
 * 1. index.html - Denis Turbin Hardware TV Console ("A Portfolio You Watch")
 * 2. dev.html   - Termix OS Retro Monochrome CRT Terminal & Security HUD
 *
 * Capabilities:
 * - Zero-latency Web Audio Synthesizer (clicks, chimes, static, dial ratchets)
 * - Hardware TV Channel Switching (A1: Community, A2: SMC/ICT, A3: Anti-Raid, A4: Gann)
 * - Review quotes slider & likes appreciation counter
 * - Quick email copy with animated feedback
 * - Physical tactile rotary knobs & push buttons
 * - Persistent Theme System (Matrix Green / Phosphor Amber / Cyber Cyan)
 * - Interactive Neofetch Terminal CLI for dev.html
 * - Fullscreen Matrix Digital Rain Overlay
 * - Encrypted Transmission Simulator
 * - Real-time VCR Timecode & UTC Telemetry Clock
 */

(function () {
  'use strict';

  // =========================================================================
  // 1. WEB AUDIO SYNTHESIZER (Mechanical Clicks, Dials & Chimes)
  // =========================================================================
  let audioCtx = null;
  let sfxEnabled = true;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
  }

  function playTone(freq = 800, type = 'sine', duration = 0.05, gainVal = 0.04) {
    if (!sfxEnabled) return;
    try {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio autoplay policy fallback
    }
  }

  function playKeyClick() {
    playTone(1150, 'triangle', 0.025, 0.03);
  }

  function playSuccessChime() {
    playTone(520, 'sine', 0.08, 0.05);
    setTimeout(() => playTone(880, 'sine', 0.12, 0.05), 90);
  }

  function playAlertChime() {
    playTone(320, 'sawtooth', 0.08, 0.06);
    setTimeout(() => playTone(240, 'sawtooth', 0.12, 0.06), 90);
  }

  function playChannelStatic() {
    if (!sfxEnabled) return;
    playTone(180, 'sawtooth', 0.07, 0.05);
    setTimeout(() => playTone(440, 'square', 0.05, 0.03), 40);
  }

  function playKnobClick() {
    playTone(420, 'triangle', 0.03, 0.06);
  }

  // SFX Toggle on dev.html top nav
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxStatus = document.getElementById('sfxStatus');
  const sfxIcon = document.getElementById('sfxIcon');

  if (sfxToggleBtn) {
    sfxToggleBtn.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      if (sfxEnabled) {
        if (sfxStatus) sfxStatus.textContent = 'SFX: ON';
        if (sfxIcon) sfxIcon.textContent = '[SFX]';
        initAudio();
        playSuccessChime();
      } else {
        if (sfxStatus) sfxStatus.textContent = 'SFX: OFF';
        if (sfxIcon) sfxIcon.textContent = '[MUT]';
      }
    });
  }

  // SFX Toggle on index.html TV Hardware Deck
  const deckAudioBtn = document.getElementById('deckAudioBtn');
  const deckAudioIco = document.getElementById('deckAudioIco');

  if (deckAudioBtn) {
    deckAudioBtn.addEventListener('click', () => {
      sfxEnabled = !sfxEnabled;
      if (deckAudioIco) {
        deckAudioIco.textContent = sfxEnabled ? '[SFX]' : '[MUT]';
      }
      if (sfxEnabled) {
        initAudio();
        playSuccessChime();
      }
    });
  }

  // Audio trigger on portal navigation buttons
  document.querySelectorAll('.portal-toggle-btn, .hero-portal-btn, .deck-portal-btn, .deck-portal-deck-btn, .vcr-dev-portal-btn, .termix-portal-link').forEach(btn => {
    btn.addEventListener('click', () => {
      playSuccessChime();
    });
  });

  // =========================================================================
  // 2. THEME ENGINE (Matrix Green / Amber / Cyan)
  // =========================================================================
  const themes = ['matrix', 'amber', 'cyan'];
  let currentThemeIndex = 0;
  const htmlRoot = document.documentElement;

  function applyTheme(themeName) {
    htmlRoot.setAttribute('data-theme', themeName);
    const themeLabel = document.getElementById('currentThemeLabel');
    if (themeLabel) {
      themeLabel.textContent = themeName.toUpperCase();
    }
    const deckThemeIco = document.getElementById('deckThemeIco');
    if (deckThemeIco) {
      deckThemeIco.textContent = themeName === 'amber' ? '[AMB]' : (themeName === 'cyan' ? '[CYN]' : '[MTX]');
    }
    localStorage.setItem('0xashiQ_theme', themeName);
  }

  const savedTheme = localStorage.getItem('0xashiQ_theme');
  if (savedTheme && themes.includes(savedTheme)) {
    currentThemeIndex = themes.indexOf(savedTheme);
    applyTheme(savedTheme);
  }

  window.cycleTheme = function () {
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    applyTheme(themes[currentThemeIndex]);
    playTone(950, 'sine', 0.05, 0.04);
  };

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', window.cycleTheme);
  }

  const deckThemeBtn = document.getElementById('deckThemeBtn');
  if (deckThemeBtn) {
    deckThemeBtn.addEventListener('click', window.cycleTheme);
  }

  // =========================================================================
  // 3. HARDWARE TV CONSOLE CHANNELS & BROADCAST (index.html)
  // =========================================================================
  const tvChannels = [
    {
      id: 'A1',
      channelName: 'all',
      title: 'Name: ashiQ',
      subtitle: 'Blockchain Developer and Smart Contract Engineer',
      status: 'PROFILE OVERVIEW',
      rating: 'AVAILABLE FOR HIRE',
      whoAmI: 'I am a Blockchain Developer and Builder passionate about the foundational mechanics of decentralized networks. My primary research focuses on consensus mechanisms network security and scalability in distributed systems.',
      whatIDo: 'Along with blockchain development I manage and protect Web3 communities. I create custom 24/7 moderation and security bots that automate server administration prevent phishing and raid attacks and support long term member growth.',
      cassette: '0xashiQ // DEV & COMMUNITY LEAD',
      price: 'DEVELOPER',
      ledTicker: '0xashiQ // BLOCKCHAIN DEV & COMMUNITY LEAD'
    },
    {
      id: 'A2',
      channelName: 'community',
      title: 'Web3 Community Management',
      subtitle: 'MODERATION & LEADERSHIP RECORD',
      status: 'COMMUNITY LEAD',
      rating: '5 PROJECTS',
      whoAmI: 'Experienced Community Manager with a proven track record leading high growth Web3 servers and protocol communities. Specialist in zero trust moderation architectures Discord server hardening anti raid defenses and custom moderation bot deployments.',
      whatIDo: 'Server administration and active moderation for Darkhorse (Community Admin) Acepyr (Community Admin) DAWN Internet (Solana DePIN) Utexo (Community Mod) and Retium Chain (Community Mod). Safeguarding discussion channels and driving organic retention.',
      cassette: 'COMMUNITY EXPERIENCE // 5 ECOSYSTEMS',
      price: 'ACTIVE',
      ledTicker: 'COMMUNITY EXPERIENCE // DARKHORSE // ACEPYR // DAWN INTERNET // UTEXO // RETIUM CHAIN'
    },
    {
      id: 'A4',
      channelName: 'services',
      title: 'Services & Bot Safety',
      subtitle: 'COMMUNITY ARCHITECTURE & SECURITY BOTS',
      status: 'SERVICES & DEFENSE',
      rating: 'CUSTOM ARCHITECTURE',
      whoAmI: 'Provider of specialized Web3 community services custom 24/7 bot architecture and consensus protocol research.',
      whatIDo: 'Deploying automated anti raid gates honeypot traps SIWE token verification and managing high growth crypto communities with dedicated 24/7 support.',
      cassette: 'SERVICES & BOT DEFENSE SUITE',
      price: 'AVAILABLE',
      ledTicker: 'SERVICES & BOT SAFETY // CUSTOM SENTINELS & ARCHITECTURE'
    }
  ];

  let currentChannelIndex = 0;

  function renderChannel(index) {
    const data = tvChannels[index];
    if (!data) return;

    // Elements
    const channelIndicator = document.getElementById('channelIndicator');
    const showcaseTitle = document.getElementById('showcaseTitle');
    const showcaseSubtitle = document.getElementById('showcaseSubtitle');
    const showcaseDesc = document.getElementById('showcaseDesc');
    const cassetteTitle = document.getElementById('cassetteTitle');
    const tapePriceSticker = document.querySelector('.tape-price-sticker');
    const ledText = document.getElementById('ledText');
    const ledChannel = document.querySelector('.led-channel');
    const centerCard = document.getElementById('centerCard');

    if (channelIndicator) channelIndicator.textContent = data.id;
    if (ledChannel) ledChannel.textContent = data.id;
    if (ledText) ledText.textContent = data.ledTicker;
    if (cassetteTitle) cassetteTitle.textContent = data.cassette;
    if (tapePriceSticker) tapePriceSticker.textContent = data.price;

    if (centerCard) {
      centerCard.style.opacity = '0.3';
      setTimeout(() => { centerCard.style.opacity = '1'; }, 100);

      const tagStatus = centerCard.querySelector('.tag-status');
      const tagRating = centerCard.querySelector('.tag-rating');
      if (tagStatus) tagStatus.textContent = data.status;
      if (tagRating) tagRating.textContent = data.rating;
    }

    if (showcaseTitle) showcaseTitle.textContent = data.title;
    if (showcaseSubtitle) showcaseSubtitle.textContent = data.subtitle;

    if (showcaseDesc && data.whoAmI && data.whatIDo) {
      showcaseDesc.innerHTML = `
        <div class="overview-card-block">
          <h3 class="overview-section-title">Who I Am</h3>
          <p class="overview-section-desc">${data.whoAmI}</p>
        </div>
        <div class="overview-card-block">
          <h3 class="overview-section-title">What I Do</h3>
          <p class="overview-section-desc">${data.whatIDo}</p>
        </div>
      `;
    }

    // Update active tab in header
    document.querySelectorAll('.tv-filter-tabs .tv-tab').forEach(tab => {
      const tabChannel = tab.getAttribute('data-channel');
      if (tabChannel === data.channelName || (data.channelName === 'all' && tabChannel === 'all')) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    playChannelStatic();
  }

  function nextChannel() {
    currentChannelIndex = (currentChannelIndex + 1) % tvChannels.length;
    renderChannel(currentChannelIndex);
  }

  function prevChannel() {
    currentChannelIndex = (currentChannelIndex - 1 + tvChannels.length) % tvChannels.length;
    renderChannel(currentChannelIndex);
  }

  // Channel Browse buttons
  const nextChannelBtn = document.getElementById('nextChannelBtn');
  if (nextChannelBtn) nextChannelBtn.addEventListener('click', nextChannel);

  const allProjectsBtn = document.getElementById('allProjectsBtn');
  if (allProjectsBtn) {
    allProjectsBtn.addEventListener('click', () => {
      playKeyClick();
      nextChannel();
    });
  }

  const vcrNextBtn = document.getElementById('vcrNextBtn');
  if (vcrNextBtn) vcrNextBtn.addEventListener('click', nextChannel);

  const vcrPrevBtn = document.getElementById('vcrPrevBtn');
  if (vcrPrevBtn) vcrPrevBtn.addEventListener('click', prevChannel);

  // TV Tabs Click
  document.querySelectorAll('.tv-filter-tabs .tv-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-channel');
      playKeyClick();
      if (target === 'community') {
        window.showDeckView('community');
      } else if (target === 'bot-safety') {
        window.showDeckView('bot-safety');
      } else if (target === 'services') {
        window.showDeckView('services');
      } else if (target === 'smc-ict') {
        window.showDeckView('work');
        currentChannelIndex = 1;
        renderChannel(1);
      } else {
        window.showDeckView('work');
        currentChannelIndex = 0;
        renderChannel(0);
      }
    });
  });

  // =========================================================================
  // 4. FOUNDER REVIEWS SLIDER (index.html)
  // =========================================================================
  const clientReviews = [
    {
      counter: '1/3',
      quote: '"ashiQ scaled our community retention and protected our channels from Day 1. His 24/7 custom moderation bots and onboarding workflows kept chat active and completely free of spam."',
      author: 'Community Lead for Web3 Protocol Ecosystem'
    },
    {
      counter: '2/3',
      quote: '"Unmatched dedication to server safety and community growth. When coordinated phishing bots hit our server, ashiQ\'s automated sentinel neutralized them in seconds."',
      author: 'Moderator Lead for DePIN Wireless Network'
    },
    {
      counter: '3/3',
      quote: '"Deep technical grasp of blockchain consensus and automated tooling combined with genuine community empathy. An irreplaceable community lead and builder."',
      author: 'Ecosystem Lead for Layer 1 Infra'
    }
  ];
  let reviewIndex = 0;

  function renderReview(idx) {
    const rev = clientReviews[idx];
    if (!rev) return;
    const revCounter = document.getElementById('revCounter');
    const reviewQuote = document.getElementById('reviewQuote');
    const reviewAuthor = document.getElementById('reviewAuthor');

    if (revCounter) revCounter.textContent = rev.counter;
    if (reviewQuote) reviewQuote.textContent = rev.quote;
    if (reviewAuthor) reviewAuthor.textContent = rev.author;
    playKeyClick();
  }

  const prevRevBtn = document.getElementById('prevRevBtn');
  if (prevRevBtn) {
    prevRevBtn.addEventListener('click', () => {
      reviewIndex = (reviewIndex - 1 + clientReviews.length) % clientReviews.length;
      renderReview(reviewIndex);
    });
  }

  const nextRevBtn = document.getElementById('nextRevBtn');
  if (nextRevBtn) {
    nextRevBtn.addEventListener('click', () => {
      reviewIndex = (reviewIndex + 1) % clientReviews.length;
      renderReview(reviewIndex);
    });
  }

  // =========================================================================
  // 5. QUICK EMAIL COPY
  // =========================================================================

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyTooltip = document.getElementById('copyTooltip');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = 'tobiweb377x@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        if (copyTooltip) copyTooltip.textContent = 'COPIED TO CLIPBOARD ✓';
        playSuccessChime();
        setTimeout(() => {
          if (copyTooltip) copyTooltip.textContent = 'CLICK TO COPY';
        }, 2000);
      }).catch(() => {
        if (copyTooltip) copyTooltip.textContent = 'COPIED ✓';
        setTimeout(() => {
          if (copyTooltip) copyTooltip.textContent = 'CLICK TO COPY';
        }, 2000);
      });
    });
  }

  // Rotary Knobs Rotation & Tactical Hardware Switching
  let knobDegLeft = 0;
  let knobDegRight = 0;
  const knobLeft = document.getElementById('knobLeft');
  const knobRight = document.getElementById('knobRight');

  if (knobLeft) {
    knobLeft.addEventListener('click', () => {
      knobDegLeft += 45;
      knobLeft.style.transform = `rotate(${knobDegLeft}deg)`;
      playKnobClick();
      nextChannel();
    });
  }
  if (knobRight) {
    knobRight.addEventListener('click', () => {
      knobDegRight += 45;
      knobRight.style.transform = `rotate(${knobDegRight}deg)`;
      playKnobClick();
      cycleTheme();
    });
  }

  // Center Card Nav Tab Switching
  document.querySelectorAll('.mockup-nav-links .m-link').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-mock-tab');
      if (!targetTab) return;
      playKeyClick();
      document.querySelectorAll('.mockup-nav-links .m-link').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const tabs = {
        overview: 'tabContentPlaybook',
        about: 'tabContentPlaybook',
        playbook: 'tabContentPlaybook',
        identity: 'tabContentIdentity',
        proof: 'tabContentProof',
        funnel: 'tabContentIdentity',
        telemetry: 'tabContentProof',
        orderflow: 'tabContentProof'
      };

      Object.values(tabs).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });

      const activeEl = document.getElementById(tabs[targetTab]);
      if (activeEl) activeEl.classList.remove('hidden');
    });
  });

  // Live VCR Signal Oscilloscope Canvas
  const oscCanvas = document.getElementById('vcrOscilloscope');
  if (oscCanvas) {
    const octx = oscCanvas.getContext('2d');
    let phase = 0;
    function drawOscilloscope() {
      octx.clearRect(0, 0, oscCanvas.width, oscCanvas.height);
      octx.strokeStyle = '#22c55e';
      octx.lineWidth = 1.2;
      octx.beginPath();
      const mid = oscCanvas.height / 2;
      for (let x = 0; x < oscCanvas.width; x++) {
        const y = mid + Math.sin((x * 0.22) + phase) * (mid * 0.7) * (Math.sin(phase * 0.6) * 0.35 + 0.65);
        if (x === 0) octx.moveTo(x, y);
        else octx.lineTo(x, y);
      }
      octx.stroke();
      phase += 0.08;
      requestAnimationFrame(drawOscilloscope);
    }
    drawOscilloscope();
  }

  // Live SMC Financial Telemetry Ticker Rotator
  const vcrTickerContent = document.getElementById('vcrTickerContent');
  if (vcrTickerContent) {
    const tickerItems = [
      'LIVE MARKET SYNCING //',
      'SESSION SCANNING //',
      'GUARDIANSHIELD: 4 Guilds Secured // Latency < 15ms // EIP-4361 SIWE: 100% OK',
      'ICT SESSION MONITOR // APEX ALPHA 16.5k MEMBERS'
    ];
    const currentKillzone = () => {
      const hour = new Date().getUTCHours();
      if (hour >= 7 && hour < 11) return 'LONDON KILLZONE ACTIVE';
      if (hour >= 12 && hour < 16) return 'NEW YORK KILLZONE ACTIVE';
      if (hour >= 20 || hour < 2) return 'ASIA KILLZONE ACTIVE';
      return 'MARKET SESSION QUIET';
    };
    const refreshMarket = async () => {
      tickerItems[1] = currentKillzone() + ' // ICT SESSION LIVE';
      try {
        const response = await fetch('/api/market');
        const data = await response.json();
        if (data && data.BTC && data.ETH && data.SOL) {
          const line = ['BTC', 'ETH', 'SOL'].map(key => {
            const item = data[key];
            return key + ' $' + Math.round(item.usd) + ' ' + item.change.toFixed(2) + 'pct';
          }).join(' // ');
          tickerItems[0] = 'LIVE ' + line + ' // ' + currentKillzone();
          tickerItems[3] = currentKillzone() + ' // ' + line;
          tickerIdx = 0;
          vcrTickerContent.textContent = tickerItems[0];
          vcrTickerContent.style.opacity = '1';
        }
      } catch (error) {
        tickerItems[0] = 'LIVE MARKET UNAVAILABLE //';
        vcrTickerContent.textContent = tickerItems[0];
      }
    };
    refreshMarket();
    window.setInterval(refreshMarket, 60000);
    let tickerIdx = 0;
    setInterval(() => {
      tickerIdx = (tickerIdx + 1) % tickerItems.length;
      if (vcrTickerContent) {
        vcrTickerContent.style.opacity = '0';
        vcrTickerContent.style.transition = 'opacity 0.25s';
        setTimeout(() => {
          vcrTickerContent.textContent = tickerItems[tickerIdx];
          vcrTickerContent.style.opacity = '1';
        }, 250);
      }
    }, 4500);
  }

  // =========================================================================
  // 6. GLOBAL DECK VIEW & OVERLAYS SWITCHER (index.html)
  // =========================================================================
  window.showDeckView = function (view) {
    playKeyClick();
    const caseView = document.getElementById('caseView');
    const communityProjectsOverlay = document.getElementById('communityProjectsOverlay');
    const safetyBotOverlay = document.getElementById('safetyBotOverlay');
    const servicesOverlay = document.getElementById('servicesOverlay');
    const contactOverlay = document.getElementById('contactOverlay');
    const ledText = document.getElementById('ledText');

    // Reset button active classes
    const btns = ['btnWork', 'btnAbout', 'btnCommunity', 'btnBotSafety', 'btnServices', 'btnContactDeck'];
    btns.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) btn.classList.remove('active');
    });

    // Reset TV Filter tabs
    document.querySelectorAll('.tv-filter-tabs .tv-tab').forEach(tab => {
      tab.classList.remove('active');
    });

    // Hide all views & overlays by default
    if (caseView) caseView.style.display = 'none';
    if (communityProjectsOverlay) communityProjectsOverlay.classList.add('hidden');
    if (safetyBotOverlay) safetyBotOverlay.classList.add('hidden');
    if (servicesOverlay) servicesOverlay.classList.add('hidden');
    if (contactOverlay) contactOverlay.classList.add('hidden');

    if (view === 'work') {
      const btnWork = document.getElementById('btnWork');
      if (btnWork) btnWork.classList.add('active');
      const allTab = document.querySelector('.tv-filter-tabs .tv-tab[data-channel="all"]');
      if (allTab) allTab.classList.add('active');
      if (caseView) caseView.style.display = 'block';
      if (ledText) ledText.textContent = tvChannels[currentChannelIndex].ledTicker;
    } else if (view === 'community') {
      const btnComm = document.getElementById('btnCommunity');
      if (btnComm) btnComm.classList.add('active');
      const commTab = document.querySelector('.tv-filter-tabs .tv-tab[data-channel="community"]');
      if (commTab) commTab.classList.add('active');
      if (communityProjectsOverlay) communityProjectsOverlay.classList.remove('hidden');
      if (ledText) ledText.textContent = 'COMMUNITY // SCALED PROTOCOLS & HIGH-RETENTION DAOS';
    } else if (view === 'bot-safety') {
      window.showDeckView('services');
      return;
    } else if (view === 'about') {
      const btnAbout = document.getElementById('btnAbout');
      if (btnAbout) btnAbout.classList.add('active');
      if (caseView) caseView.style.display = 'block';
      // Flash left CRT screen highlight
      const leftPanel = document.querySelector('.crt-panel-left');
      if (leftPanel) {
        leftPanel.style.borderColor = 'var(--primary)';
        leftPanel.style.boxShadow = '0 0 25px var(--primary-glow)';
        setTimeout(() => {
          leftPanel.style.borderColor = '';
          leftPanel.style.boxShadow = '';
        }, 1200);
      }
      if (ledText) ledText.textContent = 'PROFILE // ASHIQ (0xashiQ) COMMUNITY ARCHITECT & TRADER';
    } else if (view === 'services') {
      const btnServices = document.getElementById('btnServices');
      if (btnServices) btnServices.classList.add('active');
      const servicesTab = document.querySelector('.tv-filter-tabs .tv-tab[data-channel="services"]');
      if (servicesTab) servicesTab.classList.add('active');
      if (servicesOverlay) servicesOverlay.classList.remove('hidden');
      if (ledText) ledText.textContent = 'SERVICES & BOT SAFETY // COMMUNITY LEAD & CUSTOM BOTS';
    } else if (view === 'contact') {
      const btnContactDeck = document.getElementById('btnContactDeck');
      if (btnContactDeck) btnContactDeck.classList.add('active');
      if (contactOverlay) contactOverlay.classList.remove('hidden');
      if (ledText) ledText.textContent = 'TRANSMISSION // ENCRYPTED DISPATCH FREQUENCY OPEN';
    }
  };



  window.toggleServicesView = function (show) {
    if (show) {
      window.showDeckView('services');
    } else {
      window.showDeckView('work');
    }
  };

  window.toggleContactView = function (show) {
    if (show) {
      window.showDeckView('contact');
    } else {
      window.showDeckView('work');
    }
  };

  // START A PROJECT button opens contact overlay
  const openContactBtn = document.getElementById('openContactBtn');
  if (openContactBtn) {
    openContactBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.showDeckView('contact');
    });
  }

  // TV Embedded Contact Form Submission
  const tvContactForm = document.getElementById('tvContactForm');
  const tvFormStatus = document.getElementById('tvFormStatus');
  if (tvContactForm) {
    tvContactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      playKeyClick();
      const name = document.getElementById('tvName').value.trim();
      const x = document.getElementById('tvX').value.trim();
      const tg = document.getElementById('tvTg').value.trim();
      const message = document.getElementById('tvMsg').value.trim();
      const words = message.split(/\s+/).filter(Boolean).length;
      if (!name || !x || !tg) {
        tvFormStatus.textContent = 'NAME, X HANDLE AND TELEGRAM HANDLE ARE REQUIRED';
        tvFormStatus.style.color = 'var(--danger)';
        return;
      }
      if (words < 10) {
        tvFormStatus.textContent = 'MESSAGE MUST BE AT LEAST 10 WORDS';
        tvFormStatus.style.color = 'var(--danger)';
        return;
      }
      tvFormStatus.textContent = 'TRANSMITTING...';
      tvFormStatus.style.color = 'var(--warning)';
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, x, telegram: tg, message })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'TRANSMISSION FAILED');
        playSuccessChime();
        tvFormStatus.textContent = data.note || 'TRANSMISSION RECEIVED';
        tvFormStatus.style.color = 'var(--primary)';
        setTimeout(() => tvContactForm.reset(), 4000);
      } catch (err) {
        tvFormStatus.textContent = err.message.toUpperCase();
        tvFormStatus.style.color = 'var(--danger)';
      }
    });
  }

  // Real-time VCR Timecode ticker
  let vcrSeconds = 252; // 0:04:12
  const vcrTimecode = document.getElementById('vcrTimecode');
  if (vcrTimecode) {
    setInterval(() => {
      vcrSeconds++;
      const hrs = Math.floor(vcrSeconds / 3600);
      const mins = String(Math.floor((vcrSeconds % 3600) / 60)).padStart(2, '0');
      const secs = String(vcrSeconds % 60).padStart(2, '0');
      vcrTimecode.textContent = `SP ${hrs}:${mins}:${secs}`;
    }, 1000);
  }

  // =========================================================================
  // 7. LIVE UTC TELEMETRY CLOCK (dev.html)
  // =========================================================================
  const liveClock = document.getElementById('liveClock');
  function updateLiveClock() {
    const now = new Date();
    const utcHours = String(now.getUTCHours()).padStart(2, '0');
    const utcMins = String(now.getUTCMinutes()).padStart(2, '0');
    const utcSecs = String(now.getUTCSeconds()).padStart(2, '0');
    if (liveClock) {
      liveClock.textContent = `${utcHours}:${utcMins}:${utcSecs} UTC`;
    }
  }
  setInterval(updateLiveClock, 1000);
  updateLiveClock();

  // =========================================================================
  // 8. TEXT SCRAMBLE / CIPHER DECRYPTION EFFECT
  // =========================================================================
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:,.<>?/";
  function scrambleText(element, originalText) {
    let iteration = 0;
    const interval = setInterval(() => {
      element.innerText = originalText
        .split("")
        .map((char, index) => {
          if (index < iteration) {
            return originalText[index];
          }
          if (char === " " || char === "<" || char === ">" || char === "/") return char;
          return letters[Math.floor(Math.random() * letters.length)];
        })
        .join("");

      if (iteration >= originalText.length) {
        clearInterval(interval);
      }
      iteration += 1 / 2;
    }, 30);
  }

  const glitchTitles = document.querySelectorAll('.glitch-title');
  glitchTitles.forEach(el => {
    const rawText = el.getAttribute('data-value') || el.innerText;
    scrambleText(el, rawText);
    el.addEventListener('mouseenter', () => {
      playKeyClick();
      scrambleText(el, rawText);
    });
  });

  // =========================================================================
  // 9. INTERACTIVE NEOFETCH TERMINAL CLI (dev.html)
  // =========================================================================
  const terminalInput = document.getElementById('terminalInput');
  const terminalHistory = document.getElementById('terminalHistory') || document.getElementById('termixHistory');
  const terminalScreen = document.getElementById('terminalScreen') || document.querySelector('.termix-console-area') || document.querySelector('.termix-terminal-shell');
  const clearTermBtn = document.getElementById('clearTermBtn');
  const matrixRainBtn = document.getElementById('matrixRainBtn');

  const commandHistory = [];
  let historyIndex = -1;

  const terminalCommands = {
    help: () => `
╔══════════════════════════════════════════════════════════════════════════════╗
║                    0xashiQ TERMIX OS // COMMAND DIRECTORY                     ║
╚══════════════════════════════════════════════════════════════════════════════╝

  /help             // Display this available commands index
  /ai QUESTION      // Ask the AI assistant anything about 0xashiQ and his work
  /who is ashiq     // Comprehensive identity architecture background & missions
  /experience       // Web3 communities managed (Darkhorse Acepyr etc.)
  /ecosystem        // Switch to Ecosystem Builds & server safety architecture
  /repos            // Switch to GitHub Repositories & dev tools
  /terminal         // Switch to Core CLI terminal session
  /skills           // Inspect technical languages security stacks & proficiency
  /projects         // View active bot daemons microservices & open source projects
  /bots             // Live telemetry on Discord & Telegram security daemons
  /safety           // Review server hardening anti raid & anti nuke defenses
  /resume           // Display full developer & security credentials
  /contact          // View direct communication frequencies (Discord TG Email)
  /management       // Switch to Denis Turbin Community TV Console
  /theme [arg]      // Change HUD palette ('matrix' 'amber' 'cyan')
  /matrix           // Engage full screen digital rain sequence
  /clear            // Purge terminal console history
    `,

    whois: () => `
╔══════════════════════════════════════════════════════════════════════════════╗
║                         WHO IS ashiQ? (@0xashiQ_)                            ║
╚══════════════════════════════════════════════════════════════════════════════╝

● PROFILE & IDENTITY:
  ashiQ (@0xashiQ_) is a Blockchain Developer and Builder passionate about the foundations
  of blockchain technology especially the consensus mechanisms that power decentralized
  networks (security trust and scalability).

  In addition to development an experienced Community Manager with a proven ability to
  grow engage and protect online communities using custom 24/7 moderation and security
  bots that automate management tasks and support sustainable growth.

● CORE DISCIPLINES:
  1. Blockchain Development & Bot Engineering:
     Smart contracts Discord & Telegram anti raid sentinels low latency webhook
     pipelines and custom automation daemons for Web3 projects.
  2. Community Architecture & Growth:
     Zero trust member onboarding funnels automated role verification gates
     and 24/7 engagement strategies that spike organic chat retention.
  3. Security & Anti Raid Systems:
     SIWE token gating (EIP 4361) permission drift locks and honeypot scam deflectors.

● NAVIGATION:
  • /ecosystem  // View custom bots & server safety architectures
  • /repos      // Inspect open source tools & dev repositories
  • /skills     // View technical stack & proficiency breakdown
  • /contact    // Direct communication channels (Twitter: @0xashiQ_ Telegram Email)
    `,

    about: () => `
[ABOUT ashiQ (@0xashiQ_)]
Blockchain Developer / Builder & Expert in Community Management.
Building custom Web3 bot engines high retention Discord/Telegram communities and zero trust security architectures.
Status   : Open to Blockchain Dev & Community Lead roles
Location : Remote / Global
Twitter  : @0xashiQ_
    `,

    ecosystem: () => {
      window.switchTermixWorkspace('ecosystem');
      return `
[ECOSYSTEM ARCHITECTURES & PRODUCTION BUILDS]
Switched to 03. ECOSYSTEM BUILDS workspace.
● GuardianShield v3.2     : Anti Raid Sentinel Daemon (Node.js Discord.js Redis)
● Sentinel Webhook Relay  : Sub 12ms TradingView Webhook Bridge (TypeScript HMAC)
● SMC Liquidity Radar Bot : Algorithmic FVG & Market Structure Scanner (Python)
● TokenGate SIWE Gate     : Zero Trust EIP 4361 Web3 Token Verifier (Ethers.js)
      `;
    },

    repos: () => {
      window.switchTermixWorkspace('repos');
      return `
[DEV TOOLS & REPOSITORIES]
Switched to 02. REPOSITORIES & DEV TOOLS workspace.
• 0xashiQ/cyberlens       // Automated recon pipeline (Go / Docker / Kali)
• 0xashiQ/termvault       // Terminal credential vault (Rust / Argon2id)
• 0xashiQ/smc radar core  // Algorithmic market structure engine (Python / CCXT)
• 0xashiQ/tokengate siwe  // Zero trust token authentication service (TypeScript / SIWE)
      `;
    },

    terminal: () => {
      window.switchTermixWorkspace('cli');
      return "Switched to 01. TERMINAL workspace.";
    },

    skills: () => `
[TECHNICAL INVENTORY]
  TypeScript & Modern JS : [███████████████████ ] 95%
  Python (Bots / Sec)    : [██████████████████  ] 92%
  Linux & Kali Tooling   : [██████████████████  ] 90%
  Discord.js / Webhooks  : [███████████████████ ] 96%
  Docker & Deployment    : [█████████████████   ] 88%
  Next.js 14 & React     : [██████████████████  ] 93%
    `,

    experience: () => `
[COMMUNITY EXPERIENCE]
1. Darkhorse
   Bitcoin native launchpad built on RGB v0.11. Users issue and trade RGB assets with swap and a self custodial wallet.
2. Acepyr
   Prediction market for open ended questions and debates. Users stake on claims and trade YES and NO belief tokens on Base. The live product is a play money testnet.
3. DAWN Internet
   Decentralized broadband network on Solana that lets people share internet capacity and earn rewards. Operators run nodes verified by backhaul location and frequency proofs.
4. Utexo
   Bitcoin native execution and settlement layer for stablecoin payments. USDT is issued and transferred through RGB with private client side validation and Bitcoin anchored settlement.
5. Retium Chain
   Layer 1 blockchain built on prime number mathematics. Parallel blocks and deterministic finality in milliseconds with post quantum signatures and WebAssembly contracts.
    `,

    projects: () => `
[FEATURED MISSIONS]
1. GuardianShield v3.2 Anti Raid Sentinel Daemon (Node.js Discord.js Redis)
2. Sentinel Relay     // TradingView to Discord/TG Webhook Dispatcher (<12ms)
3. SMC Liquidity Radar  Algorithmic FVG & Market Structure Scanner (Python)
4. CyberLens Scanner  // Automated reconnaissance & vulnerability scanner (Go)
5. TermVault CLI      // Zero knowledge encrypted credential vault (Rust)
6. TokenGate Auth     // Cryptographic Web3 token verification (Ethers.js)
    `,

    bots: () => `
[LIVE BOT DAEMON TELEMETRY]
● GuardianShield v3.2 : ONLINE  | 4 Guilds Protected  | 0 Raid Breaches
● Sentinel Relay      : RUNNING | Sub 12ms Dispatch   | 10k alerts/day
● SMC Liquidity Radar : ACTIVE  | 5m/15m FVG Sweeps   | 18 Feeds Connected
● TokenGate SIWE Auth : STANDBY | EIP 4361 Ready      | TLS 1.3 Verified
    `,

    safety: () => `
[SERVER SAFETY ARCHITECTURE & ANTI RAID AUDIT]
  Join Rate Limiter   : > 5 joins/sec triggers automatic server lockdown
  Verification Gate   : Single use dynamic cryptographic tokens (auto expiring)
  Permission Drift    : Admin roles quarantined if modified without 2FA
  Phishing Purge      : Scans message payloads against 14000+ known scam domains
  Anti Nuke Trap      : Rate limits channel deletions & kicks to 1 per 60 seconds
    `,

    resume: () => `
================================================================================
ashiQ (@0xashiQ_) // BLOCKCHAIN DEVELOPER & COMMUNITY LEAD
================================================================================
PROJECTS:
  Darkhorse       // Bitcoin native RGB launchpad
  Acepyr          // Belief based prediction market
  DAWN Internet   // Solana DePIN broadband network
  Utexo           // USDT settlement on Bitcoin via RGB
  Retium Chain    // Parallel layer 1 blockchain

DEVELOPMENT & BOT ENGINEERING:
  Custom 24/7 Discord & Telegram security and moderation bots
  Zero trust token gating (SIWE / EIP 4361) and anti raid defense
  Low latency webhook dispatchers and automated alert engines
  Blockchain consensus mechanisms scalability & security research

CONTACT FREQUENCIES:
  Twitter/X : @0xashiQ_
  Telegram  : @ashIQ_BNF
  Discord   : 0xashiQ_77x
  Email     : tobiweb377x@gmail.com
================================================================================
    `,

    sudo: () => {
      playAlertChime();
      return `<span style="color:var(--danger, #ef4444); font-weight:bold;">[SECURITY ALERT] user is not in the sudoers file. This incident has been logged and reported to 0xashiQ.</span>`;
    },

    management: () => {
      window.location.href = 'index.html';
      return "Navigating to Community Management & Trading site...";
    },

    contact: () => `
[COMMUNICATION FREQUENCIES]
Discord  : 0xashiQ_77x
Telegram : @ashIQ_BNF
Twitter  : @0xashiQ_
Email    : tobiweb377x@gmail.com
    `,

    matrix: () => {
      toggleMatrixRain();
      return "Matrix visual sequence engaged. Click screen to dismiss.";
    },

    clear: () => {
      if (terminalHistory) terminalHistory.innerHTML = '';
      return null;
    },
  };

  window.runTermixCmd = function (cmd) {
    if (cmd) {
      handleCommand(cmd);
      if (terminalInput) terminalInput.focus();
    }
  };

  function commandItem(cmd, kind) {
    const item = document.createElement('div');
    item.className = 'history-item termix-exchange';
    item.innerHTML = `
      <div class="termix-exchange-head">
        <span class="prompt-text">user@0xashiQ:~$</span>
        <span class="termix-exchange-cmd">${escapeHtml(cmd)}</span>
        <span class="termix-exchange-kind">${kind || 'CMD'}</span>
      </div>
    `;
    terminalHistory.appendChild(item);
    return item;
  }

  function scrollTermixBottom() {
    const area = document.querySelector('.termix-scroll-area');
    if (area && area.scrollHeight > area.clientHeight + 2) {
      area.scrollTop = area.scrollHeight;
      const panel = document.getElementById('workspaceCli');
      if (panel) panel.scrollTop = 0;
      return;
    }
    let node = terminalHistory ? terminalHistory.parentElement : null;
    while (node && node !== document.body) {
      const style = window.getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 2) {
        node.scrollTop = node.scrollHeight;
        return;
      }
      node = node.parentElement;
    }
    const win = document.querySelector('.terminal-console-window');
    if (win) win.scrollTop = win.scrollHeight;
  }

  function appendOutput(cmd, outputHtml) {
    if (outputHtml === null || !terminalHistory) return;
    const item = commandItem(cmd, 'CMD');
    const out = document.createElement('div');
    out.className = 'cmd-output termix-exchange-body';
    out.innerHTML = outputHtml;
    item.appendChild(out);
    scrollTermixBottom();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.innerText = text;
    return div.innerHTML;
  }

  function handleCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    commandHistory.push(trimmed);
    historyIndex = commandHistory.length;

    playKeyClick();

    // Normalize: strip leading slashes and lowercase
    const clean = trimmed.replace(/^\/+/, '').trim().toLowerCase();

    if (clean === 'clear' || clean === 'cls') {
      terminalCommands.clear();
      return;
    }

    if (clean.startsWith('theme')) {
      const parts = clean.split(/\s+/);
      const arg = parts[1];
      if (arg && themes.includes(arg)) {
        applyTheme(arg);
        appendOutput(trimmed, `HUD Theme shifted to: [${arg.toUpperCase()}]`);
        playSuccessChime();
      } else {
        appendOutput(trimmed, `Usage: theme <matrix|amber|cyan>. Current: ${htmlRoot.getAttribute('data-theme')}`);
      }
      return;
    }

    // Direct multi-word / phrase queries
    if (
      clean === 'who is ashiq' ||
      clean === 'whois ashiq' ||
      clean === 'who is 0xashiQ' ||
      clean === 'whoami' ||
      clean === 'who' ||
      clean === 'about ashiq'
    ) {
      appendOutput(trimmed, terminalCommands.whois());
      return;
    }

    if (clean === 'help' || clean === '?') {
      appendOutput(trimmed, terminalCommands.help());
      return;
    }

    if (
      clean === 'experience' ||
      clean === 'communities' ||
      clean === 'community' ||
      clean === 'work' ||
      clean === 'proof'
    ) {
      appendOutput(trimmed, terminalCommands.experience());
      return;
    }

    if (clean === 'ecosystem' || clean === 'ecosystems' || clean === 'eco system build' || clean === 'ecosystem build' || clean === 'build' || clean === 'builds') {
      appendOutput(trimmed, terminalCommands.ecosystem());
      return;
    }

    if (clean === 'repos' || clean === 'repo' || clean === 'repositories' || clean === 'tools' || clean === 'git') {
      appendOutput(trimmed, terminalCommands.repos());
      return;
    }

    if (clean === 'terminal' || clean === 'cli' || clean === 'neofetch') {
      appendOutput(trimmed, terminalCommands.terminal());
      return;
    }

    if (terminalCommands[clean]) {
      const output = terminalCommands[clean]();
      appendOutput(trimmed, output);
      return;
    }

    const aiMatch = clean.match(/^ai\s+(.+)$/);
    const aiQuestion = aiMatch ? aiMatch[1] : (clean.includes(' ') || clean.includes('?') ? clean : null);
    if (aiQuestion) {
      askTerminalAI(trimmed, aiQuestion);
      return;
    }

    askTerminalAI(trimmed, trimmed.replace(/^\/+/, ''), true);
  }

  async function askTerminalAI(displayCmd, question, unknownCommand) {
    const item = commandItem(displayCmd, 'AI');
    const pending = document.createElement('div');
    pending.className = 'cmd-output termix-exchange-body termix-ai-thinking';
    pending.textContent = 'AI THINKING...';
    item.appendChild(pending);
    scrollTermixBottom();
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI OFFLINE');
      pending.classList.remove('termix-ai-thinking');
      pending.innerHTML = `<span class="ai-tag">AI</span> ${escapeHtml(data.reply || 'NO ANSWER AVAILABLE')}`;
      if (unknownCommand) {
        const hint = document.createElement('div');
        hint.className = 'termix-ai-hint';
        hint.textContent = 'Unrecognized directive handled by AI. Try /help for the command list.';
        pending.appendChild(hint);
      }
      playSuccessChime();
    } catch (err) {
      pending.classList.remove('termix-ai-thinking');
      pending.innerHTML = `<span class="ai-tag">AI</span> ${escapeHtml(String(err.message || err).toUpperCase())}`;
      playAlertChime();
    }
    scrollTermixBottom();
  }

  if (terminalInput) {
    const echoBefore = document.getElementById('termixEchoBefore');
    const echoAfter = document.getElementById('termixEchoAfter');
    const fitTermixHint = () => {
      const hint = document.getElementById('termixPlaceholder');
      const line = document.querySelector('.termix-echo-line');
      if (!hint || !line) return;
      const full = "try  /help  /who is ashiq  /ecosystem  /repos  /skills  /clear";
      hint.textContent = full;
      if (hint.scrollWidth > line.clientWidth + 4) hint.textContent = 'try  /help  /who is ashiq';
    };
    const syncTermixEcho = () => {
      if (!echoBefore || !echoAfter) return;
      const value = terminalInput.value;
      const caret = terminalInput.selectionStart == null ? value.length : terminalInput.selectionStart;
      echoBefore.textContent = value.slice(0, caret);
      echoAfter.textContent = value.slice(caret);
      const block = document.querySelector('.termix-cursor-block');
      if (block) block.classList.toggle('is-idle', caret === 0);
      const hint = document.getElementById('termixPlaceholder');
      if (hint) {
        hint.classList.toggle('hidden', value.length > 0);
        fitTermixHint();
      }
    };
    syncTermixEcho();

    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = terminalInput.value;
        terminalInput.value = '';
        syncTermixEcho();
        handleCommand(val);
      } else if (e.key === 'ArrowUp') {
        if (commandHistory.length > 0 && historyIndex > 0) {
          historyIndex--;
          terminalInput.value = commandHistory[historyIndex];
        }
        syncTermixEcho();
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          terminalInput.value = commandHistory[historyIndex];
        } else {
          historyIndex = commandHistory.length;
          terminalInput.value = '';
        }
        syncTermixEcho();
        e.preventDefault();
      }
    });

    terminalInput.addEventListener('input', () => {
      syncTermixEcho();
      playKeyClick();
    });
    terminalInput.addEventListener('keyup', syncTermixEcho);
    terminalInput.addEventListener('click', syncTermixEcho);
    window.addEventListener('resize', fitTermixHint);
  }

  if (clearTermBtn) {
    clearTermBtn.addEventListener('click', () => {
      terminalCommands.clear();
      playTone(600, 'sine', 0.04);
    });
  }

  // Quick Command Pills
  document.querySelectorAll('.cmd-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const cmd = pill.getAttribute('data-cmd');
      if (cmd) {
        handleCommand(cmd);
        if (terminalInput) terminalInput.focus();
      }
    });
  });

  // =========================================================================
  // 10. MATRIX DIGITAL RAIN OVERLAY
  // =========================================================================
  const matrixCanvas = document.getElementById('matrixCanvas');
  let matrixInterval = null;

  function toggleMatrixRain() {
    if (!matrixCanvas) return;
    if (matrixCanvas.classList.contains('hidden')) {
      matrixCanvas.classList.remove('hidden');
      startMatrixRain();
      playSuccessChime();
    } else {
      matrixCanvas.classList.add('hidden');
      clearInterval(matrixInterval);
    }
  }

  if (matrixRainBtn) matrixRainBtn.addEventListener('click', toggleMatrixRain);
  if (matrixCanvas) matrixCanvas.addEventListener('click', toggleMatrixRain);

  function startMatrixRain() {
    const ctx = matrixCanvas.getContext('2d');
    matrixCanvas.width = window.innerWidth;
    matrixCanvas.height = window.innerHeight;

    const katakana = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ｱｲｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈ';
    const fontSize = 16;
    const columns = Math.floor(matrixCanvas.width / fontSize);
    const drops = [];

    for (let x = 0; x < columns; x++) {
      drops[x] = Math.floor(Math.random() * -50);
    }

    clearInterval(matrixInterval);
    matrixInterval = setInterval(() => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);

      const theme = htmlRoot.getAttribute('data-theme') || 'matrix';
      ctx.fillStyle = theme === 'amber' ? '#ffb000' : (theme === 'cyan' ? '#00f0ff' : '#00ff66');
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = katakana.charAt(Math.floor(Math.random() * katakana.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > matrixCanvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    }, 33);
  }

  // =========================================================================
  // 11. TERMIX WORKSTATION MULTIPLEXER (dev.html)
  // =========================================================================
  const workspaces = {
    cli: { panel: 'workspaceCli', title: 'termix-cli-session (zsh 5.9)' },
    repos: { panel: 'workspaceRepos', title: 'git-repositories & dev-tools' },
    ecosystem: { panel: 'workspaceEcosystem', title: 'ecosystem-architecture & builds' }
  };

  window.switchTermixWorkspace = function (wsName) {
    if (wsName === 'bots' || wsName === 'specs' || wsName === 'signals') {
      wsName = 'ecosystem';
    }
    if (!workspaces[wsName]) return;
    playKeyClick();

    document.querySelectorAll('.termix-nav-tab').forEach(tab => {
      if (tab.getAttribute('data-workspace') === wsName) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    Object.keys(workspaces).forEach(key => {
      const p = document.getElementById(workspaces[key].panel);
      if (p) {
        if (key === wsName) {
          p.classList.remove('hidden');
          p.classList.add('active');
        } else {
          p.classList.add('hidden');
          p.classList.remove('active');
        }
      }
    });

    const activeMod = document.getElementById('activeModuleTitle');
    if (activeMod) activeMod.textContent = workspaces[wsName].title;
  };

  document.querySelectorAll('.termix-nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const ws = tab.getAttribute('data-workspace');
      window.switchTermixWorkspace(ws);
    });
  });

  // Copy Clone Command Helper
  window.copyRepoClone = function (cmd, btn) {
    navigator.clipboard.writeText(cmd).then(() => {
      playSuccessChime();
      const orig = btn.textContent;
      btn.textContent = 'COPIED ✓';
      btn.style.background = '#00ff66';
      btn.style.color = '#000';
      setTimeout(() => {
        btn.textContent = orig;
        btn.style.background = '';
        btn.style.color = '';
      }, 2000);
    }).catch(() => {
      btn.textContent = 'COPIED ✓';
      playSuccessChime();
    });
  };

  // Live Threat Radar Canvas Simulation
  const radarCanvas = document.getElementById('sentinelRadarCanvas');
  if (radarCanvas) {
    const rctx = radarCanvas.getContext('2d');
    let angle = 0;
    const targets = [
      { r: 45, a: 1.2, hit: false },
      { r: 75, a: 3.4, hit: false },
      { r: 90, a: 5.1, hit: false },
      { r: 60, a: 2.3, hit: false }
    ];

    function drawRadar() {
      const cx = radarCanvas.width / 2;
      const cy = radarCanvas.height / 2;
      const radius = cx - 4;

      rctx.fillStyle = 'rgba(2, 6, 2, 0.12)';
      rctx.fillRect(0, 0, radarCanvas.width, radarCanvas.height);

      // Rings
      rctx.strokeStyle = 'rgba(0, 255, 102, 0.25)';
      rctx.lineWidth = 1;
      for (let r = 25; r <= radius; r += 28) {
        rctx.beginPath();
        rctx.arc(cx, cy, r, 0, Math.PI * 2);
        rctx.stroke();
      }

      // Crosshairs
      rctx.beginPath();
      rctx.moveTo(cx, 4);
      rctx.lineTo(cx, radarCanvas.height - 4);
      rctx.moveTo(4, cy);
      rctx.lineTo(radarCanvas.width - 4, cy);
      rctx.stroke();

      // Sweeping Beam
      const sweepX = cx + Math.cos(angle) * radius;
      const sweepY = cy + Math.sin(angle) * radius;
      rctx.strokeStyle = '#00ff66';
      rctx.lineWidth = 1.6;
      rctx.beginPath();
      rctx.moveTo(cx, cy);
      rctx.lineTo(sweepX, sweepY);
      rctx.stroke();

      // Targets
      targets.forEach(t => {
        const tx = cx + Math.cos(t.a) * t.r;
        const ty = cy + Math.sin(t.a) * t.r;
        const diff = Math.abs((angle % (Math.PI * 2)) - t.a);
        if (diff < 0.15) {
          t.hit = true;
          rctx.fillStyle = '#ff5f56';
          rctx.beginPath();
          rctx.arc(tx, ty, 4, 0, Math.PI * 2);
          rctx.fill();
        } else if (t.hit) {
          rctx.fillStyle = 'rgba(0, 255, 102, 0.7)';
          rctx.beginPath();
          rctx.arc(tx, ty, 3, 0, Math.PI * 2);
          rctx.fill();
        }
      });

      angle += 0.04;
      requestAnimationFrame(drawRadar);
    }
    drawRadar();
  }

  // Live Incident Stream Terminal Generator
  const eventStreamTerm = document.getElementById('eventStreamTerminal');
  if (eventStreamTerm) {
    const liveEvents = [
      '<span class="tag-ok">[GUARDIANSHIELD]</span> Join rate stable (1.2 req/s) // 0 unauthorized role elevations.',
      '<span class="tag-alert">[SENTINEL RELAY]</span> TradingView PineScript alert: SOL/USD 5m FVG sweep validated (latency 11.2ms).',
      '<span class="tag-warn">[HONEYPOT TRAP]</span> User DM scan: detected fake phantom wallet link // Quarantine active.',
      '<span class="tag-ok">[TOKENGATE]</span> EIP-4361 SIWE: 0x48B... signed nonce valid // Assigned Discord Alpha Tier.',
      '<span class="tag-alert">[SMC RADAR]</span> ETH New York Killzone Liquidity Swept at $3,142 // MMBM Order Block confirmed.'
    ];
    let eIdx = 0;
    setInterval(() => {
      const now = new Date();
      const timeStr = `[${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}]`;
      const div = document.createElement('div');
      div.className = 'stream-line';
      div.innerHTML = `<span class="t">${timeStr}</span> ${liveEvents[eIdx]}`;
      eventStreamTerm.appendChild(div);
      eventStreamTerm.scrollTop = eventStreamTerm.scrollHeight;
      eIdx = (eIdx + 1) % liveEvents.length;
    }, 6000);
  }

  // Skull pupils follow the mouse
  const skullSvg = document.querySelector('.skeleton-skull-svg');
  const skullPupils = document.querySelectorAll('.skull-pupil');
  if (skullSvg && skullPupils.length) {
    const moveSkullEyes = (event) => {
      const rect = skullSvg.getBoundingClientRect();
      const nx = (event.clientX - (rect.left + rect.width / 2)) / Math.max(1, window.innerWidth / 2);
      const ny = (event.clientY - (rect.top + rect.height / 2)) / Math.max(1, window.innerHeight / 2);
      const dx = Math.max(-1, Math.min(1, nx)) * 7;
      const dy = Math.max(-1, Math.min(1, ny)) * 6;
      skullPupils.forEach(pupil => {
        pupil.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
      });
    };
    window.addEventListener('mousemove', moveSkullEyes, { passive: true });
    skullSvg.addEventListener('mouseleave', () => {
      skullPupils.forEach(pupil => { pupil.style.transform = 'translate(0px, 0px)'; });
    });
  }

  // Pixel block name banner
  const asciiNameGrid = document.getElementById('asciiNameGrid');
  if (asciiNameGrid) {
    const glyphs = {
      '0': ['01110','11011','11011','11011','11011','11011','01110'],
      'x': ['00000','00000','10001','01010','00100','01010','10001'],
      'a': ['00000','00000','01110','00001','01111','10001','01111'],
      's': ['00000','00000','01111','10000','01110','00001','11110'],
      'h': ['10000','10000','10110','11001','10001','10001','10001'],
      'i': ['00100','00000','00100','00100','00100','00100','01110'],
      'Q': ['01110','10001','10001','10001','10101','10011','01111']
    };
    for (let row = 0; row < 7; row += 1) {
      const rowEl = document.createElement('div');
      rowEl.className = 'ascii-row';
      Object.keys(glyphs).forEach((key, letterIndex) => {
        const group = document.createElement('span');
        group.className = 'ascii-letter';
        glyphs[key][row].split('').forEach(bit => {
          const cell = document.createElement('span');
          cell.className = bit === '1' ? 'ascii-cell on' : 'ascii-cell';
          group.appendChild(cell);
        });
        rowEl.appendChild(group);
      });
      asciiNameGrid.appendChild(rowEl);
    }
  }

  // Visitor name gate
  const hackerBootOverlay = document.getElementById('hackerBootOverlay');
  const visitorNameForm = document.getElementById('visitorNameForm');
  const visitorName = document.getElementById('visitorName');
  if (hackerBootOverlay && visitorNameForm && visitorName) {
    visitorNameForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = visitorName.value.trim();
      if (!name) {
        visitorName.focus();
        return;
      }
      sessionStorage.setItem('0xashiQ_visitor', name);
      hackerBootOverlay.classList.add('dismissed');
    });
    visitorName.focus();
  }

  // Digital rain inside the dev terminal console
  const termixRainCanvas = document.getElementById('termixRainCanvas');
  if (termixRainCanvas) {
    const rctx = termixRainCanvas.getContext('2d');
    const chars = '0123456789ABCDEFｱｲｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈ';
    const size = 12;
    let drops = [];
    const resizeTermixRain = () => {
      termixRainCanvas.width = termixRainCanvas.clientWidth || 320;
      termixRainCanvas.height = termixRainCanvas.clientHeight || 220;
      drops = Array.from({ length: Math.ceil(termixRainCanvas.width / size) }, () => Math.floor(Math.random() * -40));
    };
    resizeTermixRain();
    window.addEventListener('resize', resizeTermixRain);
    setInterval(() => {
      rctx.fillStyle = 'rgba(0, 0, 0, 0.09)';
      rctx.fillRect(0, 0, termixRainCanvas.width, termixRainCanvas.height);
      const theme = htmlRoot.getAttribute('data-theme') || 'matrix';
      rctx.fillStyle = theme === 'amber' ? '#ffb000' : (theme === 'cyan' ? '#00f0ff' : '#00ff66');
      rctx.font = size + 'px monospace';
      for (let i = 0; i < drops.length; i++) {
        rctx.fillText(chars.charAt(Math.floor(Math.random() * chars.length)), i * size, drops[i] * size);
        if (drops[i] * size > termixRainCanvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    }, 60);
  }

  // =========================================================================
  // 12. PROJECT FILTERING & TRANSMISSION FORM
  // =========================================================================
  const filterPills = document.querySelectorAll('.filter-pill');
  const projectCards = document.querySelectorAll('.project-card');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      playKeyClick();

      const filter = pill.getAttribute('data-filter');
      projectCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  const contactForm = document.getElementById('contactForm');
  const messageBody = document.getElementById('messageBody');
  const charCounter = document.getElementById('charCounter');
  const submitMsgBtn = document.getElementById('submitMsgBtn');
  const submitBtnText = document.getElementById('submitBtnText');
  const formStatusMsg = document.getElementById('formStatusMsg');

  if (messageBody && charCounter) {
    messageBody.addEventListener('input', () => {
      charCounter.textContent = `${messageBody.value.length} / 500`;
    });
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      playKeyClick();

      if (submitMsgBtn) submitMsgBtn.disabled = true;
      if (submitBtnText) submitBtnText.textContent = "ENCRYPTING TRANSMISSION...";

      setTimeout(() => {
        if (submitBtnText) submitBtnText.textContent = "TRANSMITTING (AES-256)...";
        playTone(700, 'sine', 0.08);

        setTimeout(() => {
          if (submitBtnText) submitBtnText.textContent = "TRANSMISSION CONFIRMED ✓";
          playSuccessChime();

          if (formStatusMsg) {
            formStatusMsg.className = "form-status-msg success";
            formStatusMsg.innerHTML = "<strong>&gt; TRANSMISSION DELIVERED:</strong> Message encrypted and dispatched to 0xashiQ. Expect reply on Discord/Telegram within 15 mins.";
          }

          setTimeout(() => {
            contactForm.reset();
            if (charCounter) charCounter.textContent = "0 / 500";
            if (submitBtnText) submitBtnText.textContent = "SEND TRANSMISSION";
            if (submitMsgBtn) submitMsgBtn.disabled = false;
          }, 4000);
        }, 1200);
      }, 800);
    });
  }

  // =========================================================================
  // 13. INTERACTIVE VISITOR DRAG RESIZER FOR LEFT SIDEBAR
  // =========================================================================
  const resizer = document.getElementById('sidebarResizer');
  const enclosure = document.querySelector('.dual-screen-enclosure');

  if (resizer && enclosure) {
    let isDragging = false;

    // Restore saved user preference
    const savedWidth = localStorage.getItem('0xashiQ_sidebar_w');
    if (savedWidth) {
      enclosure.style.setProperty('--sidebar-w', savedWidth);
    }

    resizer.addEventListener('mousedown', (e) => {
      isDragging = true;
      resizer.classList.add('dragging');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const rect = enclosure.getBoundingClientRect();
      let newW = e.clientX - rect.left;
      if (newW < 290) newW = 290;
      if (newW > 580) newW = 580;
      const wVal = `${newW}px`;
      enclosure.style.setProperty('--sidebar-w', wVal);
      localStorage.setItem('0xashiQ_sidebar_w', wVal);
    });

    window.addEventListener('mouseup', () => {
      if (isDragging) {
        isDragging = false;
        resizer.classList.remove('dragging');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      }
    });
  }

  // =========================================================================
  // 14. AI CHAT BOX (Groq proxy at /api/chat)
  // =========================================================================
  const aiChatForm = document.getElementById('aiChatForm');
  const aiChatInput = document.getElementById('aiChatInput');
  const aiChatPanel = document.getElementById('aiChatPanel');
  const aiChatLog = document.getElementById('aiChatLog');
  const aiChatClose = document.getElementById('aiChatClose');

  function aiAppendMessage(role, text) {
    if (!aiChatLog) return null;
    const item = document.createElement('div');
    item.className = 'ai-msg ' + role;
    item.textContent = text;
    aiChatLog.appendChild(item);
    aiChatLog.scrollTop = aiChatLog.scrollHeight;
    return item;
  }

  if (aiChatForm && aiChatInput) {
    aiChatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const question = aiChatInput.value.trim();
      if (!question) return;
      aiChatInput.value = '';
      if (aiChatPanel) aiChatPanel.classList.remove('hidden');
      aiAppendMessage('user', question);
      const pending = aiAppendMessage('bot', 'THINKING...');
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: question })
        });
        const data = await response.json();
        if (pending) pending.textContent = data.reply || data.error || 'NO ANSWER AVAILABLE';
      } catch (err) {
        if (pending) pending.textContent = 'CHAT SERVICE OFFLINE. TRY AGAIN LATER.';
      }
    });
  }

  const aiChatResize = document.getElementById('aiChatResize');
  function setAiChatHeight(px) {
    if (!aiChatPanel) return;
    const max = Math.max(140, Math.round(window.innerHeight * 0.62));
    const height = Math.min(max, Math.max(88, Math.round(px)));
    aiChatPanel.style.setProperty('--ai-chat-height', height + 'px');
    try { localStorage.setItem('aiChatHeight', String(height)); } catch (err) {}
  }
  try {
    const saved = Number(localStorage.getItem('aiChatHeight'));
    if (saved) setAiChatHeight(saved);
  } catch (err) {}
  if (aiChatResize && aiChatPanel) {
    let startY = 0;
    let startH = 0;
    aiChatResize.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      startY = e.clientY;
      startH = aiChatPanel.getBoundingClientRect().height;
      aiChatResize.setPointerCapture(e.pointerId);
      aiChatResize.classList.add('dragging');
    });
    aiChatResize.addEventListener('pointermove', (e) => {
      if (!aiChatResize.hasPointerCapture(e.pointerId)) return;
      setAiChatHeight(startH + (startY - e.clientY));
    });
    const endResize = (e) => {
      if (aiChatResize.hasPointerCapture(e.pointerId)) aiChatResize.releasePointerCapture(e.pointerId);
      aiChatResize.classList.remove('dragging');
    };
    aiChatResize.addEventListener('pointerup', endResize);
    aiChatResize.addEventListener('pointercancel', endResize);
  }

  if (aiChatClose && aiChatPanel) {
    aiChatClose.addEventListener('click', () => aiChatPanel.classList.add('hidden'));
  }


  // =========================================================================
  // 12. DEV REPOS LIVE FEED + ADMIN EDITOR (dev.html)
  // =========================================================================
  const reposCategories = document.getElementById('reposCategories');
  const reposJumpNav = document.getElementById('reposJumpNav');
  const adminPanel = document.getElementById('reposAdminPanel');
  const adminToggle = document.getElementById('reposAdminToggle');
  const adminToken = document.getElementById('reposAdminToken');
  const adminLoad = document.getElementById('reposAdminLoad');
  const adminStatus = document.getElementById('reposAdminStatus');
  const adminEditor = document.getElementById('reposAdminEditor');
  const adminCategories = document.getElementById('reposAdminCategories');
  const adminAddCategory = document.getElementById('reposAdminAddCategory');
  const adminSave = document.getElementById('reposAdminSave');
  const quickAdd = document.getElementById('reposQuickAdd');
  const quickLink = document.getElementById('quickRepoLink');
  const quickCategory = document.getElementById('quickRepoCategory');
  const quickTitle = document.getElementById('quickRepoTitle');
  const quickTag = document.getElementById('quickRepoTag');
  const quickClass = document.getElementById('quickRepoClass');
  const quickStars = document.getElementById('quickRepoStars');
  const quickForks = document.getElementById('quickRepoForks');
  const quickLicense = document.getElementById('quickRepoLicense');
  const quickDesc = document.getElementById('quickRepoDesc');
  const quickPublish = document.getElementById('quickRepoPublish');
  const advancedToggle = document.getElementById('reposAdvancedToggle');
  const quickMore = document.getElementById('quickRepoMore');
  const quickMoreBox = document.getElementById('reposQuickMore');

  let reposData = { categories: [] };
  let adminData = null;
  let adminKey = '';
  let lastFeed = '';

  const escDev = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function repoUrlFromClone(clone) {
    return String(clone || '').replace(/^git clone\s+/, '').replace(/\.git$/, '');
  }

  function renderRepoCard(item) {
    const tagClass = ['go', 'rust', 'python', 'ts'].includes(item.tagClass) ? item.tagClass : '';
    const clone = String(item.clone || '');
    const link = repoUrlFromClone(clone);
    const license = item.license && item.license !== 'UNVERIFIED' ? item.license : '';
    const fullText = [item.title, link, item.desc, clone, license ? 'LICENSE ' + license : ''].filter(Boolean).join('\n');
    return `<div class="repo-card-enhanced">
      <div class="repo-header-line">
        <span class="repo-title">${escDev(item.title)}</span>
        <span class="repo-lang-tag ${tagClass}">${escDev(item.tag)}</span>
      </div>
      <p class="repo-desc">${escDev(item.desc)}</p>
      <a class="repo-full-link" href="${escDev(link)}" target="_blank" rel="noopener noreferrer">${escDev(link)}</a>
      <div class="repo-metrics-bar">
        ${license ? `<span>${escDev(license)}</span>` : ''}
        <a class="repo-open-btn" href="${escDev(link)}" target="_blank" rel="noopener noreferrer">OPEN GITHUB</a>
        <button type="button" class="copy-clone-btn" data-clone="${escDev(clone)}">COPY CLONE</button>
        <button type="button" class="copy-info-btn" data-info="${escDev(fullText)}">COPY FULL TEXT</button>
      </div>
    </div>`;
  }

  let activeRepoCategory = 1;

  function renderRepoJumpNav() {
    if (!reposJumpNav) return;
    if (!reposData.categories.length) { reposJumpNav.innerHTML = ''; return; }
    const total = reposData.categories.reduce((n, c) => n + (Array.isArray(c.items) ? c.items.length : 0), 0);
    const allBtn = `<button type="button" class="repo-jump-btn repo-jump-all${activeRepoCategory === 0 ? ' active' : ''}" data-jump="0" data-cat="0">ALL <span>${total}</span></button>`;
    const btns = reposData.categories.map((cat, idx) => {
      const count = Array.isArray(cat.items) ? cat.items.length : 0;
      return `<button type="button" class="repo-jump-btn${activeRepoCategory === idx + 1 ? ' active' : ''}" data-jump="${idx + 1}" data-cat="${idx + 1}">${escDev(cat.label.replace(' CATEGORY', ''))} <span>${count}</span></button>`;
    }).join('');
    reposJumpNav.innerHTML = allBtn + btns;
    reposJumpNav.querySelectorAll('.repo-jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeRepoCategory = Number(btn.dataset.jump);
        const panel = document.getElementById('workspaceRepos');
        if (panel) panel.scrollTop = 0;
        applyRepoFilter();
        playKeyClick();
      });
    });
  }

  function applyRepoFilter() {
    if (reposJumpNav) {
      reposJumpNav.querySelectorAll('.repo-jump-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.jump) === activeRepoCategory));
    }
    if (!reposCategories) return;
    reposCategories.querySelectorAll('.repos-category').forEach((section, idx) => {
      section.classList.toggle('hidden', activeRepoCategory !== 0 && activeRepoCategory !== idx + 1);
    });
    const panel = document.getElementById('workspaceRepos');
    const win = document.querySelector('.terminal-console-window');
    const area = document.querySelector('.termix-scroll-area');
    if (panel) panel.scrollTop = 0;
    if (area) area.scrollTop = 0;
    if (win) win.scrollTop = 0;
  }

  function renderPublicRepos() {
    if (!reposCategories) return;
    renderRepoJumpNav();
    if (!reposData.categories.length) {
      reposCategories.innerHTML = '<div class="repos-empty">NO REPOSITORIES PUBLISHED YET</div>';
      return;
    }
    reposCategories.innerHTML = reposData.categories.map((cat, idx) => {
      const items = Array.isArray(cat.items) ? cat.items : [];
      const cards = items.length
        ? items.map(renderRepoCard).join('')
        : '<div class="repos-empty">NOTHING LISTED IN THIS CATEGORY YET</div>';
      const categoryText = items.map((item) => [
        item.title,
        repoUrlFromClone(item.clone),
        item.desc,
        item.clone,
        item.license && item.license !== 'UNVERIFIED' ? 'LICENSE ' + item.license : ''
      ].filter(Boolean).join('\n')).join('\n\n');
      return `<section class="repos-category" data-cat="${idx + 1}">
        <header class="repos-category-head">
          <span class="repos-category-title">${escDev(cat.label)}</span>
          <div class="repos-category-tools">
            <span class="repos-category-count">${items.length} ENTRIES</span>
            <button type="button" class="copy-category-btn" data-category="${escDev(cat.label)}" data-text="${escDev(categoryText)}">COPY ALL TEXT</button>
          </div>
        </header>
        <div class="repos-showcase-grid">${cards}</div>
      </section>`;
    }).join('');
    reposCategories.querySelectorAll('.copy-clone-btn').forEach((btn) => {
      btn.addEventListener('click', () => window.copyRepoClone(btn.dataset.clone || '', btn));
    });
    reposCategories.querySelectorAll('.copy-info-btn').forEach((btn) => {
      btn.addEventListener('click', () => window.copyRepoClone(btn.dataset.info || '', btn));
    });
    reposCategories.querySelectorAll('.copy-category-btn').forEach((btn) => {
      btn.addEventListener('click', () => window.copyRepoClone(btn.dataset.text || '', btn));
    });
    applyRepoFilter();
  }

  async function fetchPublicRepos(force) {
    try {
      const res = await fetch('/api/dev-content');
      const data = await res.json();
      const sig = JSON.stringify(data);
      if (force || sig !== lastFeed) {
        reposData = data;
        lastFeed = sig;
        renderPublicRepos();
      }
    } catch (err) {
      if (!lastFeed && reposCategories) reposCategories.innerHTML = '<div class="repos-empty">REPO FEED OFFLINE</div>';
    }
  }

  function adminField(label, value, key, catIdx, itemIdx, isArea) {
    const id = `f_${catIdx}_${itemIdx}_${key}`;
    const attrs = `id="${id}" data-cat="${catIdx}" data-item="${itemIdx}" data-key="${key}"`;
    const control = isArea
      ? `<textarea ${attrs} rows="2">${escDev(value)}</textarea>`
      : `<input type="text" ${attrs} value="${escDev(value)}" autocomplete="off">`;
    return `<label class="repos-edit-field"><span>${label}</span>${control}</label>`;
  }

  function renderQuickCategories() {
    if (!quickCategory || !adminData) return;
    quickCategory.innerHTML = adminData.categories.map((cat, idx) =>
      `<option value="${idx}">${escDev(cat.label)}</option>`).join('');
  }

  function repoNameFromLink(link) {
    try {
      const u = new URL(link);
      const parts = u.pathname.split('/').filter(Boolean);
      return parts[1] || parts[0] || 'repository';
    } catch (err) {
      return 'repository';
    }
  }

  if (quickLink && quickTitle) {
    quickLink.addEventListener('input', () => {
      const link = quickLink.value.trim();
      if (!link || quickTitle.value.trim()) return;
      const name = repoNameFromLink(link);
      quickTitle.value = '0xashiQ / ' + name.replace(/-/g, ' ');
    });
  }

  async function publishAdminData() {
    if (!adminData || !adminKey) {
      adminStatus.textContent = 'UNLOCK ADMIN PANEL FIRST';
      adminStatus.style.color = 'var(--danger)';
      return false;
    }
    adminStatus.textContent = 'PUBLISHING';
    adminStatus.style.color = 'var(--warning)';
    try {
      const res = await fetch('/api/dev-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Token': adminKey },
        body: JSON.stringify(adminData)
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'SAVE FAILED');
      adminStatus.textContent = 'PUBLISHED // LIVE FOR ALL VISITORS';
      adminStatus.style.color = 'var(--primary)';
      await fetchPublicRepos(true);
      playSuccessChime();
      return true;
    } catch (err) {
      adminStatus.textContent = String(err.message || err).toUpperCase();
      adminStatus.style.color = 'var(--danger)';
      return false;
    }
  }

  function renderAdminEditor() {
    if (!adminData || !adminCategories) return;
    adminCategories.innerHTML = adminData.categories.map((cat, ci) => {
      const items = cat.items.map((item, ii) => {
        const opts = ['go', 'rust', 'python', 'ts'].map((v) =>
          `<option value="${v}" ${item.tagClass === v ? 'selected' : ''}>${v.toUpperCase()}</option>`).join('');
        return `<div class="repos-edit-item">
          <div class="repos-edit-item-head">
            <span>ITEM ${ii + 1}</span>
            <button type="button" class="repos-remove" data-remove-item="${ci}:${ii}">REMOVE ITEM</button>
          </div>
          <div class="repos-edit-grid">
            ${adminField('TITLE', item.title, 'title', ci, ii, false)}
            ${adminField('TAG', item.tag, 'tag', ci, ii, false)}
            <label class="repos-edit-field"><span>STACK CLASS</span>
              <select id="f_${ci}_${ii}_tagClass" data-cat="${ci}" data-item="${ii}" data-key="tagClass">
                <option value="">GENERIC</option>${opts}
              </select>
            </label>
            ${adminField('DESCRIPTION', item.desc, 'desc', ci, ii, true)}
            ${adminField('STARS', item.stars, 'stars', ci, ii, false)}
            ${adminField('FORKS', item.forks, 'forks', ci, ii, false)}
            ${adminField('LICENSE', item.license, 'license', ci, ii, false)}
            ${adminField('CLONE COMMAND', item.clone, 'clone', ci, ii, false)}
          </div>
        </div>`;
      }).join('');
      return `<section class="repos-edit-category">
        <div class="repos-edit-cat-head">
          <input type="text" class="repos-cat-label" data-cat-label="${ci}" value="${escDev(cat.label)}" autocomplete="off">
          <button type="button" class="repos-remove" data-remove-cat="${ci}">REMOVE CATEGORY</button>
        </div>
        ${items}
        <button type="button" class="repos-add-item" data-add-item="${ci}">ADD ITEM</button>
      </section>`;
    }).join('');

    adminCategories.querySelectorAll('input, textarea, select').forEach((el) => {
      el.addEventListener('input', () => {
        const ci = Number(el.dataset.cat);
        const key = el.dataset.key;
        if (!Number.isNaN(ci) && key && adminData.categories[ci]) {
          adminData.categories[ci].items[Number(el.dataset.item)][key] = el.value;
          return;
        }
        const li = el.getAttribute('data-cat-label');
        if (li !== null) adminData.categories[Number(li)].label = el.value;
      });
    });
    adminCategories.querySelectorAll('[data-add-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminData.categories[Number(btn.dataset.addItem)].items.push({
          title: 'NEW REPOSITORY', tag: 'STACK', tagClass: '', desc: 'DESCRIPTION',
          stars: '0 STARS', forks: '0 FORKS', license: 'LICENSE', clone: 'git clone URL'
        });
        renderAdminEditor();
      });
    });
    adminCategories.querySelectorAll('[data-remove-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [ci, ii] = btn.dataset.removeItem.split(':').map(Number);
        adminData.categories[ci].items.splice(ii, 1);
        renderAdminEditor();
      });
    });
    adminCategories.querySelectorAll('[data-remove-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        adminData.categories.splice(Number(btn.dataset.removeCat), 1);
        renderAdminEditor();
      });
    });
  }

  function adminAllowed() {
    try {
      return new URLSearchParams(window.location.search).has('admin')
        || localStorage.getItem('devAdminUnlocked') === '1';
    } catch (err) {
      return new URLSearchParams(window.location.search).has('admin');
    }
  }

  if (adminToggle && adminPanel) {
    if (!adminAllowed()) adminToggle.classList.add('hidden');
    adminToggle.addEventListener('click', () => {
      if (!adminAllowed()) return;
      adminPanel.classList.toggle('hidden');
      playKeyClick();
    });
  }

  if (adminLoad) {
    adminLoad.addEventListener('click', async () => {
      adminKey = (adminToken && adminToken.value.trim()) || '';
      if (!adminKey) {
        adminStatus.textContent = 'ENTER ADMIN TOKEN FIRST';
        adminStatus.style.color = 'var(--danger)';
        return;
      }
      adminStatus.textContent = 'CHECKING TOKEN';
      adminStatus.style.color = 'var(--warning)';
      try {
        const res = await fetch('/api/dev-content-admin', { headers: { 'X-Admin-Token': adminKey } });
        if (res.status === 401 || res.status === 503) {
          const d = await res.json();
          adminStatus.textContent = (d.error || 'ACCESS DENIED').toUpperCase();
          adminStatus.style.color = 'var(--danger)';
          return;
        }
        adminData = JSON.parse(JSON.stringify(await res.json()));
        const tokenRow = document.getElementById('reposAdminTokenRow');
        if (tokenRow) tokenRow.classList.add('hidden');
        if (quickAdd) quickAdd.classList.remove('hidden');
        if (advancedToggle) advancedToggle.classList.remove('hidden');
        adminEditor.classList.add('hidden');
        renderQuickCategories();
        renderAdminEditor();
        adminStatus.textContent = 'EDITING UNLOCKED // SAVE TO PUBLISH FOR EVERYONE';
        adminStatus.style.color = 'var(--primary)';
        try { localStorage.setItem('devAdminUnlocked', '1'); } catch (err) {}
        if (adminToggle) adminToggle.classList.remove('hidden');
        playSuccessChime();
      } catch (err) {
        adminStatus.textContent = 'ADMIN SERVICE OFFLINE';
        adminStatus.style.color = 'var(--danger)';
      }
    });
  }

  if (quickMore && quickMoreBox) {
    quickMore.addEventListener('click', () => {
      const show = quickMoreBox.classList.contains('hidden');
      quickMoreBox.classList.toggle('hidden', !show);
      quickMore.textContent = show ? '[-] HIDE MORE INFO' : '[+] MORE INFO';
      playKeyClick();
    });
  }

  if (advancedToggle && adminEditor) {
    advancedToggle.addEventListener('click', () => {
      const show = adminEditor.classList.contains('hidden');
      adminEditor.classList.toggle('hidden', !show);
      advancedToggle.textContent = show ? '[-] HIDE ADVANCED EDIT' : '[+] ADVANCED EDIT';
      playKeyClick();
    });
  }

  if (adminAddCategory) {
    adminAddCategory.addEventListener('click', () => {
      if (!adminData) return;
      adminData.categories.push({ id: 'category' + (adminData.categories.length + 1), label: 'NEW CATEGORY', items: [] });
      renderAdminEditor();
    });
  }

  if (adminSave) {
    adminSave.addEventListener('click', () => publishAdminData());
  }

  if (quickPublish) {
    quickPublish.addEventListener('click', async () => {
      if (!adminData || !quickCategory) {
        adminStatus.textContent = 'UNLOCK ADMIN PANEL FIRST';
        adminStatus.style.color = 'var(--danger)';
        return;
      }
      const link = (quickLink && quickLink.value.trim()) || '';
      if (!link) {
        adminStatus.textContent = 'PASTE A REPO LINK FIRST';
        adminStatus.style.color = 'var(--danger)';
        return;
      }
      const name = repoNameFromLink(link);
      const title = (quickTitle && quickTitle.value.trim()) || ('0xashiQ / ' + name.replace(/-/g, ' '));
      const ci = Number(quickCategory.value || 0);
      if (!adminData.categories[ci]) {
        adminStatus.textContent = 'SELECT A CATEGORY';
        adminStatus.style.color = 'var(--danger)';
        return;
      }
      adminData.categories[ci].items.push({
        title: title,
        tag: (quickTag && quickTag.value.trim()) || 'REPOSITORY',
        tagClass: (quickClass && quickClass.value) || '',
        desc: (quickDesc && quickDesc.value.trim()) || 'DESCRIPTION PENDING',
        stars: (quickStars && quickStars.value.trim()) || '0 STARS',
        forks: (quickForks && quickForks.value.trim()) || '0 FORKS',
        license: (quickLicense && quickLicense.value.trim()) || 'LICENSE PENDING',
        clone: 'git clone ' + link.replace(/\.git$/, '') + '.git'
      });
      renderAdminEditor();
      const ok = await publishAdminData();
      if (ok) {
        if (quickLink) quickLink.value = '';
        if (quickTitle) quickTitle.value = '';
        if (quickTag) quickTag.value = '';
        if (quickDesc) quickDesc.value = '';
        if (quickStars) quickStars.value = '';
        if (quickForks) quickForks.value = '';
        if (quickLicense) quickLicense.value = '';
      }
    });
  }

  fetchPublicRepos(true);
  setInterval(() => {
    const panel = document.getElementById('workspaceRepos');
    if (panel && !panel.classList.contains('hidden')) fetchPublicRepos(false);
  }, 20000);

  const origSwitchWorkspace = window.switchTermixWorkspace;
  window.switchTermixWorkspace = function (wsName) {
    if (typeof origSwitchWorkspace === 'function') origSwitchWorkspace(wsName);
    if (wsName === 'repos') {
      const panel = document.getElementById('workspaceRepos');
      if (panel) panel.scrollTop = 0;
      fetchPublicRepos(false);
    }
  };

})();
