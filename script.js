const focusItems = [
  "agent behavior arenas",
  "AI training telemetry",
  "2D and 3D engine prototypes",
  "reward-shaped gameplay loops",
  "simulation data pipelines",
  "game feel and production polish"
];

const demos = [
  {
    key: "Godot",
    title: "Godot Training Arena",
    copy: "A 2D pathfinding arena with deterministic agents, obstacle avoidance, shaped rewards, and JSONL observations.",
    color: "#45d8ff",
    agents: 10,
    obstacles: 12,
    speed: 1.12
  },
  {
    key: "Defold",
    title: "Defold Training Runner",
    copy: "A compact Lua runner that records state-action-reward traces from a lightweight engine loop.",
    color: "#57f0a2",
    agents: 8,
    obstacles: 10,
    speed: 1.24
  },
  {
    key: "Panda3D",
    title: "Panda3D Training Lab",
    copy: "A Python 3D lab with visible simulation and headless data generation for AI datasets.",
    color: "#f4bd55",
    agents: 8,
    obstacles: 11,
    speed: 1.02
  },
  {
    key: "Solar2D",
    title: "Solar2D Training Sim",
    copy: "A mobile-friendly 2D simulation with tap-inspired curriculum obstacles and continuous observation logging.",
    color: "#ff5d57",
    agents: 9,
    obstacles: 11,
    speed: 1.18
  },
  {
    key: "Stride",
    title: "Stride Training Arena",
    copy: "A C# simulation model and Stride script designed for 3D agent state, reward, collision, and telemetry loops.",
    color: "#a275ff",
    agents: 10,
    obstacles: 12,
    speed: 0.96
  },
  {
    key: "O3DE",
    title: "O3DE Training Sandbox",
    copy: "An O3DE component and Lua prototype for entity-driven simulation data capture.",
    color: "#45d8ff",
    agents: 10,
    obstacles: 12,
    speed: 1.06
  }
];

const focusNode = document.querySelector("#typed-text");
let focusIndex = 0;
let charIndex = 0;
let deleting = false;

function typeFocus() {
  if (!focusNode) return;
  const word = focusItems[focusIndex];
  focusNode.textContent = word.slice(0, charIndex);

  if (!deleting && charIndex < word.length) {
    charIndex += 1;
    window.setTimeout(typeFocus, 58);
    return;
  }

  if (!deleting && charIndex === word.length) {
    deleting = true;
    window.setTimeout(typeFocus, 1250);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    window.setTimeout(typeFocus, 28);
    return;
  }

  deleting = false;
  focusIndex = (focusIndex + 1) % focusItems.length;
  window.setTimeout(typeFocus, 180);
}

typeFocus();

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

function animateCounter(element) {
  const target = Number(element.dataset.count);
  const decimals = Number(element.dataset.decimals || 0);
  const duration = 1400;
  const start = performance.now();
  element.textContent = "0";

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = decimals
      ? value.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(value).toLocaleString();
    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      element.textContent = decimals
        ? target.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
        : target.toLocaleString();
    }
  }

  requestAnimationFrame(frame);
}

const metricObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      metricObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll("[data-count]").forEach(element => metricObserver.observe(element));

const canvas = document.querySelector("#arena-canvas");
const context = canvas?.getContext("2d");
const demoButtons = document.querySelector("#demo-buttons");
const demoTitle = document.querySelector("#demo-title");
const demoCopy = document.querySelector("#demo-copy");
const activeEngine = document.querySelector("#active-engine");
const rewardReadout = document.querySelector("#reward-readout");
const telemetryLine = document.querySelector("#telemetry-line");

let selectedDemo = demos[0];
let tick = 0;
let particles = [];
let obstacles = [];
let agents = [];

function createDemoButton(demo) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = demo.key;
  button.dataset.engine = demo.key;
  button.addEventListener("click", () => selectDemo(demo.key));
  demoButtons?.appendChild(button);
}

function random(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function resizeCanvas() {
  if (!canvas || !context) return;
  const box = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.max(320, Math.floor(box.width * ratio));
  canvas.height = Math.max(320, Math.floor(box.height * ratio));
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function resetArena() {
  if (!canvas) return;
  const box = canvas.getBoundingClientRect();
  const width = Math.max(box.width, 320);
  const height = Math.max(box.height, 320);
  obstacles = [];
  agents = [];
  particles = [];

  for (let i = 0; i < selectedDemo.obstacles; i += 1) {
    obstacles.push({
      x: 80 + random(i + selectedDemo.obstacles * 3) * (width - 160),
      y: 90 + random(i + selectedDemo.agents * 7) * (height - 170),
      r: 16 + random(i * 2 + 11) * 24
    });
  }

  for (let i = 0; i < selectedDemo.agents; i += 1) {
    agents.push({
      id: i + 1,
      x: 70 + random(i * 9 + 3) * (width - 140),
      y: 90 + random(i * 5 + 13) * (height - 160),
      vx: 0,
      vy: 0,
      gx: 70 + random(i * 15 + 31) * (width - 140),
      gy: 90 + random(i * 17 + 43) * (height - 160),
      reward: 0
    });
  }
}

function selectDemo(key) {
  const demo = demos.find(item => item.key === key) || demos[0];
  selectedDemo = demo;
  tick = 0;
  demoTitle.textContent = demo.title;
  demoCopy.textContent = demo.copy;
  activeEngine.textContent = demo.key;
  document.querySelectorAll(".demo-buttons button").forEach(button => {
    button.classList.toggle("active", button.dataset.engine === demo.key);
  });
  resetArena();
}

function stepArena(width, height) {
  tick += 1;
  let totalReward = 0;
  agents.forEach(agent => {
    let ax = agent.gx - agent.x;
    let ay = agent.gy - agent.y;
    const goalDistance = Math.max(Math.hypot(ax, ay), 0.001);
    ax /= goalDistance;
    ay /= goalDistance;
    let collision = false;

    obstacles.forEach(obstacle => {
      const ox = agent.x - obstacle.x;
      const oy = agent.y - obstacle.y;
      const distance = Math.max(Math.hypot(ox, oy), 0.001);
      if (distance < obstacle.r + 8) collision = true;
      if (distance < obstacle.r + 60) {
        ax += (ox / distance) * 1.5;
        ay += (oy / distance) * 1.5;
      }
    });

    agent.vx = agent.vx * 0.91 + ax * selectedDemo.speed * 0.72;
    agent.vy = agent.vy * 0.91 + ay * selectedDemo.speed * 0.72;
    agent.x = Math.max(22, Math.min(width - 22, agent.x + agent.vx));
    agent.y = Math.max(62, Math.min(height - 24, agent.y + agent.vy));

    const distance = Math.hypot(agent.gx - agent.x, agent.gy - agent.y);
    let reward = -distance / Math.max(width, height);
    if (collision) reward -= 0.9;
    if (distance < 22) {
      reward += 5;
      agent.gx = 70 + random(tick + agent.id * 11) * (width - 140);
      agent.gy = 90 + random(tick + agent.id * 17) * (height - 160);
    }
    agent.reward += reward;
    totalReward += reward;
    particles.push({ x: agent.x, y: agent.y, life: 1, color: selectedDemo.color });
  });

  particles = particles.filter(particle => {
    particle.life -= 0.025;
    return particle.life > 0;
  }).slice(-360);

  const leader = agents[0] || { id: 1, x: 0, y: 0, vx: 0, vy: 0, reward: 0 };
  rewardReadout.textContent = `reward ${totalReward.toFixed(2)}`;
  telemetryLine.textContent = JSON.stringify({
    tick,
    engine: selectedDemo.key,
    agent_id: leader.id,
    x: Number(leader.x.toFixed(1)),
    y: Number(leader.y.toFixed(1)),
    vx: Number(leader.vx.toFixed(2)),
    vy: Number(leader.vy.toFixed(2)),
    reward: Number(leader.reward.toFixed(3))
  });
}

function drawArena() {
  if (!canvas || !context) return;
  const box = canvas.getBoundingClientRect();
  const width = box.width;
  const height = box.height;
  stepArena(width, height);

  context.clearRect(0, 0, width, height);
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#050814");
  gradient.addColorStop(0.55, "#081225");
  gradient.addColorStop(1, "#02040a");
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(69,216,255,0.08)";
  context.lineWidth = 1;
  for (let x = 0; x < width; x += 44) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 0; y < height; y += 44) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  particles.forEach(particle => {
    context.globalAlpha = Math.max(0, particle.life) * 0.5;
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, 2.5, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;

  obstacles.forEach(obstacle => {
    context.fillStyle = "rgba(255,93,87,0.62)";
    context.strokeStyle = "rgba(255,189,85,0.55)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(obstacle.x, obstacle.y, obstacle.r, 0, Math.PI * 2);
    context.fill();
    context.stroke();
  });

  agents.forEach(agent => {
    context.strokeStyle = `${selectedDemo.color}88`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(agent.x, agent.y);
    context.lineTo(agent.gx, agent.gy);
    context.stroke();

    context.fillStyle = "rgba(87,240,162,0.25)";
    context.beginPath();
    context.arc(agent.gx, agent.gy, 17, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = selectedDemo.color;
    context.shadowColor = selectedDemo.color;
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(agent.x, agent.y, 8, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  });

  requestAnimationFrame(drawArena);
}

demos.forEach(createDemoButton);
resizeCanvas();
selectDemo("Godot");
drawArena();
window.addEventListener("resize", () => {
  resizeCanvas();
  resetArena();
});

document.querySelectorAll("a[href^='#']").forEach(anchor => {
  anchor.addEventListener("click", event => {
    const id = anchor.getAttribute("href");
    const target = document.querySelector(id);
    if (!target) return;
    const demo = anchor.dataset.jumpDemo;
    if (demo) selectDemo(demo);
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
