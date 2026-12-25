(() => {
  const lightsRoot = document.getElementById("lights");
  const canvas = document.getElementById("snow");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const LIGHT_COLORS = [
    "#ff4b4b",
    "#ffc440",
    "#5ab0ff",
    "#fff4d2",
    "#7dffb0",
    "#ff7ad4",
  ];

  function treePoint() {
    const wide = window.innerWidth >= window.innerHeight;
    const t = Math.pow(Math.random(), 0.72);
    const top = wide ? 29.2 : 23.2;
    const bottom = wide ? 76.5 : 71.4;
    const y = top + t * (bottom - top);
    const halfWidth = wide ? 1.8 + t * 15.6 : 2.6 + t * 14.4;
    const x = 50 + (Math.random() * 2 - 1) * halfWidth;
    return { x, y, t };
  }

  function createLights() {
    const count = window.innerWidth < 700 ? 64 : 92;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const point = treePoint();
      const light = document.createElement("span");
      const size = 2.1 + Math.random() * 2.4 + point.t * 1.2;
      light.className = "light";
      light.style.left = `${point.x}%`;
      light.style.top = `${point.y}%`;
      light.style.width = `${size}px`;
      light.style.height = `${size}px`;
      light.style.color = LIGHT_COLORS[i % LIGHT_COLORS.length];
      light.style.background = LIGHT_COLORS[i % LIGHT_COLORS.length];
      light.style.setProperty("--dur", `${1.1 + Math.random() * 2.2}s`);
      light.style.setProperty("--delay", `${Math.random() * 2.4}s`);
      fragment.appendChild(light);
    }

    lightsRoot.replaceChildren(fragment);
  }

  const flakes = [];

  function flakeCount() {
    if (reduceMotion) return 0;
    return window.innerWidth < 700 ? 70 : 130;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnFlake(initial) {
    const size = 0.8 + Math.random() * 2.8;
    return {
      x: Math.random() * window.innerWidth,
      y: initial ? Math.random() * window.innerHeight : -8 - Math.random() * 40,
      r: size,
      speed: 0.35 + size * 0.38 + Math.random() * 0.45,
      drift: (Math.random() - 0.5) * 0.45,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.016,
      alpha: 0.35 + Math.random() * 0.55,
    };
  }

  function resetFlakes() {
    flakes.length = 0;
    const total = flakeCount();
    for (let i = 0; i < total; i += 1) {
      flakes.push(spawnFlake(true));
    }
  }

  function drawSnow() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const flake of flakes) {
      flake.sway += flake.swaySpeed;
      flake.y += flake.speed;
      flake.x += flake.drift + Math.sin(flake.sway) * 0.35;

      if (flake.y > window.innerHeight + 10) {
        Object.assign(flake, spawnFlake(false));
      }
      if (flake.x < -10) flake.x = window.innerWidth + 8;
      if (flake.x > window.innerWidth + 10) flake.x = -8;

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(drawSnow);
  }

  function layout() {
    resizeCanvas();
    resetFlakes();
    createLights();
  }

  layout();
  if (!reduceMotion) {
    drawSnow();
  }

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(layout, 120);
  });
})();
