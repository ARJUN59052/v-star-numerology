// Dedicated controller script for /predict (CSP script-src 'self' compliant)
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
  const form = document.getElementById('predictForm');
  if (form) form.reset();

  if (typeof window.initPobAutocomplete === 'function') {
    window.initPobAutocomplete({
      countryInputId: 'predictCountry',
      countryDropdownId: 'predictCountrySuggestions',
      stateInputId: 'predictState',
      stateDropdownId: 'predictStateSuggestions',
      districtInputId: 'predictDistrict',
      districtDropdownId: 'predictDistrictSuggestions',
      hiddenPobId: 'pobInput'
    });
  }
});

window.addEventListener('pageshow', () => {
  const form = document.getElementById('predictForm');
  if (form) form.reset();
});

function getPredictPob() {
  const country = document.getElementById('predictCountry').value.trim();
  const state = document.getElementById('predictState').value.trim();
  const district = document.getElementById('predictDistrict').value.trim();
  const parts = [district, state, country].filter(Boolean);
  const combined = parts.join(', ');
  const hiddenPob = document.getElementById('pobInput');
  if (hiddenPob) hiddenPob.value = combined;
  return combined;
}

function handlePredictSubmit(e) {
  e.preventDefault();
  const errBanner = document.getElementById('formErrorBanner');
  errBanner.style.display = 'none';

  const name = document.getElementById('fullNameInput').value.trim();
  const dob = document.getElementById('dobInput').value;
  const tob = document.getElementById('tobInput').value || '12:00';
  const country = document.getElementById('predictCountry').value.trim();
  const state = document.getElementById('predictState').value.trim();
  const district = document.getElementById('predictDistrict').value.trim();
  const pob = getPredictPob();

  if (!name) {
    errBanner.textContent = 'Please enter your full name.';
    errBanner.style.display = 'block';
    return;
  }
  if (!dob) {
    errBanner.textContent = 'Please select your date of birth.';
    errBanner.style.display = 'block';
    return;
  }
  if (!country) {
    errBanner.textContent = 'Please enter or select your Country.';
    errBanner.style.display = 'block';
    return;
  }
  if (!state) {
    errBanner.textContent = 'Please enter or select your State.';
    errBanner.style.display = 'block';
    return;
  }
  if (!district) {
    errBanner.textContent = 'Please enter or select your District / City.';
    errBanner.style.display = 'block';
    return;
  }

  const btn = document.getElementById('btnSubmitReading');
  btn.disabled = true;
  btn.innerHTML = '<span>Aligning Celestial Energies...</span> <i class="fa-solid fa-spinner fa-spin"></i>';

  const query = new URLSearchParams({
    name: name,
    dob: dob,
    tob: tob,
    pob: pob
  }).toString();

  setTimeout(() => {
    window.location.href = '/results?' + query;
  }, 400);
}

window.getPredictPob = getPredictPob;
window.handlePredictSubmit = handlePredictSubmit;
