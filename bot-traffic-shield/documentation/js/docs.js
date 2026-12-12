/**
 * Bot Traffic Shield — Official Documentation JavaScript
 * Provides Theme Switching, Scroll-Spy, Live Search, Interactive Settings Calculator,
 * Code Copying, and "Why Was This Blocked?" simulator.
 */

(function () {
  'use strict';

  // ==========================================================================
  // 1. Theme Management (Light / Dark)
  // ==========================================================================
  const THEME_KEY = 'btsld_docs_theme';
  const themeToggleBtn = document.getElementById('theme-toggle-btn');

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    if (themeToggleBtn) {
      themeToggleBtn.innerHTML = theme === 'dark' 
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
      themeToggleBtn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // ==========================================================================
  // 2. Reading Progress Bar & ScrollSpy
  // ==========================================================================
  const progressBar = document.getElementById('reading-progress');
  const sections = document.querySelectorAll('section[id], h2[id], h3[id]');
  const tocLinks = document.querySelectorAll('.toc-link');
  const sidebarLinks = document.querySelectorAll('.sidebar-link');

  window.addEventListener('scroll', () => {
    // Progress bar calculation
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (winScroll / height) * 100;
    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }

    // ScrollSpy: identify currently visible section
    let currentId = '';
    const scrollPosition = winScroll + 120; // Offset for header

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    if (currentId) {
      tocLinks.forEach(link => {
        if (link.getAttribute('href') === '#' + currentId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      sidebarLinks.forEach(link => {
        if (link.getAttribute('href') === '#' + currentId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
  }, { passive: true });

  // ==========================================================================
  // 3. Mobile Sidebar Toggle
  // ==========================================================================
  const mobileSidebarBtn = document.getElementById('btn-mobile-sidebar');
  const sidebar = document.querySelector('.docs-sidebar');

  if (mobileSidebarBtn && sidebar) {
    mobileSidebarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && e.target !== mobileSidebarBtn) {
        sidebar.classList.remove('open');
      }
    });

    // Close on sidebar link click in mobile view
    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove('open');
        }
      });
    });
  }

  // ==========================================================================
  // 4. Code Copy Buttons
  // ==========================================================================
  document.querySelectorAll('.code-wrapper').forEach(wrapper => {
    const pre = wrapper.querySelector('pre');
    const header = wrapper.querySelector('.code-header');
    if (!pre) return;

    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn-copy-code';
    copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy';

    copyBtn.addEventListener('click', async () => {
      const codeText = pre.innerText;
      try {
        await navigator.clipboard.writeText(codeText);
        copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
        setTimeout(() => {
          copyBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy';
        }, 2000);
      } catch (err) {
        console.error('Failed to copy code: ', err);
      }
    });

    if (header) {
      header.appendChild(copyBtn);
    } else {
      wrapper.style.position = 'relative';
      copyBtn.style.position = 'absolute';
      copyBtn.style.top = '8px';
      copyBtn.style.right = '8px';
      wrapper.appendChild(copyBtn);
    }
  });

  // ==========================================================================
  // 5. Interactive Settings Profile Calculator
  // ==========================================================================
  const profiles = {
    blog: {
      title: 'Content Blog / News Site',
      mode: 'Monitor (Day 1-7) ➔ Enforce',
      challenge: '70 / 100',
      block: '90 / 100',
      rateIp: '100 req / min',
      rateBot: '60 req / min',
      burst: '30 req / 10 sec',
      cooldown: '60 sec',
      autoBan: '1 Hour (after 3 violations)',
      aiPreset: 'Balanced (Block Training, Allow Search & Feeds)',
      alerts: 'Spike >200%, Flood >100 req/min'
    },
    ecommerce: {
      title: 'WooCommerce / E-Commerce Store',
      mode: 'Monitor (Day 1-5) ➔ Enforce',
      challenge: '65 / 100 (JS check on shop & cart)',
      block: '85 / 100',
      rateIp: '80 req / min',
      rateBot: '30 req / min',
      burst: '20 req / 10 sec',
      cooldown: '120 sec',
      autoBan: '24 Hours (protect stock & pricing)',
      aiPreset: 'Strict (Block Scrapers, Price Bots & Aggregators)',
      alerts: 'Spikes >150%, Price/Cart endpoint crawl'
    },
    publisher: {
      title: 'High-Traffic Editorial Publisher',
      mode: 'Monitor (Day 1-7) ➔ Enforce',
      challenge: '75 / 100',
      block: '92 / 100',
      rateIp: '180 req / min',
      rateBot: '90 req / min',
      burst: '45 req / 10 sec',
      cooldown: '60 sec',
      autoBan: '1 Hour (auto-expiring)',
      aiPreset: 'Balanced (Protect Paywalled Content, Allow Google/Bing)',
      alerts: 'High Bot Volume >5,000/hr, Webhook to Slack'
    },
    corporate: {
      title: 'Corporate / B2B Lead Gen',
      mode: 'Enforce (Immediate Protection)',
      challenge: '70 / 100',
      block: '88 / 100',
      rateIp: '70 req / min',
      rateBot: '40 req / min',
      burst: '25 req / 10 sec',
      cooldown: '60 sec',
      autoBan: '7 Days',
      aiPreset: 'Strict (Full Shield, Allow Core Search Engines)',
      alerts: 'Email alerts on new unknown bots'
    },
    membership: {
      title: 'Membership / LMS / Private SaaS',
      mode: 'Enforce + Exclude Logged-In',
      challenge: '60 / 100',
      block: '85 / 100',
      rateIp: '60 req / min',
      rateBot: '20 req / min',
      burst: '15 req / 10 sec',
      cooldown: '180 sec',
      autoBan: 'Permanent (Manual review)',
      aiPreset: 'Strict (Zero AI access to member areas)',
      alerts: 'Immediate Telegram/Discord on unauthorized API scrape'
    }
  };

  const presetBtns = document.querySelectorAll('.btn-preset');
  const calcOutputGrid = document.getElementById('calc-output-grid');

  function renderProfile(profileKey) {
    const data = profiles[profileKey] || profiles.blog;
    if (!calcOutputGrid) return;

    calcOutputGrid.innerHTML = `
      <div class="calc-output-item">
        <span class="calc-output-label">Operating Mode</span>
        <span class="calc-output-val" style="color:var(--color-primary);">${data.mode}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Challenge Threshold</span>
        <span class="calc-output-val">${data.challenge}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Hard Block Threshold</span>
        <span class="calc-output-val" style="color:var(--color-danger);">${data.block}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Rate Limit (Per IP)</span>
        <span class="calc-output-val">${data.rateIp}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Rate Limit (Bots)</span>
        <span class="calc-output-val">${data.rateBot}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Burst Threshold</span>
        <span class="calc-output-val">${data.burst}</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Cooldown Response</span>
        <span class="calc-output-val">HTTP 429 (${data.cooldown})</span>
      </div>
      <div class="calc-output-item">
        <span class="calc-output-label">Auto IP Ban Duration</span>
        <span class="calc-output-val">${data.autoBan}</span>
      </div>
      <div class="calc-output-item" style="grid-column: 1 / -1;">
        <span class="calc-output-label">Recommended AI Policy Preset</span>
        <span class="calc-output-val" style="color:var(--color-pro);">${data.aiPreset}</span>
      </div>
    `;
  }

  if (presetBtns.length > 0) {
    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProfile(btn.dataset.profile);
      });
    });
    // Initial render
    renderProfile('blog');
  }

  // ==========================================================================
  // 6. "Why Was This Blocked?" Inspector Simulator
  // ==========================================================================
  const sampleBlocks = {
    'BTS-9410-UA': {
      code: 'BTS-9410-UA',
      ip: '198.51.100.42',
      ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Scrapy/2.11.0',
      score: 96,
      classification: 'Highly Automated',
      confidence: 'High',
      decision: 'Blocked (HTTP 403 Forbidden)',
      signals: [
        { name: 'Known Scraper Pattern', weight: '+35', desc: 'Identified Scrapy framework User-Agent' },
        { name: 'Missing Browser Headers', weight: '+25', desc: 'Lacks Accept-Language and Sec-CH-UA headers' },
        { name: 'No Cookie Support', weight: '+20', desc: 'Ignored session cookies during repeated requests' },
        { name: 'Request Velocity', weight: '+16', desc: '68 requests in 45 seconds from single IP' }
      ],
      recommendation: 'Legitimate block. Malicious content harvesting script. Keep IP banned.'
    },
    'BTS-7721-BURST': {
      code: 'BTS-7721-BURST',
      ip: '203.0.113.88',
      ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      score: 78,
      classification: 'Automated Bot',
      confidence: 'Medium',
      decision: 'Challenged (Transparent JS Challenge Passed) ➔ Allowed',
      signals: [
        { name: 'Burst Velocity Spike', weight: '+35', desc: '38 requests in 10-second burst window' },
        { name: 'Sequential Path Crawling', weight: '+25', desc: 'Crawled /product/1 through /product/38 in order' },
        { name: 'Browser Environment Check', weight: '-18', desc: 'Successfully executed client-side JavaScript challenge' }
      ],
      recommendation: 'Automated browser shopping comparison tool or power-shopper. Challenged successfully without locking out customer.'
    },
    'BTS-8834-SEQ404': {
      code: 'BTS-8834-SEQ404',
      ip: '192.0.2.145',
      ua: 'Python/3.11 aiohttp/3.8.5',
      score: 98,
      classification: 'Confirmed Hostile Scanner',
      confidence: 'High',
      decision: 'Blocked (Auto-Banned IP for 24 Hours)',
      signals: [
        { name: 'Vulnerability Probe', weight: '+40', desc: 'Generated 42 consecutive 404s targeting /wp-config.php.bak, /.env, /xmlrpc.php' },
        { name: 'Python Client Engine', weight: '+30', desc: 'Standard non-browser automation library' },
        { name: 'Robots.txt Violation', weight: '+28', desc: 'Ignored Disallow directives on admin paths' }
      ],
      recommendation: 'Attack scanner. Immediate 24-hour IP ban was automatically enforced.'
    }
  };

  const lookupInput = document.getElementById('simulator-input');
  const lookupBtn = document.getElementById('simulator-btn');
  const lookupResult = document.getElementById('simulator-result');
  const sampleBadges = document.querySelectorAll('.sample-code-badge');

  function renderLookup(code) {
    const cleanCode = (code || '').trim().toUpperCase();
    const data = sampleBlocks[cleanCode];

    if (!lookupResult) return;

    if (!data) {
      lookupResult.innerHTML = `
        <div style="color:var(--color-danger);font-weight:600;">
          ⚠️ Reference code "${cleanCode}" not found in current 30-day index.
        </div>
        <p style="font-size:0.85rem;margin-top:0.5rem;color:var(--text-subtle);">
          Tip: In your live WordPress admin (under <em>Bot Shield ➔ Bot Detection ➔ Why Was This Blocked?</em>), reference codes remain searchable for 30 days. Click a sample badge above to test.
        </p>
      `;
      lookupResult.classList.add('show');
      return;
    }

    lookupResult.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;border-bottom:1px solid var(--border-color);padding-bottom:0.75rem;">
        <div>
          <span style="font-size:0.75rem;text-transform:uppercase;color:var(--text-subtle);font-weight:700;">Audit Reference</span>
          <h4 style="font-family:monospace;color:var(--color-pro);margin:0;">${data.code}</h4>
        </div>
        <div>
          <span class="badge ${data.score >= 90 ? 'badge-core' : 'badge-pro'}" style="font-size:0.85rem;padding:0.3rem 0.65rem;">
            Bot Score: ${data.score} / 100 (${data.classification})
          </span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:0.75rem;font-size:0.88rem;margin-bottom:1rem;">
        <div><strong>IP Address:</strong> <code>${data.ip}</code></div>
        <div><strong>Confidence:</strong> <span style="color:var(--color-success);font-weight:600;">${data.confidence}</span></div>
        <div style="grid-column: 1 / -1;"><strong>User-Agent:</strong> <code style="word-break:break-all;">${data.ua}</code></div>
        <div style="grid-column: 1 / -1;"><strong>Enforced Action:</strong> <strong>${data.decision}</strong></div>
      </div>

      <div style="margin-top:1rem;">
        <h5 style="font-size:0.85rem;text-transform:uppercase;color:var(--text-subtle);margin-bottom:0.5rem;">Signal Score Breakdown:</h5>
        <ul style="list-style:none;padding:0;margin:0;">
          ${data.signals.map(s => `
            <li style="display:flex;justify-content:space-between;align-items:center;background:var(--bg-card);border:1px solid var(--border-color);border-radius:6px;padding:0.5rem 0.75rem;margin-bottom:0.4rem;font-size:0.85rem;">
              <span><strong>${s.name}</strong> — ${s.desc}</span>
              <span style="font-weight:700;color:var(--color-danger);font-family:monospace;">${s.weight}</span>
            </li>
          `).join('')}
        </ul>
      </div>

      <div class="callout callout-tip" style="margin-top:1rem;margin-bottom:0;padding:0.75rem 1rem;">
        <div class="callout-icon">💡</div>
        <div class="callout-body" style="font-size:0.85rem;">
          <strong>Admin Guidance:</strong> ${data.recommendation}
        </div>
      </div>
    `;
    lookupResult.classList.add('show');
  }

  if (lookupBtn && lookupInput) {
    lookupBtn.addEventListener('click', () => renderLookup(lookupInput.value));
    lookupInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') renderLookup(lookupInput.value);
    });
  }

  if (sampleBadges.length > 0) {
    sampleBadges.forEach(badge => {
      badge.addEventListener('click', () => {
        const code = badge.dataset.code;
        if (lookupInput) lookupInput.value = code;
        renderLookup(code);
      });
    });
  }

  // ==========================================================================
  // 7. Live Documentation Search Index
  // ==========================================================================
  const searchIndex = [
    { title: 'Zero-Risk Mastery: The 5-Minute Setup', section: 'mastery-guide', desc: 'How to configure settings without breaking SEO or customer traffic' },
    { title: 'Monitor Mode vs Enforce Mode', section: 'smart-bot-detection', desc: 'Safe traffic observation before enabling challenge and block rules' },
    { title: 'Core SEO Whitelist & Search Engines', section: 'free-search-engines', desc: 'Why Googlebot, Bingbot, and Yahoo can never be disabled by mistake' },
    { title: 'Granular AI Crawler Rules', section: 'free-ai-rules', desc: 'Toggling GPTBot, ClaudeBot, Google-Extended, Meta, Applebot, and CCBot' },
    { title: 'Heuristic Bot Score (0–100)', section: 'smart-bot-detection', desc: 'Multi-signal analysis of headers, request velocity, and crawl patterns' },
    { title: '"Why Was This Blocked?" Reference Codes', section: 'why-blocked', desc: 'Decoding audit reference codes like BTS-XXXX to see exact block reasons' },
    { title: 'Multi-Tier Rate Limiting', section: 'rate-limiting', desc: 'Requests per minute, requests per hour, burst thresholds, and HTTP 429' },
    { title: 'Temporary & Permanent IP Management', section: 'ip-management', desc: 'Timed bans (10m, 1h, 24h, 7d, permanent) with auto-expiration' },
    { title: 'Fake Search Engine Bot Detection', section: 'fake-bots', desc: 'Reverse & forward DNS checks to catch spoofed Googlebot requests' },
    { title: 'Multi-Channel Alerts (Slack, Discord, Telegram)', section: 'alerts-anomalies', desc: 'Configuring webhooks and notification thresholds without spam' },
    { title: 'Safe / Learning Mode', section: 'learning-mode', desc: '7-day passive audit mode with 1-click recommended rule rollout' },
    { title: 'Cloudflare Edge Integration', section: 'cloudflare-edge', desc: 'Pushing blocked IPs and AI rules to Cloudflare WAF' },
    { title: 'WooCommerce & REST API Shield', section: 'ecommerce-api-shield', desc: 'Stopping product scrapers, price harvest bots, and coupon abuse' },
    { title: 'robots.txt Compliance Monitor', section: 'robots-compliance', desc: 'Comparing declared Disallow directives against actual crawler behavior' },
    { title: 'Troubleshooting: Customer Or SEO Got Blocked', section: 'troubleshooting', desc: 'Instant fixes for false positives, API exclusions, and CDN proxies' }
  ];

  const searchInput = document.getElementById('docs-search-input');
  const searchModalBackdrop = document.getElementById('search-modal-backdrop');
  const searchModalInput = document.getElementById('search-modal-input');
  const searchModalResults = document.getElementById('search-modal-results');

  function openSearchModal() {
    if (searchModalBackdrop) {
      searchModalBackdrop.classList.add('open');
      if (searchModalInput) {
        searchModalInput.value = '';
        searchModalInput.focus();
        renderSearchResults('');
      }
    }
  }

  function closeSearchModal() {
    if (searchModalBackdrop) {
      searchModalBackdrop.classList.remove('open');
    }
  }

  function renderSearchResults(query) {
    if (!searchModalResults) return;
    const clean = (query || '').toLowerCase().trim();
    const matches = clean
      ? searchIndex.filter(item => item.title.toLowerCase().includes(clean) || item.desc.toLowerCase().includes(clean))
      : searchIndex.slice(0, 6);

    if (matches.length === 0) {
      searchModalResults.innerHTML = `
        <div style="padding:1.5rem;text-align:center;color:var(--text-subtle);">
          No documentation matching "<strong>${query}</strong>". Try searching for "rate limit", "bot score", or "SEO".
        </div>
      `;
      return;
    }

    searchModalResults.innerHTML = matches.map(item => `
      <a href="#${item.section}" class="search-result-item" onclick="document.getElementById('search-modal-backdrop').classList.remove('open');">
        <h5>${item.title}</h5>
        <p>${item.desc}</p>
      </a>
    `).join('');
  }

  if (searchInput) {
    searchInput.addEventListener('click', openSearchModal);
  }

  if (searchModalInput) {
    searchModalInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });
  }

  if (searchModalBackdrop) {
    searchModalBackdrop.addEventListener('click', (e) => {
      if (e.target === searchModalBackdrop) closeSearchModal();
    });
  }

  // Keyboard Shortcuts (Cmd+K / Ctrl+K & Escape)
  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === 'Escape') {
      closeSearchModal();
    }
  });

})();
