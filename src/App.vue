<template>
  <div class="app-wrapper">
    <div v-if="screen === 'menu'" class="menu-screen" :style="{ background: currentScene.background }">
      <div class="menu-overlay"></div>
      <div class="menu-content">
        <h1 class="game-title">🗡️ 飞刀大师 <span class="title-sub">Knife Master</span></h1>
        <p class="game-subtitle">专业飞刀竞技游戏 v2.0</p>
        
        <div class="player-stats-bar">
          <div class="stat-chip">🏆 历史最高: {{ highScore }}</div>
          <div class="stat-chip">💰 累计积分: {{ totalCredits }}</div>
          <div class="stat-chip">🎯 投掷总数: {{ totalThrows }}</div>
        </div>

        <div class="mode-grid">
          <div
            v-for="mode in GAME_MODES"
            :key="mode.id"
            class="mode-card"
            @click="startGameMode(mode.id)"
          >
            <div class="mode-icon">{{ mode.icon }}</div>
            <div class="mode-info">
              <h3>{{ mode.name }}</h3>
              <p>{{ mode.description }}</p>
            </div>
            <div class="mode-arrow">→</div>
          </div>
        </div>

        <div class="quick-config">
          <div class="config-section">
            <h4>🗡️ 选择飞刀</h4>
            <div class="item-scroll">
              <div
                v-for="knife in availableKnives"
                :key="knife.id"
                class="item-card small"
                :class="{ active: selectedKnife.id === knife.id, locked: !knife.unlocked }"
                @click="knife.unlocked && (selectedKnife = knife)"
              >
                <div class="mini-knife-preview" :style="getMiniKnifeStyle(knife)"></div>
                <span>{{ knife.name }}</span>
                <span v-if="!knife.unlocked" class="lock-tag">🔒{{ knife.unlockScore }}</span>
              </div>
            </div>
          </div>
          <div class="config-section">
            <h4>🎨 选择场景</h4>
            <div class="item-scroll">
              <div
                v-for="scene in SCENES"
                :key="scene.id"
                class="scene-card small"
                :class="{ active: currentScene.id === scene.id, locked: !scene.unlocked && totalCredits < scene.unlockScore }"
                :style="{ background: scene.background }"
                @click="selectScene(scene)"
              >
                <span>{{ scene.name }}</span>
                <span v-if="!scene.unlocked && totalCredits < (scene.unlockScore || 0)" class="lock-tag-sm">🔒</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="screen === 'config'" class="config-screen" :style="{ background: currentScene.background }">
      <div class="menu-overlay"></div>
      <div class="config-panel">
        <button class="back-btn" @click="screen = 'menu'">← 返回菜单</button>
        <h2>{{ GAME_MODES.find(m => m.id === pendingMode)?.icon }} {{ GAME_MODES.find(m => m.id === pendingMode)?.name }} - 配置</h2>
        
        <div class="config-columns">
          <div class="config-col">
            <h3>🗡️ 飞刀选择</h3>
            <div class="knife-grid">
              <div
                v-for="knife in KNIVES"
                :key="knife.id"
                class="knife-detail-card"
                :class="{ active: selectedKnife.id === knife.id, locked: !knife.unlocked }"
                @click="knife.unlocked && (selectedKnife = knife)"
              >
                <div class="knife-visual" :style="getKnifeVisualStyle(knife)">
                  <div class="kv-blade" :style="{ background: getBladeGrad(knife), height: knife.bladeLength * 0.8 + 'px', width: knife.width * 0.8 + 'px' }"></div>
                  <div class="kv-handle" :style="{ background: getHandleGrad(knife), height: knife.handleLength * 0.8 + 'px', width: knife.width * 0.7 + 'px' }"></div>
                </div>
                <div class="knife-meta">
                  <h4>{{ knife.name }} <span v-if="!knife.unlocked" class="lock">🔒{{ knife.unlockScore }}</span></h4>
                  <p class="desc">{{ knife.description }}</p>
                  <div class="stats-bars">
                    <div class="stat-row"><span>重量</span><div class="bar"><div class="bar-fill" :style="{ width: knife.weight * 50 + '%' }"></div></div></div>
                    <div class="stat-row"><span>长度</span><div class="bar"><div class="bar-fill" :style="{ width: knife.length / 1.4 + '%' }"></div></div></div>
                    <div class="stat-row"><span>稳度</span><div class="bar"><div class="bar-fill good" :style="{ width: (1/knife.rotationResistance) * 80 + '%' }"></div></div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="config-col">
            <h3>🎯 投掷技术</h3>
            <div class="technique-list">
              <div
                v-for="tech in THROWING_TECHNIQUES"
                :key="tech.id"
                class="tech-card"
                :class="{ active: selectedTechnique.id === tech.id }"
                @click="selectedTechnique = tech"
              >
                <div class="tech-icon">{{ tech.icon }}</div>
                <div class="tech-info">
                  <h4>{{ tech.name }}</h4>
                  <p>{{ tech.description }}</p>
                  <div class="tech-stats">
                    <span v-for="s in 5" :key="s" class="diff-dot" :class="{ filled: s <= tech.difficulty }"></span>
                    <span class="diff-label">难度</span>
                    <span class="multiplier">旋转×{{ tech.rotationMultiplier }} | 力度×{{ tech.powerMultiplier }}</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 v-if="pendingMode === 'ai'">🤖 AI对手</h3>
            <div v-if="pendingMode === 'ai'" class="technique-list">
              <div
                v-for="ai in AI_DIFFICULTY"
                :key="ai.id"
                class="tech-card"
                :class="{ active: selectedAI.id === ai.id }"
                @click="selectedAI = ai"
              >
                <div class="tech-icon">{{ ai.avatar }}</div>
                <div class="tech-info">
                  <h4>{{ ai.name }}</h4>
                  <p>{{ ai.description }}</p>
                  <div class="tech-stats">
                    <span>准度 {{ Math.round(ai.accuracy * 100) }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 v-if="pendingMode === 'training'">💪 训练模块</h3>
            <div v-if="pendingMode === 'training'" class="technique-list">
              <div
                v-for="mod in TRAINING_MODULES"
                :key="mod.id"
                class="tech-card"
                :class="{ active: selectedTraining.id === mod.id }"
                @click="selectedTraining = mod"
              >
                <div class="tech-icon">{{ mod.icon }}</div>
                <div class="tech-info">
                  <h4>{{ mod.name }}</h4>
                  <p>{{ mod.description }}</p>
                </div>
              </div>
            </div>

            <h3 v-if="pendingMode === 'versus' || pendingMode === 'tournament'">📋 规则设置</h3>
            <div v-if="pendingMode === 'versus' || pendingMode === 'tournament'" class="rounds-selector">
              <div
                v-for="r in [3, 5, 7, 10]"
                :key="r"
                class="round-btn"
                :class="{ active: totalRounds === r }"
                @click="totalRounds = r"
              >{{ r }} 回合</div>
            </div>
          </div>
        </div>

        <div class="config-actions">
          <button class="start-btn big" @click="confirmStartGame">开始游戏 ▶</button>
        </div>
      </div>
    </div>

    <div v-else-if="screen === 'game'" class="game-container" ref="gameContainer" :style="gameContainerStyle" @touchmove.prevent>
      <div class="scene-particles" v-html="particleHTML"></div>
      
      <div class="score-panel">
        <button class="mini-btn" @click="exitToMenu">✕ 退出</button>
        <div class="mode-indicator">{{ GAME_MODES.find(m=>m.id===gameMode)?.icon }} {{ GAME_MODES.find(m=>m.id===gameMode)?.name }}</div>
        
        <div class="players-scores" v-if="gameMode === 'ai' || gameMode === 'versus' || gameMode === 'tournament'">
          <div class="player-chip" :class="{ active: currentTurn === 0 }">
            <span class="p-avatar">👤</span>
            <span class="p-name">{{ gameMode === 'versus' ? '玩家1' : '你' }}</span>
            <span class="p-score">{{ playerScores[0] }}</span>
          </div>
          <div class="vs-badge">VS</div>
          <div class="player-chip" :class="{ active: currentTurn === 1 }">
            <span class="p-avatar">{{ gameMode === 'ai' ? selectedAI.avatar : (gameMode === 'versus' ? '👤' : '🌐') }}</span>
            <span class="p-name">{{ gameMode === 'ai' ? 'AI' : (gameMode === 'versus' ? '玩家2' : '对手') }}</span>
            <span class="p-score">{{ playerScores[1] }}</span>
          </div>
        </div>

        <div class="round-info" v-if="gameMode !== 'classic' && gameMode !== 'training'">
          回合 {{ currentRound }} / {{ totalRounds }}
        </div>

        <div class="score-item" v-if="gameMode === 'classic' || gameMode === 'training'">
          <span class="label">总分</span>
          <span class="value">{{ totalScore }}</span>
        </div>
        <div class="score-item" v-if="gameMode === 'classic'">
          <span class="label">投掷</span>
          <span class="value">{{ throwCount }}</span>
        </div>
        <div class="score-item">
          <span class="label">上次</span>
          <span class="value last-score" :class="{ highlight: showLastScore }">{{ lastScore }}</span>
        </div>

        <div class="config-tags">
          <span class="tag">{{ selectedKnife.name }}</span>
          <span class="tag tech">{{ selectedTechnique.icon }} {{ selectedTechnique.name }}</span>
        </div>
      </div>

      <div v-if="gameMode === 'training'" class="training-hud">
        <div class="training-info">
          <span class="module">{{ selectedTraining.icon }} {{ selectedTraining.name }}</span>
          <span class="goal">目标: {{ trainingTargetScore }} | 当前: {{ trainingCurrentScore }}</span>
          <span class="progress">进度: {{ trainingCurrentRound }} / {{ trainingTotalRounds }}</span>
        </div>
        <div v-if="trainingHint" class="training-hint">{{ trainingHint }}</div>
      </div>

      <div class="target-area" :style="targetAreaStyle">
        <div class="target" :style="targetStyle" ref="targetEl">
          <div class="ring ring-0"><span>1</span></div>
          <div class="ring ring-1"><span>3</span></div>
          <div class="ring ring-2"><span>5</span></div>
          <div class="ring ring-3"><span>7</span></div>
          <div class="ring ring-4"><span>9</span></div>
          <div class="ring ring-5"><span>10</span></div>
          <div class="bullseye"></div>
          <div
            v-for="(knife, index) in stuckKnives"
            :key="index"
            class="stuck-knife"
            :style="getStuckKnifeStyle(knife)"
          >
            <div class="mini-blade" :style="getStuckBladeStyle(knife.knifeData)"></div>
            <div class="mini-handle" :style="getStuckHandleStyle(knife.knifeData)"></div>
          </div>
        </div>
        <div v-if="gameMode === 'training' && selectedTraining.id === 'distance'" class="distance-label">
          {{ distanceLabel }} 距离
        </div>
      </div>

      <div class="knife-area" ref="knifeArea" :class="{ 'ai-thinking': isAIThinking }">
        <div v-if="isAIThinking" class="ai-thinking-overlay">
          <div class="thinking-dots"><span></span><span></span><span></span></div>
          <span>{{ gameMode === 'ai' ? 'AI' : '对手' }}正在瞄准...</span>
        </div>

        <div
          v-if="!isFlying && !(isAITurn && isAIThinking)"
          class="knife-wrapper"
          :style="knifeWrapperStyle"
          @mousedown="startDrag"
          @touchstart="startDrag"
          ref="knifeWrapper"
        >
          <div class="knife" :style="currentKnifeStyle" ref="knifeEl">
            <div class="knife-blade" :style="bladeStyle"></div>
            <div class="knife-handle" :style="handleStyle"></div>
            <div class="knife-guard" :style="guardStyle"></div>
          </div>
        </div>

        <div
          v-if="isFlying"
          class="knife-wrapper flying"
          :style="flyingKnifeStyle"
        >
          <div class="knife">
            <div class="knife-blade" :style="bladeStyle"></div>
            <div class="knife-handle" :style="handleStyle"></div>
            <div class="knife-guard" :style="guardStyle"></div>
          </div>
        </div>

        <div v-if="isDragging && !isFlying" class="aim-line" :style="aimLineStyle"></div>
        <div v-if="isDragging && !isFlying" class="trajectory-preview" :style="trajectoryStyle"></div>

        <div v-if="isDragging && !isFlying" class="power-meter">
          <div class="power-bar" :style="{ width: powerPercent + '%' }"></div>
          <span class="power-text">力度 {{ Math.round(powerPercent) }}%</span>
        </div>

        <div v-if="isDragging && !isFlying" class="throw-data">
          <div class="data-row"><span>角度</span><b>{{ Math.round(currentAngle) }}°</b></div>
          <div class="data-row"><span>预估旋转</span><b>{{ estimatedRotations }} 圈</b></div>
          <div class="data-row"><span>出手速度</span><b>{{ estimatedSpeed }} m/s</b></div>
          <div class="data-row"><span>刀尖概率</span><b>{{ tipHitProbability }}%</b></div>
        </div>
      </div>

      <div v-if="!isDragging && !isFlying && !(isAITurn && isAIThinking)" class="hint">
        {{ gameHint }}
      </div>

      <div v-if="showResult" class="result-overlay">
        <div class="result-card">
          <h2>{{ resultTitle }}</h2>
          <div class="result-content" v-html="resultContent"></div>
          <div class="result-actions">
            <button class="start-btn" @click="restartSameMode">再来一局</button>
            <button class="start-btn secondary" @click="exitToMenu">返回菜单</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>import { ref, reactive, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { KNIVES, SCENES, THROWING_TECHNIQUES, AI_DIFFICULTY, TRAINING_MODULES, GAME_MODES } from './data/gameConfig.js';
const screen = ref('menu');
const pendingMode = ref('classic');
const gameMode = ref('classic');
const highScore = ref(parseInt(localStorage.getItem('km_high') || '0'));
const totalCredits = ref(parseInt(localStorage.getItem('km_credits') || '0'));
const totalThrows = ref(parseInt(localStorage.getItem('km_throws') || '0'));
const unlockedKnivesIds = ref(JSON.parse(localStorage.getItem('km_knives') || '["classic"]'));
const selectedKnife = ref(KNIVES[0]);
const currentScene = ref(SCENES[0]);
const selectedTechnique = ref(THROWING_TECHNIQUES[2]);
const selectedAI = ref(AI_DIFFICULTY[1]);
const selectedTraining = ref(TRAINING_MODULES[0]);
const totalRounds = ref(5);
const currentRound = ref(1);
const currentTurn = ref(0);
const playerScores = reactive([0, 0]);
const isAITurn = ref(false);
const isAIThinking = ref(false);
const gameContainer = ref(null);
const knifeArea = ref(null);
const knifeWrapper = ref(null);
const knifeEl = ref(null);
const targetEl = ref(null);
const totalScore = ref(0);
const throwCount = ref(0);
const lastScore = ref(0);
const showLastScore = ref(false);
const isDragging = ref(false);
const isFlying = ref(false);
const stuckKnives = ref([]);
const dragStart = reactive({ x: 0, y: 0 });
const dragCurrent = reactive({ x: 0, y: 0 });
const flyingState = reactive({ x: 0, y: 0, vx: 0, vy: 0, rotation: 0, rotationSpeed: 0, totalRotation: 0 });
const containerSize = reactive({ width: 0, height: 0 });
const TARGET_CENTER = reactive({ x: 0, y: 0 });
const BASE_TARGET_RADIUS = 180;
const BASE_GRAVITY = 0.4;
const BASE_MAX_POWER = 25;
const TARGET_RADIUS = ref(BASE_TARGET_RADIUS);
const targetDistanceMult = ref(1.0);
const distanceLabel = ref('中');
const trainingCurrentScore = ref(0);
const trainingCurrentRound = ref(0);
const trainingTargetScore = ref(0);
const trainingTotalRounds = ref(5);
const trainingHint = ref('');
const trainingMinRing = ref(0);
const showResult = ref(false);
const resultTitle = ref('');
const resultContent = ref('');
let animationId = null;
let aiTimer = null;
const availableKnives = computed(() => KNIVES.map(k => ({ ...k, unlocked: unlockedKnivesIds.value.includes(k.id) || totalCredits.value >= k.unlockScore })));
const gameContainerStyle = computed(() => ({
 background: currentScene.value.background
}));
const particleHTML = computed(() => {
 const type = currentScene.value.particles;
 let html = '';
 const count = 15;
 for (let i = 0; i < count; i++) {
 const left = Math.random() * 100;
 const delay = Math.random() * 10;
 const dur = 8 + Math.random() * 12;
 if (type === 'snow') {
 html += `<div class="particle snow" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s"></div>`;
 }
 else if (type === 'sakura') {
 html += `<div class="particle sakura" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s"></div>`;
 }
 else if (type === 'sand') {
 html += `<div class="particle sand" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s"></div>`;
 }
 else if (type === 'neon') {
 html += `<div class="particle neon" style="left:${left}%;top:${Math.random() * 100}%;animation-delay:${delay}s;animation-duration:${3 + Math.random() * 4}s"></div>`;
 }
 else {
 html += `<div class="particle dust" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s"></div>`;
 }
 }
 return html;
});
const targetStyle = computed(() => ({
 width: TARGET_RADIUS.value * 2 + 'px',
 height: TARGET_RADIUS.value * 2 + 'px',
 background: currentScene.value.targetBg,
 '--ambient': currentScene.value.ambient
}));
const targetAreaStyle = computed(() => ({
 top: `${15 + (targetDistanceMult.value - 1) * 8}%`
}));
const currentKnifeLength = computed(() => selectedKnife.value.length);
const currentBladeLength = computed(() => selectedKnife.value.bladeLength);
const currentHandleLength = computed(() => selectedKnife.value.handleLength);
const currentWidth = computed(() => selectedKnife.value.width);
const currentKnifeStyle = computed(() => {
 if (isDragging.value) {
 return {
 transform: `rotate(${currentAngle.value}deg)`,
 width: currentWidth.value + 'px',
 height: currentKnifeLength.value + 'px'
 };
 }
 return {
 width: currentWidth.value + 'px',
 height: currentKnifeLength.value + 'px'
 };
});
const bladeStyle = computed(() => {
 const c = selectedKnife.value.color.blade;
 return {
 width: (currentWidth.value * 0.8) + 'px',
 height: currentBladeLength.value + 'px',
 background: `linear-gradient(180deg, ${lighten(c, 30)} 0%, ${c} 30%, ${darken(c, 15)} 60%, ${c} 100%)`
 };
});
const handleStyle = computed(() => {
 const c = selectedKnife.value.color.handle;
 return {
 width: (currentWidth.value * 0.7) + 'px',
 height: currentHandleLength.value + 'px',
 background: `linear-gradient(180deg, ${c}, ${darken(c, 25)}, ${c})`,
 bottom: 0
 };
});
const guardStyle = computed(() => ({
 width: (currentWidth.value * 1.1) + 'px',
 top: (currentBladeLength.value - 2) + 'px'
}));
const powerPercent = computed(() => {
 if (!isDragging.value)
 return 0;
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 return Math.min((distance / 200) * 100, 100);
});
const currentAngle = computed(() => {
 if (!isDragging.value)
 return 0;
 const dx = dragCurrent.x - dragStart.x;
 const dy = dragCurrent.y - dragStart.y;
 let angle = Math.atan2(dy, dx) * (180 / Math.PI);
 angle = angle - 90;
 if (angle < -180)
 angle += 360;
 if (angle > 180)
 angle -= 360;
 return angle;
});
const estimatedRotations = computed(() => {
 const p = (powerPercent.value / 100);
 const base = p * selectedTechnique.value.rotationMultiplier * 2.5;
 return Math.round(base * 10) / 10;
});
const estimatedSpeed = computed(() => {
 const s = (powerPercent.value / 100) * BASE_MAX_POWER * selectedTechnique.value.powerMultiplier / selectedKnife.value.weight * 1.5;
 return Math.round(s * 10) / 10;
});
const tipHitProbability = computed(() => {
 const rot = estimatedRotations.value;
 const techBonus = selectedTechnique.value.accuracyBonus;
 let p;
 if (selectedTechnique.value.id === 'noSpin') {
 p = 85 + techBonus * 10;
 }
 else {
 const fractional = rot - Math.floor(rot);
 const ideal = 0;
 const diff = Math.min(fractional, 1 - fractional);
 p = Math.max(30, 95 - diff * 120) * techBonus;
 }
 const weightFactor = 1 + (1 - selectedKnife.value.weight) * 0.1;
 return Math.min(99, Math.round(p * weightFactor));
});
const knifeWrapperStyle = computed(() => ({
 left: '50%',
 bottom: '100px',
 transform: 'translateX(-50%)'
}));
const flyingKnifeStyle = computed(() => ({
 left: flyingState.x + 'px',
 top: flyingState.y + 'px',
 transform: `rotate(${flyingState.rotation}deg)`,
 position: 'absolute',
 width: currentWidth.value + 'px',
 height: currentKnifeLength.value + 'px'
}));
const aimLineStyle = computed(() => {
 if (!isDragging.value)
 return {};
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 const length = Math.min(distance * 1.5, 350);
 const angle = Math.atan2(dy, dx) * (180 / Math.PI);
 const startX = knifeArea.value ? knifeArea.value.offsetWidth / 2 : 0;
 const startY = knifeArea.value ? knifeArea.value.offsetHeight - 100 - (currentKnifeLength.value / 2) : 0;
 return {
 left: startX + 'px',
 top: startY + 'px',
 width: length + 'px',
 transform: `rotate(${angle}deg)`,
 transformOrigin: '0 50%'
 };
});
const trajectoryStyle = computed(() => {
 if (!isDragging.value)
 return {};
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const dist = Math.sqrt(dx * dx + dy * dy);
 const power = Math.min((dist / 200) * BASE_MAX_POWER, BASE_MAX_POWER) * selectedTechnique.value.powerMultiplier / selectedKnife.value.weight;
 const angle = Math.atan2(dy, dx);
 const startX = knifeArea.value ? knifeArea.value.offsetWidth / 2 : 0;
 const startY = knifeArea.value ? knifeArea.value.offsetHeight - 140 : 0;
 let dots = [];
 let px = startX, py = startY;
 let vx = Math.cos(angle) * power;
 let vy = Math.sin(angle) * power;
 const g = BASE_GRAVITY;
 for (let t = 0; t < 40; t++) {
 px += vx;
 py += vy;
 vy += g;
 if (t % 2 === 0) {
 dots.push(`<span style="left:${px}px;top:${py}px;opacity:${1 - t / 40}"></span>`);
 }
 }
 return { '--dots': dots.join('') };
});
const gameHint = computed(() => {
 if (gameMode.value === 'ai' || gameMode.value === 'versus' || gameMode.value === 'tournament') {
 return currentTurn.value === 0 ? '🎯 你的回合：拖动飞刀投掷' : '';
 }
 return '拖动飞刀调整力度和角度，松开发射！';
});
function getBladeGrad(knife) {
 const c = knife.color.blade;
 return `linear-gradient(180deg, ${lighten(c, 30)}, ${c}, ${darken(c, 20)})`;
}
function getHandleGrad(knife) {
 const c = knife.color.handle;
 return `linear-gradient(180deg, ${c}, ${darken(c, 25)})`;
}
function getKnifeVisualStyle(knife) {
 return { height: knife.length * 0.8 + 'px' };
}
function getMiniKnifeStyle(knife) {
 return {
 width: '3px',
 height: '30px',
 background: knife.color.blade,
 borderRadius: '2px',
 position: 'relative'
 };
}
function getStuckKnifeStyle(knife) {
 const angle = knife.angle || 0;
 const k = knife.knifeData || selectedKnife.value;
 return {
 left: '50%',
 top: '50%',
 transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(${-knife.distance}px)`,
 width: k.width * 0.5 + 'px',
 height: k.length * 0.55 + 'px'
 };
}
function getStuckBladeStyle(k) {
 return {
 width: (k.width * 0.4) + 'px',
 height: (k.bladeLength * 0.5) + 'px',
 background: `linear-gradient(180deg, ${lighten(k.color.blade, 25)}, ${k.color.blade})`
 };
}
function getStuckHandleStyle(k) {
 return {
 width: (k.width * 0.35) + 'px',
 height: (k.handleLength * 0.5) + 'px',
 background: k.color.handle
 };
}
function lighten(hex, percent) {
 const n = parseInt(hex.replace('#', ''), 16);
 const r = Math.min(255, (n >> 16) + percent);
 const g = Math.min(255, ((n >> 8) & 0xff) + percent);
 const b = Math.min(255, (n & 0xff) + percent);
 return `rgb(${r},${g},${b})`;
}
function darken(hex, percent) {
 const n = parseInt(hex.replace('#', ''), 16);
 const r = Math.max(0, (n >> 16) - percent);
 const g = Math.max(0, ((n >> 8) & 0xff) - percent);
 const b = Math.max(0, (n & 0xff) - percent);
 return `rgb(${r},${g},${b})`;
}
function selectScene(s) {
 if (s.unlocked || totalCredits.value >= (s.unlockScore || 0)) {
 currentScene.value = s;
 if (!s.unlocked) {
 const idx = SCENES.findIndex(x => x.id === s.id);
 if (idx >= 0)
 SCENES[idx].unlocked = true;
 }
 }
}
function startGameMode(mode) {
 pendingMode.value = mode;
 if (mode === 'classic') {
 gameMode.value = mode;
 initGameSession();
 screen.value = 'game';
 }
 else {
 screen.value = 'config';
 }
}
function confirmStartGame() {
 gameMode.value = pendingMode.value;
 if (gameMode.value === 'training')
 setupTraining();
 initGameSession();
 screen.value = 'game';
}
function setupTraining() {
 const levels = selectedTraining.value.levels;
 const levelIdx = Math.min(levels.length - 1, Math.floor(totalCredits.value / 150));
 const lvl = levels[levelIdx];
 trainingTargetScore.value = lvl.targetScore;
 trainingTotalRounds.value = lvl.rounds;
 trainingCurrentScore.value = 0;
 trainingCurrentRound.value = 0;
 if (selectedTraining.value.id === 'distance') {
 if (lvl.distance === '近') {
 targetDistanceMult.value = 0.85;
 TARGET_RADIUS.value = BASE_TARGET_RADIUS * 1.1;
 distanceLabel.value = '近';
 }
 else if (lvl.distance === '中') {
 targetDistanceMult.value = 1.0;
 TARGET_RADIUS.value = BASE_TARGET_RADIUS;
 distanceLabel.value = '中';
 }
 else if (lvl.distance === '远') {
 targetDistanceMult.value = 1.15;
 TARGET_RADIUS.value = BASE_TARGET_RADIUS * 0.9;
 distanceLabel.value = '远';
 }
 else {
 const d = ['近', '中', '远'];
 const rand = d[Math.floor(Math.random() * 3)];
 distanceLabel.value = rand;
 targetDistanceMult.value = rand === '近' ? 0.85 : (rand === '远' ? 1.15 : 1.0);
 TARGET_RADIUS.value = rand === '近' ? BASE_TARGET_RADIUS * 1.1 : (rand === '远' ? BASE_TARGET_RADIUS * 0.9 : BASE_TARGET_RADIUS);
 }
 trainingHint.value = `当前关卡距离: ${lvl.distance === '随机' ? '每轮随机' : lvl.distance}`;
 }
 else if (selectedTraining.value.id === 'rotation') {
 trainingHint.value = `专注掌握: ${lvl.technique === 'mixed' ? '混合切换技法' : THROWING_TECHNIQUES.find(t => t.id === lvl.technique)?.name}`;
 }
 else if (selectedTraining.value.id === 'accuracy') {
 trainingMinRing.value = lvl.minRing;
 trainingHint.value = `只有命中 >= ${lvl.minRing === 6 ? '靶心(10分)' : (lvl.minRing === 5 ? '9分以上' : '高分环')} 才算有效！`;
 }
}
function initGameSession() {
 totalScore.value = 0;
 throwCount.value = 0;
 lastScore.value = 0;
 stuckKnives.value = [];
 currentRound.value = 1;
 currentTurn.value = 0;
 playerScores[0] = 0;
 playerScores[1] = 0;
 isAITurn.value = false;
 isAIThinking.value = false;
 showResult.value = false;
 if (gameMode.value !== 'training') {
 targetDistanceMult.value = 1.0;
 TARGET_RADIUS.value = BASE_TARGET_RADIUS;
 }
 nextTick(updateTargetCenter);
}
function updateTargetCenter() {
 if (!gameContainer.value)
 return;
 const rect = gameContainer.value.getBoundingClientRect();
 containerSize.width = rect.width;
 containerSize.height = rect.height;
 TARGET_CENTER.x = rect.width / 2;
 TARGET_CENTER.y = rect.height * (0.25 + (targetDistanceMult.value - 1) * 0.12);
}
function startDrag(e) {
 if (isFlying.value)
 return;
 if (isAITurn.value && isAIThinking.value)
 return;
 isDragging.value = true;
 const point = getEventPoint(e);
 dragStart.x = point.x;
 dragStart.y = point.y;
 dragCurrent.x = point.x;
 dragCurrent.y = point.y;
 window.addEventListener('mousemove', onDrag);
 window.addEventListener('mouseup', endDrag);
 window.addEventListener('touchmove', onDrag, { passive: false });
 window.addEventListener('touchend', endDrag);
}
function onDrag(e) {
 if (!isDragging.value)
 return;
 if (e.preventDefault)
 e.preventDefault();
 const point = getEventPoint(e);
 dragCurrent.x = point.x;
 dragCurrent.y = point.y;
}
function endDrag() {
 if (!isDragging.value)
 return;
 isDragging.value = false;
 window.removeEventListener('mousemove', onDrag);
 window.removeEventListener('mouseup', endDrag);
 window.removeEventListener('touchmove', onDrag);
 window.removeEventListener('touchend', endDrag);
 if (powerPercent.value > 5) {
 throwKnife();
 }
}
function getEventPoint(e) {
 if (e.touches && e.touches.length > 0)
 return { x: e.touches[0].clientX, y: e.touches[0].clientY };
 if (e.changedTouches && e.changedTouches.length > 0)
 return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
 return { x: e.clientX, y: e.clientY };
}
function throwKnife() {
 isFlying.value = true;
 throwCount.value++;
 totalThrows.value++;
 localStorage.setItem('km_throws', totalThrows.value);
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 const basePower = Math.min((distance / 200) * BASE_MAX_POWER, BASE_MAX_POWER);
 const power = basePower * selectedTechnique.value.powerMultiplier / selectedKnife.value.weight * targetDistanceMult.value;
 const angle = Math.atan2(dy, dx);
 if (knifeArea.value) {
 flyingState.x = knifeArea.value.offsetWidth / 2 - (currentWidth.value / 2);
 flyingState.y = knifeArea.value.offsetHeight - 100 - currentKnifeLength.value;
 }
 flyingState.vx = Math.cos(angle) * power;
 flyingState.vy = Math.sin(angle) * power;
 flyingState.rotation = currentAngle.value;
 const baseRotSpeed = power * 8;
 const rotFactor = selectedTechnique.value.rotationMultiplier / selectedKnife.value.rotationResistance;
 flyingState.rotationSpeed = baseRotSpeed * rotFactor;
 flyingState.totalRotation = 0;
 animateKnife();
}
function animateKnife() {
 const dragFactor = 0.998 * selectedKnife.value.dragCoefficient;
 flyingState.vx *= dragFactor;
 flyingState.vy *= dragFactor;
 flyingState.x += flyingState.vx;
 flyingState.y += flyingState.vy;
 flyingState.vy += BASE_GRAVITY;
 flyingState.rotation += flyingState.rotationSpeed;
 flyingState.totalRotation += flyingState.rotationSpeed;
 flyingState.rotationSpeed *= (0.999 * selectedKnife.value.rotationResistance);
 const rotationRad = flyingState.rotation * (Math.PI / 180);
 const centerOffsetX = currentWidth.value / 2;
 const centerOffsetY = currentKnifeLength.value / 2;
 const tipRelX = (currentKnifeLength.value / 2) * Math.sin(rotationRad);
 const tipRelY = -(currentKnifeLength.value / 2) * Math.cos(rotationRad);
 const knifeTipX = flyingState.x + centerOffsetX + tipRelX;
 const knifeTipY = flyingState.y + centerOffsetY + tipRelY;
 const distToCenter = Math.sqrt(Math.pow(knifeTipX - TARGET_CENTER.x, 2) +
 Math.pow(knifeTipY - TARGET_CENTER.y, 2));
 if (distToCenter <= TARGET_RADIUS.value) {
 const totalRotDeg = Math.abs(flyingState.totalRotation);
 const rotMod = (totalRotDeg % 360) / 360;
 let validTipHit = true;
 if (selectedTechnique.value.id === 'noSpin') {
 validTipHit = rotMod < 0.2 || rotMod > 0.8;
 }
 else {
 const tipFacing = (rotMod < 0.15 || rotMod > 0.85);
 validTipHit = Math.random() < (tipHitProbability.value / 100) || tipFacing;
 }
 if (validTipHit) {
 let score = calculateScore(distToCenter);
 if (gameMode.value === 'training' && selectedTraining.value.id === 'accuracy') {
 const minScore = trainingMinRing.value === 6 ? 10 : 9;
 if (score < minScore) {
 score = 0;
 trainingHint.value = `未命中有效区域！需要 ${minScore}分以上`;
 setTimeout(() => trainingHint.value = '', 1500);
 }
 }
 stickKnife(knifeTipX, knifeTipY, flyingState.rotation, score);
 return;
 }
 else {
 bounceOffKnife();
 return;
 }
 }
 if (flyingState.y > containerSize.height + 200 ||
 flyingState.x < -200 ||
 flyingState.x > containerSize.width + 200) {
 isFlying.value = false;
 onThrowComplete(0);
 return;
 }
 animationId = requestAnimationFrame(animateKnife);
}
function bounceOffKnife() {
 flyingState.vy = -Math.abs(flyingState.vy) * 0.5;
 flyingState.vx *= 0.7;
 flyingState.rotationSpeed *= -0.5;
 let bounces = 0;
 const bounceAnim = () => {
 flyingState.x += flyingState.vx;
 flyingState.y += flyingState.vy;
 flyingState.vy += BASE_GRAVITY * 1.5;
 flyingState.rotation += flyingState.rotationSpeed;
 bounces++;
 if (flyingState.y > containerSize.height + 100 || bounces > 80) {
 isFlying.value = false;
 onThrowComplete(0);
 return;
 }
 animationId = requestAnimationFrame(bounceAnim);
 };
 animationId = requestAnimationFrame(bounceAnim);
}
function calculateScore(distance) {
 const ratio = distance / TARGET_RADIUS.value;
 if (ratio <= 1 / 6)
 return 10;
 if (ratio <= 2 / 6)
 return 9;
 if (ratio <= 3 / 6)
 return 7;
 if (ratio <= 4 / 6)
 return 5;
 if (ratio <= 5 / 6)
 return 3;
 return 1;
}
function stickKnife(x, y, rotation, score) {
 const dx = x - TARGET_CENTER.x;
 const dy = y - TARGET_CENTER.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
 stuckKnives.value.push({
 distance: distance,
 angle: angle,
 knifeData: { ...selectedKnife.value }
 });
 totalScore.value += score;
 lastScore.value = score;
 showLastScore.value = true;
 setTimeout(() => showLastScore.value = false, 1000);
 isFlying.value = false;
 onThrowComplete(score);
}
function onThrowComplete(score) {
 totalCredits.value += score;
 localStorage.setItem('km_credits', totalCredits.value);
 if (totalScore.value > highScore.value) {
 highScore.value = totalScore.value;
 localStorage.setItem('km_high', highScore.value);
 }
 checkAndUnlockKnives();
 if (gameMode.value === 'classic') {
 return;
 }
 if (gameMode.value === 'training') {
 trainingCurrentRound.value++;
 trainingCurrentScore.value += score;
 if (selectedTraining.value.id === 'distance') {
 const lvl = selectedTraining.value.levels;
 const dOpts = ['近', '中', '远'];
 const rand = dOpts[Math.floor(Math.random() * 3)];
 distanceLabel.value = rand;
 targetDistanceMult.value = rand === '近' ? 0.85 : (rand === '远' ? 1.15 : 1.0);
 TARGET_RADIUS.value = rand === '近' ? BASE_TARGET_RADIUS * 1.1 : (rand === '远' ? BASE_TARGET_RADIUS * 0.9 : BASE_TARGET_RADIUS);
 setTimeout(updateTargetCenter, 100);
 }
 if (trainingCurrentRound.value >= trainingTotalRounds.value) {
 setTimeout(() => finishTraining(), 1000);
 return;
 }
 return;
 }
 if (gameMode.value === 'ai' || gameMode.value === 'versus' || gameMode.value === 'tournament') {
 playerScores[currentTurn.value] += score;
 if (currentTurn.value === 1) {
 currentRound.value++;
 if (currentRound.value > totalRounds.value) {
 setTimeout(() => finishMatch(), 1000);
 return;
 }
 }
 currentTurn.value = (currentTurn.value + 1) % 2;
 if ((gameMode.value === 'ai' && currentTurn.value === 1) ||
 (gameMode.value === 'tournament' && currentTurn.value === 1)) {
 performAITurn();
 }
 }
}
function performAITurn() {
 isAITurn.value = true;
 isAIThinking.value = true;
 const ai = selectedAI.value;
 aiTimer = setTimeout(() => {
 isAIThinking.value = false;
 doAIThrow();
 }, ai.reactionTime + Math.random() * 500);
}
function doAIThrow() {
 const ai = selectedAI.value;
 const baseDist = 200;
 const perfectPower = 0.72 * targetDistanceMult.value;
 const powerVar = (Math.random() - 0.5) * ai.powerVariance * 2;
 const finalPower = Math.min(0.95, Math.max(0.2, perfectPower + powerVar)) * baseDist;
 const perfectAngle = -7;
 const angleVar = (Math.random() - 0.5) * ai.angleVariance * 2;
 const finalAngle = perfectAngle + angleVar;
 const angleRad = (finalAngle + 90) * (Math.PI / 180);
 dragStart.x = containerSize.width / 2;
 dragStart.y = containerSize.height * 0.7;
 dragCurrent.x = dragStart.x - Math.cos(angleRad) * finalPower;
 dragCurrent.y = dragStart.y - Math.sin(angleRad) * finalPower;
 isDragging.value = true;
 setTimeout(() => {
 isDragging.value = false;
 throwKnife();
 isAITurn.value = false;
 }, 150);
}
function finishTraining() {
 const passed = trainingCurrentScore.value >= trainingTargetScore.value;
 showResult.value = true;
 resultTitle.value = passed ? '🎉 训练通过！' : '💪 继续努力';
 const bonus = passed ? 50 : 10;
 totalCredits.value += bonus;
 localStorage.setItem('km_credits', totalCredits.value);
 resultContent.value = `
 <div class="big-score">${trainingCurrentScore.value} / ${trainingTargetScore.value}</div>
 <p>完成回合: ${trainingCurrentRound.value}</p>
 <p>奖励积分: +${bonus}</p>
 ${passed ? '<p class="pass-hint">已解锁更高难度训练！</p>' : '<p class="fail-hint">专注动作要领，再试一次~</p>'}
 `;
}
function finishMatch() {
 showResult.value = true;
 const win = playerScores[0] > playerScores[1];
 const tie = playerScores[0] === playerScores[1];
 resultTitle.value = tie ? '🤝 平局！' : (win ? '🏆 你获胜了！' : '😢 惜败');
 const diff = Math.abs(playerScores[0] - playerScores[1]);
 const bonus = win ? 80 : (tie ? 30 : 10);
 totalCredits.value += bonus;
 localStorage.setItem('km_credits', totalCredits.value);
 resultContent.value = `
 <div class="match-result">
 <div class="side">
 <div class="big">👤</div>
 <div class="name">你</div>
 <div class="score ${win ? 'winner' : ''}">${playerScores[0]}</div>
 </div>
 <div class="diff">${diff} 分差距</div>
 <div class="side">
 <div class="big">${gameMode.value === 'ai' ? selectedAI.value.avatar : '🌐'}</div>
 <div class="name">${gameMode.value === 'ai' ? 'AI' : '对手'}</div>
 <div class="score ${!win && !tie ? 'winner' : ''}">${playerScores[1]}</div>
 </div>
 </div>
 <p class="bonus">获得积分: +${bonus}</p>
 `;
}
function restartSameMode() {
 showResult.value = false;
 initGameSession();
 if (gameMode.value === 'training')
 setupTraining();
}
function exitToMenu() {
 if (animationId) {
 cancelAnimationFrame(animationId);
 animationId = null;
 }
 if (aiTimer) {
 clearTimeout(aiTimer);
 aiTimer = null;
 }
 isFlying.value = false;
 isDragging.value = false;
 showResult.value = false;
 screen.value = 'menu';
}
function checkAndUnlockKnives() {
 KNIVES.forEach(k => {
 if (!unlockedKnivesIds.value.includes(k.id) && totalCredits.value >= k.unlockScore) {
 unlockedKnivesIds.value.push(k.id);
 localStorage.setItem('km_knives', JSON.stringify(unlockedKnivesIds.value));
 }
 });
}
watch(screen, (s) => {
 if (s === 'game') {
 nextTick(updateTargetCenter);
 }
});
onMounted(() => {
 updateTargetCenter();
 window.addEventListener('resize', updateTargetCenter);
});
onUnmounted(() => {
 window.removeEventListener('resize', updateTargetCenter);
 if (animationId)
 cancelAnimationFrame(animationId);
 if (aiTimer)
 clearTimeout(aiTimer);
 window.removeEventListener('mousemove', onDrag);
 window.removeEventListener('mouseup', endDrag);
 window.removeEventListener('touchmove', onDrag);
 window.removeEventListener('touchend', endDrag);
});
</script>

<style scoped>
.app-wrapper { width: 100%; height: 100%; }

.menu-screen, .config-screen, .game-container {
  width: 100%; height: 100%;
  position: relative; overflow: hidden;
}

.menu-overlay {
  position: absolute; inset: 0;
  background: radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%);
  pointer-events: none;
}

.menu-content {
  position: relative; z-index: 10;
  padding: 30px 40px;
  height: 100%;
  display: flex; flex-direction: column;
}

.game-title {
  font-size: 44px; color: #fff;
  text-align: center;
  text-shadow: 0 4px 20px rgba(0,0,0,0.6), 0 0 40px rgba(255, 200, 0, 0.3);
  margin-bottom: 4px;
}

.title-sub { font-size: 20px; opacity: 0.7; font-weight: 400; }

.game-subtitle {
  text-align: center; color: rgba(255,255,255,0.65);
  margin-bottom: 20px;
}

.player-stats-bar {
  display: flex; gap: 12px; justify-content: center;
  margin-bottom: 24px; flex-wrap: wrap;
}

.stat-chip {
  padding: 8px 16px;
  background: rgba(0,0,0,0.45);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 20px;
  color: #fff; font-size: 13px;
  backdrop-filter: blur(8px);
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  max-width: 900px;
  margin: 0 auto 28px;
  width: 100%;
}

.mode-card {
  padding: 18px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 14px;
  display: flex; align-items: center; gap: 12px;
  cursor: pointer;
  transition: all 0.25s;
  backdrop-filter: blur(10px);
}

.mode-card:hover {
  background: rgba(255,255,255,0.15);
  transform: translateY(-3px);
  border-color: rgba(255, 215, 0, 0.5);
  box-shadow: 0 10px 30px rgba(0,0,0,0.3);
}

.mode-icon { font-size: 36px; }

.mode-info h3 { color: #fff; font-size: 16px; margin-bottom: 4px; }
.mode-info p { color: rgba(255,255,255,0.6); font-size: 12px; }
.mode-arrow { margin-left: auto; color: rgba(255,255,255,0.4); font-size: 18px; }

.quick-config {
  margin-top: auto;
  background: rgba(0,0,0,0.35);
  border-radius: 14px;
  padding: 16px;
  border: 1px solid rgba(255,255,255,0.08);
}

.config-section h4 {
  color: rgba(255,255,255,0.85);
  margin-bottom: 10px;
  font-size: 13px;
  display: flex; align-items: center; gap: 6px;
}

.item-scroll {
  display: flex; gap: 8px;
  overflow-x: auto;
  padding-bottom: 6px;
  scrollbar-width: thin;
}

.item-card.small {
  min-width: 100px;
  padding: 10px 8px;
  background: rgba(255,255,255,0.06);
  border: 2px solid transparent;
  border-radius: 10px;
  display: flex; flex-direction: column;
  align-items: center; gap: 6px;
  cursor: pointer;
  transition: all 0.2s;
  color: rgba(255,255,255,0.85);
  font-size: 12px;
  position: relative;
}

.item-card.small.active {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.12);
}

.item-card.small.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

.mini-knife-preview { margin: 4px 0; }

.lock-tag {
  position: absolute;
  top: 2px; right: 4px;
  font-size: 9px;
  background: rgba(255, 50, 50, 0.7);
  padding: 1px 4px;
  border-radius: 6px;
}

.scene-card.small {
  min-width: 90px;
  padding: 12px 10px;
  border: 2px solid transparent;
  border-radius: 10px;
  cursor: pointer;
  color: #fff;
  font-size: 12px;
  text-align: center;
  font-weight: 600;
  text-shadow: 0 1px 3px rgba(0,0,0,0.7);
  position: relative;
  transition: all 0.2s;
}

.scene-card.small.active {
  border-color: #ffd700;
  box-shadow: 0 0 0 2px rgba(255, 215, 0, 0.3);
}

.scene-card.small.locked { opacity: 0.45; cursor: not-allowed; }

.lock-tag-sm { position: absolute; top: 2px; right: 4px; font-size: 10px; }

.config-screen { display: flex; align-items: center; justify-content: center; padding: 20px; }

.config-panel {
  position: relative; z-index: 10;
  background: rgba(10, 10, 25, 0.88);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 18px;
  padding: 22px 26px;
  width: 100%;
  max-width: 1000px;
  max-height: 92vh;
  overflow-y: auto;
  backdrop-filter: blur(20px);
}

.back-btn {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.15);
  color: #fff;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  margin-bottom: 12px;
  transition: background 0.2s;
}

.back-btn:hover { background: rgba(255,255,255,0.16); }

.config-panel h2 {
  color: #fff;
  margin-bottom: 18px;
  font-size: 22px;
}

.config-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 20px;
}

@media (max-width: 780px) {
  .config-columns { grid-template-columns: 1fr; }
}

.config-col h3 {
  color: #ffd700;
  margin-bottom: 12px;
  font-size: 15px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(255,215,0,0.2);
}

.knife-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.knife-detail-card {
  padding: 10px;
  background: rgba(255,255,255,0.05);
  border: 2px solid transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex; gap: 10px;
  align-items: flex-start;
}

.knife-detail-card.active {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
}

.knife-detail-card.locked { opacity: 0.5; cursor: not-allowed; }

.knife-visual {
  width: 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  padding-top: 4px;
}

.kv-blade { clip-path: polygon(50% 0%, 100% 100%, 0% 100%); }
.kv-handle { border-radius: 0 0 3px 3px; }

.knife-meta { flex: 1; min-width: 0; }
.knife-meta h4 { color: #fff; font-size: 13px; margin-bottom: 3px; display: flex; align-items: center; gap: 6px; }
.knife-meta .lock { font-size: 10px; color: #ff6b6b; }
.knife-meta .desc { color: rgba(255,255,255,0.55); font-size: 11px; margin-bottom: 6px; }

.stats-bars { display: flex; flex-direction: column; gap: 3px; }
.stat-row { display: flex; align-items: center; gap: 6px; font-size: 10px; color: rgba(255,255,255,0.6); }
.stat-row .bar { flex: 1; height: 5px; background: rgba(255,255,255,0.1); border-radius: 3px; overflow: hidden; }
.bar-fill { height: 100%; background: linear-gradient(90deg, #3498db, #2ecc71); border-radius: 3px; }
.bar-fill.good { background: linear-gradient(90deg, #f1c40f, #2ecc71); }

.technique-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px; }

.tech-card {
  padding: 10px 12px;
  background: rgba(255,255,255,0.05);
  border: 2px solid transparent;
  border-radius: 10px;
  display: flex; gap: 10px;
  cursor: pointer;
  transition: all 0.2s;
  align-items: center;
}

.tech-card.active {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.12);
}

.tech-icon { font-size: 28px; flex-shrink: 0; }

.tech-info h4 { color: #fff; font-size: 13px; margin-bottom: 2px; }
.tech-info p { color: rgba(255,255,255,0.55); font-size: 11px; margin-bottom: 4px; }

.tech-stats { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.diff-dot {
  width: 8px; height: 8px; border-radius: 50%;
  background: rgba(255,255,255,0.2);
}
.diff-dot.filled { background: #e74c3c; box-shadow: 0 0 4px #e74c3c; }
.diff-label { font-size: 10px; color: rgba(255,255,255,0.5); }
.multiplier { font-size: 10px; color: rgba(255,255,255,0.6); margin-left: auto; }

.rounds-selector {
  display: flex; gap: 8px;
}
.round-btn {
  padding: 10px 16px;
  background: rgba(255,255,255,0.06);
  border: 2px solid transparent;
  border-radius: 10px;
  color: #fff;
  cursor: pointer;
  flex: 1;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s;
}
.round-btn.active { border-color: #2ecc71; background: rgba(46, 204, 113, 0.15); }

.config-actions { display: flex; justify-content: center; }
.start-btn {
  padding: 14px 36px;
  background: linear-gradient(135deg, #f39c12, #e74c3c);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.4);
  transition: all 0.25s;
}
.start-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 28px rgba(231, 76, 60, 0.5); }
.start-btn.secondary { background: linear-gradient(135deg, #34495e, #2c3e50); box-shadow: 0 6px 20px rgba(0,0,0,0.3); }
.start-btn.big { padding: 16px 50px; font-size: 18px; }

.game-container { position: relative; }

.scene-particles { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 1; }
.particle {
  position: absolute; width: 6px; height: 6px; top: -10px; opacity: 0.7;
  animation-name: fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  border-radius: 50%;
}
.particle.snow { background: rgba(255,255,255,0.9); box-shadow: 0 0 4px #fff; }
.particle.sakura { width: 10px; height: 10px; background: #ffb7c5; border-radius: 50% 0 50% 0; }
.particle.sand { background: rgba(210,180,140,0.8); width: 4px; height: 4px; }
.particle.dust { background: rgba(255,255,255,0.4); width: 3px; height: 3px; }
.particle.neon {
  width: 3px; height: 3px;
  background: #0ff;
  box-shadow: 0 0 8px #0ff, 0 0 16px #f0f;
  animation-name: neonpulse;
}

@keyframes fall {
  0% { transform: translateY(0) translateX(0) rotate(0); opacity: 0; }
  10% { opacity: 0.8; }
  100% { transform: translateY(110vh) translateX(40px) rotate(360deg); opacity: 0; }
}
@keyframes neonpulse {
  0%, 100% { opacity: 0.2; transform: scale(0.8); }
  50% { opacity: 1; transform: scale(1.5); }
}

.score-panel {
  position: relative; z-index: 100;
  margin: 12px 16px 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(0,0,0,0.45);
  backdrop-filter: blur(10px);
  border-radius: 14px;
  border: 1px solid rgba(255,255,255,0.1);
}
.mini-btn {
  padding: 6px 12px;
  background: rgba(231, 76, 60, 0.85);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.2s;
}
.mini-btn:hover { background: #c0392b; }
.mode-indicator {
  color: #ffd700;
  font-weight: 600;
  font-size: 14px;
  padding: 5px 10px;
  background: rgba(255, 215, 0, 0.12);
  border-radius: 8px;
}
.players-scores {
  display: flex; align-items: center; gap: 10px;
  margin-left: auto; margin-right: auto;
}
.player-chip {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 12px;
  background: rgba(255,255,255,0.06);
  border-radius: 10px;
  border: 2px solid transparent;
  transition: all 0.2s;
}
.player-chip.active {
  border-color: #3498db;
  background: rgba(52, 152, 219, 0.2);
  box-shadow: 0 0 12px rgba(52, 152, 219, 0.4);
}
.p-avatar { font-size: 18px; }
.p-name { color: rgba(255,255,255,0.85); font-size: 13px; font-weight: 600; }
.p-score { color: #fff; font-weight: bold; font-size: 18px; min-width: 28px; text-align: center; }
.vs-badge {
  padding: 4px 10px;
  background: linear-gradient(135deg, #e74c3c, #f39c12);
  color: white;
  border-radius: 20px;
  font-size: 11px;
  font-weight: bold;
}
.round-info {
  padding: 5px 12px;
  background: rgba(46, 204, 113, 0.15);
  color: #2ecc71;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.score-item { display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 50px; }
.score-item .label { font-size: 10px; color: rgba(255,255,255,0.55); text-transform: uppercase; letter-spacing: 0.5px; }
.score-item .value { font-size: 20px; font-weight: bold; color: #fff; text-shadow: 0 0 10px rgba(255, 200, 0, 0.4); }
.score-item .last-score.highlight { color: #ffd700; animation: pulse 0.5s ease; }
@keyframes pulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.25); } }
.config-tags { display: flex; gap: 6px; margin-left: auto; }
.tag {
  padding: 4px 10px;
  background: rgba(255,255,255,0.08);
  border-radius: 20px;
  color: rgba(255,255,255,0.8);
  font-size: 11px;
}
.tag.tech { background: rgba(52, 152, 219, 0.2); color: #74b9ff; }

.training-hud {
  position: relative; z-index: 90;
  margin: 10px 16px 0;
  padding: 10px 16px;
  background: rgba(155, 89, 182, 0.2);
  border: 1px solid rgba(155, 89, 182, 0.4);
  border-radius: 12px;
  backdrop-filter: blur(8px);
}
.training-info { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
.training-info span { color: #fff; font-size: 13px; }
.training-info .module { color: #9b59b6; font-weight: 600; }
.training-info .goal { color: #f1c40f; }
.training-hint {
  margin-top: 8px;
  padding: 6px 12px;
  background: rgba(241, 196, 15, 0.15);
  color: #f1c40f;
  border-radius: 8px;
  font-size: 12px;
  text-align: center;
  animation: fadeIn 0.3s ease;
}
@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }

.target-area {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  perspective: 1000px;
  z-index: 20;
}
.target {
  position: relative;
  border-radius: 50%;
  box-shadow: 0 0 60px rgba(0,0,0,0.5), inset 0 0 30px var(--ambient, rgba(0,0,0,0.3)), 0 10px 40px rgba(0,0,0,0.4);
  transform: rotateX(10deg);
}
.ring { position: absolute; border-radius: 50%; display: flex; align-items: center; justify-content: center; top: 50%; left: 50%; transform: translate(-50%, -50%); }
.ring span { position: absolute; color: rgba(255,255,255,0.8); font-weight: bold; font-size: 13px; text-shadow: 0 1px 3px rgba(0,0,0,0.6); }
.ring-0 { width: 100%; height: 100%; background: linear-gradient(135deg, #f5f5dc, #e8e4c9); box-shadow: inset 0 0 20px rgba(0,0,0,0.2); z-index: 1; }
.ring-0 span { top: 10px; }
.ring-1 { width: 83.33%; height: 83.33%; background: linear-gradient(135deg, #2c3e50, #1a252f); z-index: 2; }
.ring-1 span { top: 7px; color: #fff; }
.ring-2 { width: 66.66%; height: 66.66%; background: linear-gradient(135deg, #f5f5dc, #e8e4c9); z-index: 3; }
.ring-2 span { top: 5px; }
.ring-3 { width: 50%; height: 50%; background: linear-gradient(135deg, #2c3e50, #1a252f); z-index: 4; }
.ring-3 span { top: 4px; color: #fff; }
.ring-4 { width: 33.33%; height: 33.33%; background: linear-gradient(135deg, #e74c3c, #c0392b); z-index: 5; }
.ring-4 span { top: 3px; color: #fff; }
.ring-5 { width: 16.66%; height: 16.66%; background: linear-gradient(135deg, #f1c40f, #e67e22); box-shadow: 0 0 20px rgba(241, 196, 15, 0.5); z-index: 6; }
.ring-5 span { color: #8b4513; font-size: 14px; top: 50%; left: 50%; transform: translate(-50%, -50%); position: absolute; }
.bullseye { position: absolute; width: 12px; height: 12px; background: radial-gradient(circle, #fff, #e74c3c); border-radius: 50%; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 7; box-shadow: 0 0 12px rgba(231, 76, 60, 0.9); }
.distance-label {
  position: absolute;
  top: -28px; left: 50%; transform: translateX(-50%);
  padding: 4px 12px;
  background: rgba(155, 89, 182, 0.85);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.stuck-knife { position: absolute; pointer-events: none; z-index: 10; display: flex; flex-direction: column; align-items: center; }
.mini-blade { clip-path: polygon(50% 0%, 100% 100%, 0% 100%); }
.mini-handle { border-radius: 0 0 2px 2px; }

.knife-area {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 52%;
  z-index: 50;
}
.knife-area.ai-thinking { opacity: 0.6; }
.ai-thinking-overlay {
  position: absolute; inset: 0;
  background: rgba(0,0,0,0.35);
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 14px;
  z-index: 200;
  color: #fff;
  border-radius: 12px 12px 0 0;
}
.thinking-dots { display: flex; gap: 8px; }
.thinking-dots span {
  width: 12px; height: 12px; border-radius: 50%;
  background: #3498db;
  animation: bounce 1.2s ease-in-out infinite;
}
.thinking-dots span:nth-child(2) { animation-delay: 0.15s; background: #e74c3c; }
.thinking-dots span:nth-child(3) { animation-delay: 0.3s; background: #f1c40f; }
@keyframes bounce { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; } 40% { transform: scale(1.2); opacity: 1; } }

.knife-wrapper { position: absolute; cursor: grab; z-index: 60; }
.knife-wrapper:active { cursor: grabbing; }
.knife-wrapper.flying { position: absolute; pointer-events: none; z-index: 55; }
.knife {
  position: relative;
  transition: transform 0.05s ease;
  filter: drop-shadow(0 4px 8px rgba(0,0,0,0.4));
}
.knife-blade {
  position: absolute;
  top: 0; left: 50%; transform: translateX(-50%);
  clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
  box-shadow: inset -2px 0 4px rgba(0,0,0,0.2);
}
.knife-blade::after {
  content: ''; position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 2px; height: 100%;
  background: linear-gradient(180deg, rgba(255,255,255,0.85), rgba(255,255,255,0));
}
.knife-handle {
  position: absolute;
  left: 50%; transform: translateX(-50%);
  border-radius: 0 0 4px 4px;
  box-shadow: inset 2px 0 4px rgba(255,255,255,0.1), inset -2px 0 4px rgba(0,0,0,0.3);
}
.knife-guard {
  position: absolute;
  left: 50%; transform: translateX(-50%);
  height: 5px;
  background: linear-gradient(180deg, #d4af37, #b8860b);
  border-radius: 2px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.4);
  z-index: 2;
}

.aim-line {
  position: absolute;
  height: 3px;
  background: linear-gradient(90deg, rgba(255, 215, 0, 0.9), rgba(255, 215, 0, 0));
  border-radius: 2px;
  pointer-events: none;
  z-index: 40;
}
.aim-line::before {
  content: '';
  position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 10px; height: 10px;
  background: #ffd700;
  border-radius: 50%;
  box-shadow: 0 0 12px rgba(255, 215, 0, 0.9);
}
.trajectory-preview {
  position: absolute;
  pointer-events: none;
  z-index: 39;
}
.trajectory-preview::after {
  content: var(--dots, '');
  position: absolute;
  inset: 0;
}
.trajectory-preview span {
  position: absolute;
  width: 4px; height: 4px;
  border-radius: 50%;
  background: rgba(46, 204, 113, 0.7);
  box-shadow: 0 0 4px #2ecc71;
}

.power-meter {
  position: absolute;
  bottom: 24px; left: 50%; transform: translateX(-50%);
  width: 220px; height: 28px;
  background: rgba(0,0,0,0.5);
  border-radius: 14px;
  overflow: hidden;
  border: 2px solid rgba(255,255,255,0.18);
  z-index: 80;
}
.power-bar { height: 100%; background: linear-gradient(90deg, #2ecc71, #f1c40f, #e74c3c); border-radius: 14px; transition: width 0.05s ease; }
.power-text {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  color: white; font-weight: bold; font-size: 12px;
  text-shadow: 0 1px 3px rgba(0,0,0,0.8);
}

.throw-data {
  position: absolute;
  left: 20px; top: 20px;
  padding: 10px 14px;
  background: rgba(0,0,0,0.55);
  border-radius: 10px;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,0.08);
  display: flex; flex-direction: column; gap: 5px;
  min-width: 140px;
}
.data-row {
  display: flex; justify-content: space-between; align-items: center;
  font-size: 12px;
}
.data-row span { color: rgba(255,255,255,0.6); }
.data-row b { color: #fff; font-weight: 700; }

.hint {
  position: absolute;
  bottom: 70px; left: 50%; transform: translateX(-50%);
  padding: 10px 20px;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  color: rgba(255,255,255,0.92);
  font-size: 13px;
  animation: float 2.2s ease-in-out infinite;
  border: 1px solid rgba(255,255,255,0.12);
  z-index: 70;
}
@keyframes float { 0%,100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(-8px); } }

.result-overlay {
  position: absolute; inset: 0;
  background: rgba(0,0,0,0.75);
  display: flex; align-items: center; justify-content: center;
  z-index: 500;
  backdrop-filter: blur(8px);
  animation: fadeIn 0.3s ease;
}
.result-card {
  background: linear-gradient(145deg, #1e2749, #0f1429);
  border: 1px solid rgba(255,215,0,0.3);
  border-radius: 20px;
  padding: 30px 40px;
  text-align: center;
  min-width: 340px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(255,215,0,0.1);
}
.result-card h2 {
  font-size: 28px;
  color: #ffd700;
  margin-bottom: 18px;
  text-shadow: 0 0 20px rgba(255, 215, 0, 0.4);
}
.big-score {
  font-size: 52px;
  font-weight: 900;
  background: linear-gradient(135deg, #f1c40f, #e74c3c);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}
.result-content p {
  color: rgba(255,255,255,0.75);
  margin: 6px 0;
  font-size: 14px;
}
.pass-hint { color: #2ecc71 !important; font-weight: 600; margin-top: 12px !important; }
.fail-hint { color: #e67e22 !important; margin-top: 12px !important; }
.bonus { color: #f1c40f !important; font-weight: 600; }

.match-result {
  display: flex; align-items: center; justify-content: center;
  gap: 16px;
  margin: 16px 0;
}
.match-result .side {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 14px 18px;
  background: rgba(255,255,255,0.05);
  border-radius: 12px;
  border: 2px solid transparent;
}
.match-result .side .score.winner {
  color: #ffd700 !important;
  text-shadow: 0 0 15px rgba(255,215,0,0.6);
}
.match-result .side:has(.score.winner) {
  border-color: #ffd700;
  background: rgba(255, 215, 0, 0.1);
}
.match-result .big { font-size: 36px; }
.match-result .name { color: rgba(255,255,255,0.7); font-size: 12px; }
.match-result .score { font-size: 32px; font-weight: 900; color: #fff; }
.match-result .diff {
  color: rgba(255,255,255,0.5);
  font-size: 11px;
  white-space: nowrap;
}

.result-actions {
  display: flex; gap: 12px; justify-content: center;
  margin-top: 22px;
}
.result-actions .start-btn { padding: 10px 24px; font-size: 14px; }
</style>
