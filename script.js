const elements = [
  {
    id: "phospholipid",
    visual: "phospholipid",
    name: "磷脂双分子层",
  },
  {
    id: "channel",
    visual: "channel",
    name: "通道蛋白",
  },
  {
    id: "carrier",
    visual: "carrier",
    name: "载体蛋白",
  },
  {
    id: "atp",
    visual: "atp",
    name: "ATP",
  },
  {
    id: "vesicle",
    visual: "vesicle",
    name: "囊泡",
  },
  {
    id: "gradient",
    visual: "gradient",
    name: "浓度梯度",
  },
];

const tasks = [
  {
    type: "主动运输",
    text: "小肠上皮细胞吸收葡萄糖：葡萄糖从肠腔进入小肠上皮细胞。",
    hint: "想一想葡萄糖是否能直接穿过脂质区域，以及该过程是否需要能量参与。",
    required: ["carrier", "atp"],
    explanation: "葡萄糖吸收属于需要载体参与的主动运输相关过程，要选载体蛋白和 ATP。",
    particle: "glucose",
  },
  {
    type: "协助扩散",
    text: "红细胞吸收葡萄糖：葡萄糖顺浓度梯度进入红细胞，不直接消耗 ATP。",
    hint: "判断它是否需要膜蛋白协助，再判断是否需要直接消耗能量。",
    required: ["carrier", "gradient"],
    explanation: "红细胞吸收葡萄糖依靠载体蛋白，顺浓度梯度进行，属于协助扩散。",
    particle: "glucose",
  },
  {
    type: "自由扩散",
    text: "氧气进入组织细胞：氧气分子小、脂溶性较强，从毛细血管周围进入正在呼吸作用的组织细胞。",
    hint: "关注氧气分子的大小和脂溶性，再考虑它移动的方向。",
    required: ["phospholipid", "gradient"],
    explanation: "氧气可直接穿过磷脂双分子层，动力来自浓度梯度，不需要蛋白或 ATP。",
    particle: "oxygen",
  },
  {
    type: "渗透作用",
    text: "水分子快速进入植物根毛细胞：土壤中的水分大量、快速进入根毛细胞。",
    hint: "水分子很小，但快速大量通过膜时常需要特殊通道。",
    required: ["channel", "gradient"],
    explanation: "水的快速跨膜运输常经通道蛋白，仍然是顺梯度的被动过程。",
    particle: "water",
  },
  {
    type: "主动运输",
    text: "神经细胞维持钠钾离子分布：细胞在安静状态下长期保持细胞内外钠、钾离子分布差异。",
    hint: "离子跨膜通常不能直接穿过脂质区域；维持浓度差常需要能量。",
    required: ["carrier", "atp"],
    explanation: "维持钠钾离子浓度差属于主动运输，可用载体蛋白和 ATP 表示。",
    particle: "ion",
  },
  {
    type: "胞吐",
    text: "胰岛 B 细胞分泌胰岛素：蛋白质类激素释放到细胞外。",
    hint: "大分子物质通常不会逐个穿过膜蛋白，而是借助膜性结构整体转运。",
    required: ["vesicle", "atp"],
    explanation: "胰岛素是大分子，分泌时通过胞吐，需要囊泡运输并消耗能量。",
    particle: "protein",
  },
  {
    type: "胞吞",
    text: "白细胞吞噬细菌：较大的颗粒进入细胞内部。",
    hint: "较大的颗粒进入细胞时，细胞膜会发生明显形变。",
    required: ["vesicle", "atp"],
    explanation: "吞噬细菌属于胞吞，需要膜形变形成囊泡，并消耗能量。",
    particle: "large",
  },
  {
    type: "协助扩散",
    text: "神经细胞短时间产生电信号：膜上的钾离子通道开放，钾离子快速通过通道移动。",
    hint: "离子很难直接穿过脂质区域；如果是顺着已有差异移动，通常不需要 ATP。",
    required: ["channel", "gradient"],
    explanation: "离子不能直接穿过磷脂层，需要通道蛋白；顺梯度时不消耗 ATP。",
    particle: "ion",
  },
];

const taskText = document.querySelector("#taskText");
const taskType = document.querySelector("#taskType");
const roundCounter = document.querySelector("#roundCounter");
const elementBank = document.querySelector("#elementBank");
const membraneDrop = document.querySelector("#membraneDrop");
const selectedItems = document.querySelector("#selectedItems");
const feedbackState = document.querySelector("#feedbackState");
const feedbackText = document.querySelector("#feedbackText");
const hintBtn = document.querySelector("#hintBtn");
const hintText = document.querySelector("#hintText");
const answerChips = document.querySelector("#answerChips");
const newTaskBtn = document.querySelector("#newTaskBtn");
const checkBtn = document.querySelector("#checkBtn");
const resetBtn = document.querySelector("#resetBtn");
const scoreValue = document.querySelector("#scoreValue");
const streakValue = document.querySelector("#streakValue");
const accuracyValue = document.querySelector("#accuracyValue");
const particleField = document.querySelector("#particleField");
const transportPath = document.querySelector("#transportPath");

let currentTask = null;
let selected = new Set();
let score = 0;
let streak = 0;
let attempts = 0;
let correct = 0;
let round = 1;
let taskQueue = [];
let activityComplete = false;

function renderElements() {
  elementBank.innerHTML = "";
  elements.forEach((item) => {
    const card = document.createElement("div");
    card.className = "element-card";
    card.draggable = true;
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="element-visual ${item.visual}" aria-hidden="true">${buildElementVisual(item.visual)}</div>
      <div class="element-copy">
        <strong>${item.name}</strong>
      </div>
    `;
    card.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", item.id);
    });
    card.addEventListener("click", () => toggleElement(item.id));
    elementBank.append(card);
  });
}

function renderSelected() {
  selectedItems.innerHTML = "";
  document.querySelectorAll(".element-card").forEach((card) => {
    card.classList.toggle("selected", selected.has(card.dataset.id));
  });

  selected.forEach((id) => {
    const item = elements.find((element) => element.id === id);
    const placed = document.createElement("div");
    placed.className = "placed-item";
    placed.innerHTML = `<span class="placed-visual ${item.visual}" aria-hidden="true">${buildElementVisual(item.visual)}</span><span>${item.name}</span><button type="button" aria-label="移除 ${item.name}">×</button>`;
    placed.querySelector("button").addEventListener("click", () => {
      selected.delete(id);
      renderSelected();
    });
    selectedItems.append(placed);
  });
}

function toggleElement(id) {
  if (selected.has(id)) {
    selected.delete(id);
  } else {
    selected.add(id);
  }
  renderSelected();
}

function chooseTask() {
  if (taskQueue.length === 0) {
    if (currentTask) {
      completeActivity();
      return;
    }
    taskQueue = shuffleTasks();
  }
  const index = taskQueue.shift();
  currentTask = tasks[index];
  selected.clear();
  taskType.textContent = "情境任务";
  taskText.textContent = currentTask.text;
  roundCounter.textContent = `第 ${round} 题`;
  newTaskBtn.textContent = taskQueue.length === 0 ? "完成本轮" : "换一题";
  hintText.hidden = true;
  hintText.textContent = currentTask.hint;
  feedbackState.className = "feedback-state";
  feedbackState.textContent = "等待检测";
  feedbackText.textContent = "阅读任务，把你认为必要的要素拖到细胞膜上。";
  answerChips.innerHTML = "";
  renderSelected();
  renderParticles(currentTask.particle);
}

function completeActivity() {
  activityComplete = true;
  currentTask = null;
  selected.clear();
  taskType.textContent = "本轮完成";
  taskText.textContent = `本轮 ${tasks.length} 道题已经全部出现，没有重复题目。`;
  roundCounter.textContent = `共 ${tasks.length} 题`;
  newTaskBtn.textContent = "重新开始";
  hintText.hidden = true;
  feedbackState.className = "feedback-state good";
  feedbackState.textContent = "完成";
  feedbackText.textContent = "可以查看成绩，或重新开始一轮新的随机活动。";
  answerChips.innerHTML = "";
  particleField.innerHTML = "";
  renderSelected();
}

function restartActivity() {
  currentTask = null;
  selected.clear();
  taskQueue = [];
  activityComplete = false;
  score = 0;
  streak = 0;
  attempts = 0;
  correct = 0;
  round = 1;
  updateScore();
  chooseTask();
}

function shuffleTasks() {
  const queue = tasks.map((_, index) => index);
  for (let index = queue.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [queue[index], queue[swapIndex]] = [queue[swapIndex], queue[index]];
  }
  return queue;
}

function renderParticles(kind) {
  particleField.innerHTML = "";
  const positions = [
    [28, 18],
    [54, 14],
    [75, 28],
    [18, 70],
    [42, 78],
    [82, 66],
    [63, 86],
    [35, 38],
  ];

  positions.forEach(([left, top], index) => {
    const particle = document.createElement("div");
    particle.className = `particle ${kind}`;
    particle.innerHTML = buildParticleVisual(kind);
    particle.style.left = `${left}%`;
    particle.style.top = `${top}%`;
    particle.style.animationDelay = `${index * 80}ms`;
    particleField.append(particle);
  });
}

function checkAnswer() {
  if (!currentTask) {
    return;
  }
  const required = new Set(currentTask.required);
  const selectedIds = [...selected];
  const missing = [...required].filter((id) => !selected.has(id));
  const extra = selectedIds.filter((id) => !required.has(id));
  const isCorrect = missing.length === 0 && extra.length === 0;

  attempts += 1;
  if (isCorrect) {
    score += 10;
    streak += 1;
    correct += 1;
    feedbackState.className = "feedback-state good";
    feedbackState.textContent = `${currentTask.type}成功`;
    feedbackText.textContent = currentTask.explanation;
    renderAnswerChips();
    animateTransport();
  } else {
    streak = 0;
    feedbackState.className = "feedback-state bad";
    feedbackState.textContent = "需要修正";
    feedbackText.textContent = buildRetryMessage(missing, extra);
    answerChips.innerHTML = "";
  }

  updateScore();
}

function buildRetryMessage(missing, extra) {
  if (missing.length && extra.length) {
    return "这个方案还不准确：可能有必要要素没放上去，也可能混入了无关要素。可以修改后再检测。";
  }
  if (missing.length) {
    return "这个方案还不完整。可以结合物质大小、是否顺梯度、是否需要能量再试一次。";
  }
  return "这个方案里有多余要素。删掉不必要的组件后再检测。";
}

function renderAnswerChips() {
  answerChips.innerHTML = "";
  currentTask.required.forEach((id) => {
    const chip = document.createElement("span");
    chip.className = "answer-chip";
    chip.textContent = getName(id);
    answerChips.append(chip);
  });
}

function getName(id) {
  return elements.find((item) => item.id === id)?.name || id;
}

function buildElementVisual(type) {
  const visuals = {
    phospholipid: "<i></i><i></i><i></i><i></i>",
    channel: "<i></i><i></i><b></b>",
    carrier: "<i></i><i></i><b></b><em></em>",
    atp: "<b>ATP</b><i></i><i></i>",
    vesicle: "<i></i><b></b>",
    gradient: "<i></i><i></i><i></i>",
  };
  return visuals[type] || "";
}

function buildParticleVisual(kind) {
  const visuals = {
    glucose: "<b></b><i></i><i></i><i></i>",
    oxygen: "<b>O</b><b>O</b>",
    water: "<b>O</b><i></i><i></i>",
    ion: "<b>+</b>",
    protein: "<i></i><i></i><i></i><i></i>",
    large: "<b></b><i></i>",
  };
  return visuals[kind] || "";
}

function animateTransport() {
  transportPath.classList.remove("run");
  window.requestAnimationFrame(() => {
    transportPath.classList.add("run");
  });
}

function updateScore() {
  scoreValue.textContent = score;
  streakValue.textContent = streak;
  accuracyValue.textContent = `${Math.round((correct / attempts) * 100)}%`;
}

membraneDrop.addEventListener("dragover", (event) => {
  event.preventDefault();
  membraneDrop.classList.add("drag-over");
});

membraneDrop.addEventListener("dragleave", () => {
  membraneDrop.classList.remove("drag-over");
});

membraneDrop.addEventListener("drop", (event) => {
  event.preventDefault();
  membraneDrop.classList.remove("drag-over");
  const id = event.dataTransfer.getData("text/plain");
  if (elements.some((item) => item.id === id)) {
    selected.add(id);
    renderSelected();
  }
});

newTaskBtn.addEventListener("click", () => {
  if (activityComplete) {
    restartActivity();
    return;
  }
  round += 1;
  chooseTask();
});

checkBtn.addEventListener("click", checkAnswer);
hintBtn.addEventListener("click", () => {
  hintText.hidden = !hintText.hidden;
});
resetBtn.addEventListener("click", () => {
  selected.clear();
  renderSelected();
});

renderElements();
chooseTask();
