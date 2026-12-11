const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = matchMedia('(max-width: 650px)');
const menu = document.querySelector('.main-nav');
const menuToggle = document.querySelector('.menu-toggle');
let menuOpen = false;

function updateMenu() {
  menuToggle.hidden = !mobileLayout.matches;
  menuToggle.setAttribute('aria-expanded', String(menuOpen));
  menu.hidden = mobileLayout.matches && !menuOpen;
}

menuToggle.addEventListener('click', () => {
  menuOpen = !menuOpen;
  updateMenu();
});
menu.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menuOpen = false;
  updateMenu();
});
document.querySelector('.site-header').addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menuOpen) return;
  menuOpen = false;
  updateMenu();
  menuToggle.focus();
});
mobileLayout.addEventListener('change', () => {
  menuOpen = false;
  updateMenu();
});
updateMenu();

const productDescriptions = {
  orbit: 'O Aurora Orbit combina módulos substituíveis de comunicação, energia e controle de atitude. Sua arquitetura permite adaptar a mesma plataforma a instrumentos de sensoriamento remoto, experimentos científicos e missões de transmissão de dados.',
  rover: 'O Aurora Rover usa câmeras e sensores de profundidade para traçar rotas em terreno irregular. Seu compartimento modular pode receber instrumentos científicos ou armazenar as amostras coletadas durante a missão.',
  core: 'O Aurora Core executa modelos de visão computacional e planejamento diretamente no equipamento. A plataforma foi idealizada para operar com pouca energia e tomar decisões locais durante períodos sem comunicação.',
};

const dialog = document.querySelector('.product-dialog');
const dialogImage = dialog.querySelector('.dialog-image');
let dialogTrigger;
document.querySelectorAll('.product-action').forEach((button) => {
  if (!dialog.showModal) return;
  button.hidden = false;
  button.addEventListener('click', () => {
    const product = button.closest('.product');
    const image = product.querySelector('img');
    dialogTrigger = button;
    dialogImage.src = image.src;
    dialogImage.alt = image.alt;
    dialog.querySelector('h2').textContent = product.querySelector('h3').textContent;
    dialog.querySelector('p').textContent = productDescriptions[button.dataset.product];
    dialog.showModal();
  });
});
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => dialogTrigger?.focus({ preventScroll: true }));

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
document.querySelectorAll('.product-image').forEach((frame) => {
  frame.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || !finePointer.matches) return;
    const bounds = frame.parentElement.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / frame.offsetHeight - .5;
    frame.style.setProperty('--tilt-x', `${-y * 10}deg`);
    frame.style.setProperty('--tilt-y', `${x * 10}deg`);
  });
  frame.addEventListener('pointerleave', () => {
    frame.style.removeProperty('--tilt-x');
    frame.style.removeProperty('--tilt-y');
  });
});

const hero = document.querySelector('.hero');
const contact = document.querySelector('.contact');
const progressBar = document.querySelector('.scroll-progress');
let scrollPending = false;

function updateScroll() {
  scrollPending = false;
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.setProperty('--progress', maxScroll > 0 ? scrollY / maxScroll : 0);
  if (reducedMotion.matches) return;

  const heroProgress = Math.max(0, Math.min(1, scrollY / hero.offsetHeight));
  hero.style.setProperty('--hero-y', `${heroProgress * 78}px`);
  hero.style.setProperty('--hero-scale', 1.035 + heroProgress * .13);

  const bounds = contact.getBoundingClientRect();
  const contactProgress = 1 - bounds.top / innerHeight;
  contact.style.setProperty('--contact-y', `${(Math.max(0, Math.min(1, contactProgress)) - .5) * 52}px`);
}

function requestScrollUpdate() {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(updateScroll);
}

addEventListener('scroll', requestScrollUpdate, { passive: true });
addEventListener('resize', requestScrollUpdate);
document.querySelector('.technology-list').addEventListener('toggle', requestScrollUpdate, true);
reducedMotion.addEventListener('change', requestScrollUpdate);
updateScroll();

// A esfera e as órbitas usam pontos 3D projetados no canvas a cada quadro.
const canvas = document.querySelector('#globe');
const ctx = canvas.getContext('2d');

if (ctx) {
  const tau = 2 * Math.PI;
  const radians = Math.PI / 180;
  const dots = [];
  const tilt = .18;
  const tiltCos = Math.cos(tilt);
  const tiltSin = Math.sin(tilt);
  const orbits = [
    { inclination: .24, angle: -.19, radius: 1.48, phase: .4 },
    { inclination: .45, angle: -.91, radius: 1.51, phase: 2.8 },
    { inclination: .17, angle: .26, radius: 1.39, phase: 4.4 },
  ];
  let width = 600;
  let height = 395;
  let globeFrame = 0;
  let visible = false;

  for (let row = 0; row < landRows.length; row++) {
    const latitude = (row * 2 - 84) * radians;
    const latitudeCos = Math.cos(latitude);
    const rowStep = Math.max(1, Math.round(1 / latitudeCos));
    for (let column = 0; column < 180; column += rowStep) {
      const land = landRows[row][column] === '1';
      if (!land && (row % 2 !== 0 || column % 3 !== 0)) continue;
      const longitude = (column * 2 - 180) * radians;
      dots.push({
        x: Math.sin(longitude) * latitudeCos,
        y: Math.sin(latitude),
        z: Math.cos(longitude) * latitudeCos,
        land,
      });
    }
  }

  function orbitalPoint(orbit, angle) {
    const x = Math.cos(angle) * orbit.radius;
    const y = Math.sin(angle) * orbit.radius * Math.sin(orbit.inclination);
    return {
      x: x * Math.cos(orbit.angle) - y * Math.sin(orbit.angle),
      y: x * Math.sin(orbit.angle) + y * Math.cos(orbit.angle),
      z: Math.sin(angle) * orbit.radius * Math.cos(orbit.inclination),
    };
  }

  function drawGlobe(time) {
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width * .29, height * .37);
    const staticScene = reducedMotion.matches;
    const scrollOffset = staticScene ? 0 : (innerHeight * .58 - canvas.getBoundingClientRect().top) / innerHeight;
    const spin = -.92 + scrollOffset * 1.15 + (staticScene ? 0 : time * .00010);
    const lonCos = Math.cos(spin);
    const lonSin = Math.sin(spin);

    ctx.strokeStyle = 'rgba(173,198,116,.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.08, 0, tau);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 72; i++) {
      const angle = i * tau / 72;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const outer = i % 6 === 0 ? 1.18 : 1.11;
      ctx.moveTo(cx + x * 1.06, cy + y * 1.06);
      ctx.lineTo(cx + x * outer, cy + y * outer);
    }
    ctx.moveTo(cx - radius * 1.52, cy);
    ctx.lineTo(cx + radius * 1.52, cy);
    ctx.moveTo(cx, cy - radius * 1.25);
    ctx.lineTo(cx, cy + radius * 1.25);
    ctx.stroke();

    function drawOrbits(front) {
      orbits.forEach((orbit, index) => {
        const animatedOrbit = { ...orbit, angle: orbit.angle + scrollOffset * (.13 + index * .05) };
        ctx.strokeStyle = front ? 'rgba(219,255,63,.83)' : 'rgba(219,255,63,.29)';
        ctx.beginPath();
        for (let step = 0; step <= 60; step++) {
          const angle = (front ? 0 : Math.PI) + step * Math.PI / 60;
          const point = orbitalPoint(animatedOrbit, angle);
          const x = cx + point.x * radius;
          const y = cy + point.y * radius;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const satelliteAngle = orbit.phase + (staticScene ? 0 : time * (.00034 + index * .00011) + scrollOffset);
        const satellite = orbitalPoint(animatedOrbit, satelliteAngle);
        if ((satellite.z >= 0) !== front) return;
        ctx.fillStyle = front ? '#e8ff76' : '#a1b64a';
        ctx.beginPath();
        ctx.arc(cx + satellite.x * radius, cy + satellite.y * radius, front ? 2.85 : 1.7, 0, tau);
        ctx.fill();
      });
    }

    drawOrbits(false);
    const shade = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    shade.addColorStop(0, '#111e12');
    shade.addColorStop(1, '#080f0b');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, tau);
    ctx.fill();

    for (const dot of dots) {
      const x = dot.x * lonCos - dot.z * lonSin;
      const longitudeDepth = dot.x * lonSin + dot.z * lonCos;
      const y = dot.y * tiltCos - longitudeDepth * tiltSin;
      const depth = dot.y * tiltSin + longitudeDepth * tiltCos;
      if (depth < 0) continue;

      const size = dot.land ? .85 + depth * .45 : .64;
      ctx.globalAlpha = dot.land ? .46 + depth * .52 : .28 + depth * .17;
      ctx.fillStyle = dot.land ? '#dceba7' : '#91ac78';
      ctx.fillRect(cx + x * radius, cy - y * radius, size, size);
    }
    ctx.globalAlpha = 1;
    drawOrbits(true);
  }

  function resizeGlobe() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const density = Math.min(2, devicePixelRatio || 1);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    drawGlobe(performance.now());
  }

  function animateGlobe(time) {
    drawGlobe(time);
    globeFrame = visible && !reducedMotion.matches ? requestAnimationFrame(animateGlobe) : 0;
  }

  function updateGlobeMotion() {
    cancelAnimationFrame(globeFrame);
    globeFrame = 0;
    if (visible || reducedMotion.matches) animateGlobe(performance.now());
  }

  new ResizeObserver(resizeGlobe).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateGlobeMotion();
  }).observe(canvas);
  reducedMotion.addEventListener('change', updateGlobeMotion);
}
