import { sortingAlgorithms, generateRandomArray } from '/src/algorithms/sorting/index.js';
import { createTimeline } from '/src/engine/timeline.js';
import { createPlaybackController } from '/src/engine/playbackController.js';

const BAR_STATUS_TAGS = {
  comparing: { className: 'yellow', text: 'Comparing' },
  swapping: { className: 'magenta', text: 'Swapping' },
  pivot: { className: 'cyan', text: 'Pivot/Active' },
  sorted: { className: 'green', text: 'Sorted' }
};

// App State
let currentAlgoIndex = 0;
let currentArray = [5, 2, 8, 4, 1, 7];

const timeline = createTimeline(sortingAlgorithms[0].generateSnapshots(currentArray));
const controller = createPlaybackController(timeline, {
  speed: 1.0,
  baseDelayMs: 1000
});

// DOM Elements
const algoTabs = document.getElementById('algoTabs');
const btnCycleAlgo = document.getElementById('btnCycleAlgo');
const btnNewArray = document.getElementById('btnNewArray');
const visualizerTitle = document.getElementById('visualizerTitle');
const complexityBadge = document.getElementById('complexityBadge');
const algoDescription = document.getElementById('algoDescription');
const complexityChips = document.getElementById('complexityChips');
const barsTitle = document.getElementById('barsTitle');
const arrayPreview = document.getElementById('arrayPreview');
const sampleBars = document.getElementById('sampleBars');
const codeTitle = document.getElementById('codeTitle');
const codeContainer = document.getElementById('codeContainer');
const explanationText = document.getElementById('explanationText');
const statStep = document.getElementById('statStep');
const statComparisons = document.getElementById('statComparisons');
const statSwaps = document.getElementById('statSwaps');
const statState = document.getElementById('statState');
const btnPlayPause = document.getElementById('btnPlayPause');
const playIcon = document.getElementById('playIcon');
const playLabel = document.getElementById('playLabel');
const btnNext = document.getElementById('btnNext');
const btnPrev = document.getElementById('btnPrev');
const btnReset = document.getElementById('btnReset');
const speedButtons = document.querySelectorAll('.speed-btn');

function getCurrentAlgo() {
  return sortingAlgorithms[currentAlgoIndex];
}

function buildAlgoTabs() {
  algoTabs.innerHTML = '';
  sortingAlgorithms.forEach((algo, index) => {
    const btn = document.createElement('button');
    btn.className = 'algo-tab';
    btn.type = 'button';
    btn.dataset.algoIndex = String(index);
    btn.setAttribute('role', 'tab');
    btn.title = `Switch to ${algo.name} (Press ${index + 1})`;

    const keyHint = document.createElement('kbd');
    keyHint.textContent = String(index + 1);

    const label = document.createElement('span');
    label.textContent = algo.name;

    btn.appendChild(keyHint);
    btn.appendChild(label);
    btn.addEventListener('click', () => loadAlgorithm(index));
    algoTabs.appendChild(btn);
  });
}

function updateAlgoMetaUI() {
  const algo = getCurrentAlgo();
  visualizerTitle.textContent = `[1] ${algo.name}`;
  complexityBadge.textContent = `Time: ${algo.timeComplexity.average} | Space: ${algo.spaceComplexity}`;
  codeTitle.textContent = `[2] ${algo.name} Source Code`;
  algoDescription.textContent = algo.description;
  arrayPreview.textContent = `Input: [${currentArray.join(', ')}]`;

  const chips = [
    ['Best', algo.timeComplexity.best],
    ['Avg', algo.timeComplexity.average],
    ['Worst', algo.timeComplexity.worst],
    ['Space', algo.spaceComplexity]
  ];
  complexityChips.innerHTML = '';
  for (const [label, value] of chips) {
    const chip = document.createElement('span');
    chip.className = 'complexity-chip';
    chip.innerHTML = `${label}: <strong>${value}</strong>`;
    complexityChips.appendChild(chip);
  }

  algoTabs.querySelectorAll('.algo-tab').forEach((tab, idx) => {
    const isActive = idx === currentAlgoIndex;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });
}

function renderCode(codeLines, activeLineNum) {
  codeContainer.innerHTML = '';
  codeLines.forEach((lineText, idx) => {
    const lineNum = idx + 1;
    const isActive = lineNum === activeLineNum;
    const row = document.createElement('div');
    row.className = `code-line ${isActive ? 'active' : ''}`;

    const numSpan = document.createElement('span');
    numSpan.className = 'line-num';
    numSpan.textContent = lineNum;

    const textSpan = document.createElement('span');
    textSpan.className = 'line-text';
    textSpan.textContent = lineText;

    row.appendChild(numSpan);
    row.appendChild(textSpan);
    codeContainer.appendChild(row);

    if (isActive) {
      row.scrollIntoView({ block: 'nearest' });
    }
  });
}

function renderBars(bars) {
  sampleBars.innerHTML = '';
  const maxVal = Math.max(1, ...bars.map(b => b.val));

  bars.forEach((bar, idx) => {
    const status = bar.status || 'normal';
    const row = document.createElement('div');
    row.className = `bar-row ${status}`;

    const indexSpan = document.createElement('span');
    indexSpan.className = 'bar-index';
    indexSpan.textContent = `[${idx}]`;

    const valSpan = document.createElement('span');
    valSpan.className = 'bar-val';
    valSpan.textContent = bar.val;

    const fillDiv = document.createElement('div');
    fillDiv.className = 'bar-fill';
    const widthPx = Math.max(16, Math.round((bar.val / maxVal) * 220));
    fillDiv.style.width = `${widthPx}px`;

    row.appendChild(indexSpan);
    row.appendChild(valSpan);
    row.appendChild(fillDiv);

    const tagMeta = BAR_STATUS_TAGS[status];
    if (tagMeta) {
      const tag = document.createElement('span');
      tag.className = `action-tag ${tagMeta.className}`;
      tag.textContent = tagMeta.text;
      row.appendChild(tag);
    }

    sampleBars.appendChild(row);
  });
}

function syncSpeedButtons(activeSpeed) {
  speedButtons.forEach((btn) => {
    const btnSpeed = parseFloat(btn.dataset.speed);
    btn.classList.toggle('active', Math.abs(btnSpeed - activeSpeed) < 0.01);
  });
}

function loadAlgorithm(newIndex, newArray = null) {
  controller.pause();
  currentAlgoIndex = ((newIndex % sortingAlgorithms.length) + sortingAlgorithms.length) % sortingAlgorithms.length;
  if (Array.isArray(newArray) && newArray.length > 0) {
    currentArray = [...newArray];
  }
  const algo = getCurrentAlgo();
  timeline.loadSnapshots(algo.generateSnapshots(currentArray));
  updateAlgoMetaUI();
  controller.reset();
}

// Subscribe to playback state updates
controller.onUpdate((state) => {
  const snapshot = state.snapshot;
  if (!snapshot) return;

  const algo = getCurrentAlgo();
  barsTitle.textContent = `${algo.name} [Step ${state.stepNumber}/${state.totalSteps}]`;
  renderBars(snapshot.bars);
  renderCode(algo.code, snapshot.line);
  explanationText.textContent = snapshot.explanation;

  statStep.textContent = `${state.stepNumber}/${state.totalSteps}`;
  statComparisons.textContent = snapshot.comparisons || 0;
  statSwaps.textContent = snapshot.swaps || 0;

  let badgeText = '[PAUSED]';
  let badgeColor = '#facc15';
  let badgeBg = 'rgba(250, 204, 21, 0.15)';

  if (state.isPlaying) {
    badgeText = '[PLAYING]';
    badgeColor = '#4ade80';
    badgeBg = 'rgba(74, 222, 128, 0.15)';
  } else if (state.isAtEnd) {
    badgeText = '[COMPLETED]';
    badgeColor = '#38bdf8';
    badgeBg = 'rgba(56, 189, 248, 0.15)';
  }

  statState.textContent = badgeText;
  statState.style.color = badgeColor;
  statState.style.background = badgeBg;

  playIcon.textContent = state.isPlaying ? '⏸' : '▶';
  playLabel.textContent = state.isPlaying ? 'Pause' : 'Play';
  syncSpeedButtons(state.speed);
});

// Button Event Listeners
btnPlayPause.addEventListener('click', () => controller.togglePlay());
btnNext.addEventListener('click', () => controller.next());
btnPrev.addEventListener('click', () => controller.previous());
btnReset.addEventListener('click', () => controller.reset());
btnCycleAlgo.addEventListener('click', () => loadAlgorithm(currentAlgoIndex + 1));
btnNewArray.addEventListener('click', () => {
  loadAlgorithm(currentAlgoIndex, generateRandomArray(6, 2, 9));
});

speedButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    controller.setSpeed(parseFloat(btn.dataset.speed));
  });
});

// Keyboard Hotkeys (matching CLI)
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  const key = e.key.toLowerCase();

  if (e.code === 'Space') {
    e.preventDefault();
    controller.togglePlay();
  } else if (e.code === 'ArrowRight' || key === 'n') {
    e.preventDefault();
    controller.next();
  } else if (e.code === 'ArrowLeft' || key === 'p') {
    e.preventDefault();
    controller.previous();
  } else if (key === 'r') {
    e.preventDefault();
    controller.reset();
  } else if (e.key === '+' || e.key === '=' || e.code === 'ArrowUp') {
    e.preventDefault();
    controller.increaseSpeed();
  } else if (e.key === '-' || e.key === '_' || e.code === 'ArrowDown') {
    e.preventDefault();
    controller.decreaseSpeed();
  } else if (key >= '1' && key <= '5') {
    e.preventDefault();
    loadAlgorithm(Number(key) - 1);
  } else if (key === 'm') {
    e.preventDefault();
    loadAlgorithm(currentAlgoIndex + 1);
  } else if (key === 'g') {
    e.preventDefault();
    loadAlgorithm(currentAlgoIndex, generateRandomArray(6, 2, 9));
  }
});

// Initial setup
buildAlgoTabs();
updateAlgoMetaUI();
loadAlgorithm(0);
