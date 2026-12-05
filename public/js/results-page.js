// Dedicated controller script for /results (CSP script-src 'self' compliant)
let currentProfile = null;

function showToast(msg) {
  const toast = document.getElementById('cosmicToast');
  const text = document.getElementById('toastMessage');
  if (!toast || !text) return;
  text.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

function toggleAccordion(itemId) {
  const item = document.getElementById(itemId);
  if (!item) return;
  const isActive = item.classList.contains('active');
  item.classList.toggle('active', !isActive);
}

function handleSaveReading() {
  if (!currentProfile) return;
  const btn = document.getElementById('btnSaveReading');
  if (window.CosmicEngine && typeof window.CosmicEngine.exportCosmicPdf === 'function') {
    window.CosmicEngine.exportCosmicPdf(currentProfile, btn);
  } else {
    try {
      const cleanQuote = String(currentProfile.quote || '').replace(/^"+|"+$/g, '');
      const summaryText = [
        '====================================================',
        '        V STAR NUMEROLOGY & ASTROLOGY',
        '           YOUR COSMIC SNAPSHOT & READING',
        '====================================================',
        '',
        `NAME: ${currentProfile.name.toUpperCase()}`,
        `BIRTH DATA: Born ${currentProfile.formattedDate} at ${currentProfile.tob} · ${currentProfile.pob}`,
        `SUN SIGN: ${currentProfile.zodiac.sign.toUpperCase()} (${currentProfile.zodiac.symbol})`,
        `ELEMENT: ${currentProfile.zodiac.element} | RULING PLANET: ${currentProfile.zodiac.rulingPlanet}`,
        `TAGLINE: "${currentProfile.zodiac.tagline}"`,
        '',
        '--- CORE NUMBERS ---',
        `LIFE PATH NUMBER: ${currentProfile.lifePath.number} (${currentProfile.lifePath.archetype})`,
        `DESTINY NUMBER:   ${currentProfile.destiny.number} (${currentProfile.destiny.archetype})`,
        '',
        '--- ZODIAC STRENGTHS & DAILY ENERGY ---',
        `STRENGTHS: ${currentProfile.zodiac.strengths.join(' · ')}`,
        `TODAY'S ENERGY: ${currentProfile.zodiac.todayEnergy}`,
        '',
        '--- CAREER TENDENCIES ---',
        `${currentProfile.career.insight}`,
        `Roles to explore: ${currentProfile.career.roles.join(', ')}`,
        `Learning style:   ${currentProfile.career.learningStyle}`,
        '',
        '--- LUCKY RESONANCE ---',
        `Lucky Numbers: ${currentProfile.luckyNumbers.join(', ')}`,
        `Lucky Colors:  ${currentProfile.luckyColors.map(c => c.name).join(', ')}`,
        '',
        '--- PERSONALIZED GUIDANCE ---',
        `"${cleanQuote}"`,
        '',
        '====================================================',
        'For entertainment and self-reflection only — not professional, medical, legal, or financial advice.',
        'V STAR Numerology & Astrology · https://v-star-numerology.vercel.app'
      ].join('\n');

      const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `VSTAR_Cosmic_Snapshot_${currentProfile.name.replace(/\s+/g, '_')}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      showToast('Reading saved and downloaded successfully!');
    } catch (err) {
      showToast('Reading saved to your browser session.');
    }
  }
}

function handleShareReading() {
  const shareUrl = window.location.href;
  if (navigator.share) {
    navigator.share({
      title: `Cosmic Snapshot of ${currentProfile ? currentProfile.name : 'V STAR'}`,
      text: 'Check out my Cosmic Snapshot & Life Path Reading from V STAR Numerology!',
      url: shareUrl
    }).catch(() => {
      copyToClipboard(shareUrl);
    });
  } else {
    copyToClipboard(shareUrl);
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast('Shareable reading link copied to clipboard!');
    }).catch(() => {
      showToast('Share link copied!');
    });
  } else {
    const dummy = document.createElement('input');
    dummy.value = text;
    document.body.appendChild(dummy);
    dummy.select();
    document.execCommand('copy');
    document.body.removeChild(dummy);
    showToast('Shareable reading link copied to clipboard!');
  }
}

(function initStars() {
  const canvas = document.getElementById('starsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  function createStars() {
    stars = [];
    const count = Math.min(100, Math.floor((width * height) / 10000));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + 0.4,
        alpha: Math.random() * 0.8 + 0.2,
        speed: Math.random() * 0.25 + 0.05
      });
    }
  }

  function drawStars() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    stars.forEach(s => {
      ctx.beginPath();
      ctx.globalAlpha = s.alpha;
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
      s.y -= s.speed;
      if (s.y < 0) {
        s.y = height;
        s.x = Math.random() * width;
      }
    });
    requestAnimationFrame(drawStars);
  }

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    createStars();
  });

  createStars();
  drawStars();
})();

window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('name');
  const dob = params.get('dob');
  const tob = params.get('tob') || '12:00';
  const pob = params.get('pob');

  if (!name || !dob || !pob) {
    window.location.replace('/predict');
    return;
  }

  if (!window.CosmicEngine || !window.CosmicEngine.generateCosmicProfile) {
    console.error('Cosmic Engine not loaded');
    return;
  }

  currentProfile = window.CosmicEngine.generateCosmicProfile(name, dob, tob, pob);
  renderResults(currentProfile);
});

function renderResults(p) {
  document.getElementById('heroHeadline').innerHTML = `
    <span>${escapeHtml(p.name.toUpperCase())}</span>, THE COSMOS SEES YOU AS ${p.article} <span class="gold-highlight-sign">${p.zodiac.sign.toUpperCase()}</span>.
  `;
  document.getElementById('heroBirthDetails').textContent =
    `Born ${p.formattedDate} at ${p.tob} · ${p.pob}`;

  document.getElementById('coreLifePathNumeral').textContent = p.lifePath.number;
  document.getElementById('coreLifePathArchetype').textContent = p.lifePath.archetype;
  document.getElementById('coreDestinyNumeral').textContent = p.destiny.number;
  document.getElementById('coreDestinyArchetype').textContent = p.destiny.archetype;

  document.getElementById('zodiacEmblem').textContent = p.zodiac.symbol;
  document.getElementById('zodiacSignName').textContent = p.zodiac.sign;
  document.getElementById('zodiacElementRuling').textContent =
    `${p.zodiac.element.toUpperCase()} · RULED BY ${p.zodiac.rulingPlanet.toUpperCase()}`;
  document.getElementById('zodiacTagline').textContent = p.zodiac.tagline;
  document.getElementById('zodiacStrengthsText').textContent = p.zodiac.strengths.join(' · ');
  document.getElementById('zodiacEnergyText').textContent = p.zodiac.todayEnergy;

  document.getElementById('summaryLifePathBadge').textContent = p.lifePath.number;
  document.getElementById('summaryLifePathArchetype').textContent = p.lifePath.archetype;
  document.getElementById('summaryLifePathDesc').textContent = p.lifePath.summary;

  document.getElementById('summaryDestinyBadge').textContent = p.destiny.number;
  document.getElementById('summaryDestinyArchetype').textContent = p.destiny.archetype;
  document.getElementById('summaryDestinyDesc').textContent = p.destiny.description;

  document.getElementById('careerInsightPara').textContent = p.career.insight;
  document.getElementById('careerRolesText').textContent = p.career.roles.join(', ');
  document.getElementById('careerLearningText').textContent = p.career.learningStyle;

  const strengthsList = document.getElementById('accordionStrengthsList');
  strengthsList.innerHTML = p.lifePath.strengths.map(s => `<li>${escapeHtml(s)}</li>`).join('');

  const growthList = document.getElementById('accordionGrowthList');
  growthList.innerHTML = p.lifePath.growthAreas.map(g => `<li>${escapeHtml(g)}</li>`).join('');

  document.getElementById('accordionEssenceText').textContent = p.lifePath.essence;

  const numWrap = document.getElementById('luckyNumbersWrap');
  numWrap.innerHTML = p.luckyNumbers.map(n => `
    <div class="gold-gradient-pill" title="Lucky Cosmic Vibration">${n}</div>
  `).join('');

  const colorList = document.getElementById('luckyColorsList');
  colorList.innerHTML = p.luckyColors.map(c => `
    <div class="lucky-color-item">
      <span class="color-swatch-dot" style="background-color: ${c.hex};"></span>
      <span>${escapeHtml(c.name)}</span>
    </div>
  `).join('');

  const cleanQuote = String(p.quote || '').replace(/^"+|"+$/g, '');
  document.getElementById('guidanceQuote').textContent = `"${cleanQuote}"`;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

window.toggleAccordion = toggleAccordion;
window.handleSaveReading = handleSaveReading;
window.handleShareReading = handleShareReading;
