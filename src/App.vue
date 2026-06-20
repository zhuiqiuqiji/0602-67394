<template>
  <div class="game-container" ref="gameContainer" @touchmove.prevent>
    <div class="score-panel">
      <div class="score-item">
        <span class="label">总分</span>
        <span class="value">{{ totalScore }}</span>
      </div>
      <div class="score-item">
        <span class="label">投掷次数</span>
        <span class="value">{{ throwCount }}</span>
      </div>
      <div class="score-item">
        <span class="label">上次得分</span>
        <span class="value last-score" :class="{ highlight: showLastScore }">{{ lastScore }}</span>
      </div>
      <button class="reset-btn" @click="resetGame">重新开始</button>
    </div>

    <div class="target-area">
      <div class="target" :style="targetStyle">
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
          <div class="knife-blade small"></div>
          <div class="knife-handle small"></div>
        </div>
      </div>
    </div>

    <div class="knife-area" ref="knifeArea">
      <div
        v-if="!isFlying"
        class="knife-wrapper"
        :style="knifeWrapperStyle"
        @mousedown="startDrag"
        @touchstart="startDrag"
        ref="knifeWrapper"
      >
        <div class="knife" :style="knifeStyle">
          <div class="knife-blade"></div>
          <div class="knife-handle"></div>
        </div>
      </div>

      <div
        v-if="isFlying"
        class="knife-wrapper flying"
        :style="flyingKnifeStyle"
      >
        <div class="knife">
          <div class="knife-blade"></div>
          <div class="knife-handle"></div>
        </div>
      </div>

      <div v-if="isDragging && !isFlying" class="aim-line" :style="aimLineStyle"></div>

      <div v-if="isDragging && !isFlying" class="power-meter">
        <div class="power-bar" :style="{ width: powerPercent + '%' }"></div>
        <span class="power-text">力度: {{ Math.round(powerPercent) }}%</span>
      </div>

      <div v-if="isDragging && !isFlying" class="angle-indicator">
        <span>角度: {{ Math.round(currentAngle) }}°</span>
      </div>
    </div>

    <div v-if="!isDragging && !isFlying" class="hint">
      拖动飞刀调整力度和角度，松开发射！
    </div>
  </div>
</template>

<script setup>import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
const gameContainer = ref(null);
const knifeArea = ref(null);
const knifeWrapper = ref(null);
const totalScore = ref(0);
const throwCount = ref(0);
const lastScore = ref(0);
const showLastScore = ref(false);
const isDragging = ref(false);
const isFlying = ref(false);
const stuckKnives = ref([]);
const dragStart = reactive({ x: 0, y: 0 });
const dragCurrent = reactive({ x: 0, y: 0 });
const knifePos = reactive({ x: 0, y: 0 });
const knifeRotation = ref(0);
const flyingState = reactive({
 x: 0,
 y: 0,
 vx: 0,
 vy: 0,
 rotation: 0,
 rotationSpeed: 0
});
const containerSize = reactive({ width: 0, height: 0 });
const TARGET_CENTER = reactive({ x: 0, y: 0 });
const TARGET_RADIUS = 180;
const GRAVITY = 0.4;
const MAX_POWER = 25;
let animationId = null;
const targetStyle = computed(() => {
 return {
 width: TARGET_RADIUS * 2 + 'px',
 height: TARGET_RADIUS * 2 + 'px'
 };
});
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
const knifeWrapperStyle = computed(() => {
 return {
 left: '50%',
 bottom: '100px',
 transform: 'translateX(-50%)'
 };
});
const knifeStyle = computed(() => {
 if (isDragging.value) {
 return {
 transform: `rotate(${currentAngle.value}deg)`
 };
 }
 return {
 transform: `rotate(${knifeRotation.value}deg)`
 };
});
const flyingKnifeStyle = computed(() => {
 return {
 left: flyingState.x + 'px',
 top: flyingState.y + 'px',
 transform: `rotate(${flyingState.rotation}deg)`,
 position: 'absolute'
 };
});
const aimLineStyle = computed(() => {
 if (!isDragging.value)
 return {};
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 const length = Math.min(distance * 1.5, 300);
 const angle = Math.atan2(dy, dx) * (180 / Math.PI);
 const startX = knifeArea.value ? knifeArea.value.offsetWidth / 2 : 0;
 const startY = knifeArea.value ? knifeArea.value.offsetHeight - 100 : 0;
 return {
 left: startX + 'px',
 top: startY + 'px',
 width: length + 'px',
 transform: `rotate(${angle}deg)`,
 transformOrigin: '0 50%'
 };
});
function getStuckKnifeStyle(knife) {
 const angle = knife.angle || 0;
 return {
 left: '50%',
 top: '50%',
 transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(${-knife.distance}px)`
 };
}
function updateTargetCenter() {
 if (!gameContainer.value)
 return;
 const rect = gameContainer.value.getBoundingClientRect();
 containerSize.width = rect.width;
 containerSize.height = rect.height;
 TARGET_CENTER.x = rect.width / 2;
 TARGET_CENTER.y = rect.height * 0.25;
}
function startDrag(e) {
 if (isFlying.value)
 return;
 isDragging.value = true;
 const point = getEventPoint(e);
 dragStart.x = point.x;
 dragStart.y = point.y;
 dragCurrent.x = point.x;
 dragCurrent.y = point.y;
 window.addEventListener('mousemove', onDrag);
 window.addEventListener('mouseup', endDrag);
 window.addEventListener('touchmove', onDrag);
 window.addEventListener('touchend', endDrag);
}
function onDrag(e) {
 if (!isDragging.value)
 return;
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
 if (e.touches && e.touches.length > 0) {
 return { x: e.touches[0].clientX, y: e.touches[0].clientY };
 }
 if (e.changedTouches && e.changedTouches.length > 0) {
 return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY };
 }
 return { x: e.clientX, y: e.clientY };
}
function throwKnife() {
 isFlying.value = true;
 throwCount.value++;
 const dx = dragStart.x - dragCurrent.x;
 const dy = dragStart.y - dragCurrent.y;
 const distance = Math.sqrt(dx * dx + dy * dy);
 const power = Math.min((distance / 200) * MAX_POWER, MAX_POWER);
 const angle = Math.atan2(dy, dx);
 if (knifeArea.value) {
 flyingState.x = knifeArea.value.offsetWidth / 2 - 10;
 flyingState.y = knifeArea.value.offsetHeight - 140;
 }
 flyingState.vx = Math.cos(angle) * power;
 flyingState.vy = Math.sin(angle) * power;
 flyingState.rotation = currentAngle.value;
 flyingState.rotationSpeed = power * 8;
 animateKnife();
}
function animateKnife() {
 flyingState.x += flyingState.vx;
 flyingState.y += flyingState.vy;
 flyingState.vy += GRAVITY;
 flyingState.rotation += flyingState.rotationSpeed;

 const rotationRad = flyingState.rotation * (Math.PI / 180);
 const centerOffsetX = 10;
 const centerOffsetY = 60;
 const tipRelativeToCenterX = 60 * Math.sin(rotationRad);
 const tipRelativeToCenterY = -60 * Math.cos(rotationRad);
 const knifeTipX = flyingState.x + centerOffsetX + tipRelativeToCenterX;
 const knifeTipY = flyingState.y + centerOffsetY + tipRelativeToCenterY;

 const distToCenter = Math.sqrt(Math.pow(knifeTipX - TARGET_CENTER.x, 2) +
 Math.pow(knifeTipY - TARGET_CENTER.y, 2));
 if (distToCenter <= TARGET_RADIUS) {
 const score = calculateScore(distToCenter);
 stickKnife(knifeTipX, knifeTipY, flyingState.rotation, score);
 isFlying.value = false;
 return;
 }
 if (flyingState.y > containerSize.height + 200 ||
 flyingState.x < -200 ||
 flyingState.x > containerSize.width + 200) {
 isFlying.value = false;
 lastScore.value = 0;
 showLastScore.value = true;
 setTimeout(() => showLastScore.value = false, 1000);
 return;
 }
 animationId = requestAnimationFrame(animateKnife);
}
function calculateScore(distance) {
 const ratio = distance / TARGET_RADIUS;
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
 angle: angle
 });
 totalScore.value += score;
 lastScore.value = score;
 showLastScore.value = true;
 setTimeout(() => showLastScore.value = false, 1000);
}
function resetGame() {
 totalScore.value = 0;
 throwCount.value = 0;
 lastScore.value = 0;
 stuckKnives.value = [];
 isFlying.value = false;
 isDragging.value = false;
 if (animationId) {
 cancelAnimationFrame(animationId);
 animationId = null;
 }
}
onMounted(() => {
 updateTargetCenter();
 window.addEventListener('resize', updateTargetCenter);
});
onUnmounted(() => {
 window.removeEventListener('resize', updateTargetCenter);
 if (animationId) {
 cancelAnimationFrame(animationId);
 }
 window.removeEventListener('mousemove', onDrag);
 window.removeEventListener('mouseup', endDrag);
 window.removeEventListener('touchmove', onDrag);
 window.removeEventListener('touchend', endDrag);
});
</script>

<style scoped>
.game-container {
  width: 100%;
  height: 100%;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  overflow: hidden;
}

.game-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    radial-gradient(circle at 20% 30%, rgba(255,255,255,0.03) 0%, transparent 50%),
    radial-gradient(circle at 80% 70%, rgba(255,255,255,0.03) 0%, transparent 50%);
  pointer-events: none;
}

.score-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 30px;
  z-index: 100;
  padding: 15px 30px;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.score-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.score-item .label {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.score-item .value {
  font-size: 28px;
  font-weight: bold;
  color: #fff;
  text-shadow: 0 0 20px rgba(255, 200, 0, 0.5);
}

.score-item .last-score.highlight {
  color: #ffd700;
  animation: pulse 0.5s ease;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}

.reset-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(231, 76, 60, 0.4);
}

.reset-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(231, 76, 60, 0.6);
}

.target-area {
  position: absolute;
  top: 15%;
  left: 50%;
  transform: translateX(-50%);
  perspective: 1000px;
}

.target {
  position: relative;
  border-radius: 50%;
  background: #8b4513;
  box-shadow:
    0 0 60px rgba(0, 0, 0, 0.5),
    inset 0 0 30px rgba(0, 0, 0, 0.3),
    0 10px 40px rgba(0, 0, 0, 0.4);
  transform: rotateX(10deg);
}

.ring {
  position: absolute;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.ring span {
  position: absolute;
  color: rgba(255, 255, 255, 0.8);
  font-weight: bold;
  font-size: 14px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.ring-0 {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #f5f5dc, #e8e4c9);
  box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.2);
  z-index: 1;
}

.ring-0 span { top: 10px; }

.ring-1 {
  width: 83.33%;
  height: 83.33%;
  background: linear-gradient(135deg, #2c3e50, #1a252f);
  z-index: 2;
}

.ring-1 span { top: 8px; color: rgba(255, 255, 255, 0.9); }

.ring-2 {
  width: 66.66%;
  height: 66.66%;
  background: linear-gradient(135deg, #f5f5dc, #e8e4c9);
  z-index: 3;
}

.ring-2 span { top: 6px; }

.ring-3 {
  width: 50%;
  height: 50%;
  background: linear-gradient(135deg, #2c3e50, #1a252f);
  z-index: 4;
}

.ring-3 span { top: 4px; color: rgba(255, 255, 255, 0.9); }

.ring-4 {
  width: 33.33%;
  height: 33.33%;
  background: linear-gradient(135deg, #e74c3c, #c0392b);
  z-index: 5;
}

.ring-4 span { top: 4px; color: #fff; }

.ring-5 {
  width: 16.66%;
  height: 16.66%;
  background: linear-gradient(135deg, #f1c40f, #f39c12);
  box-shadow: 0 0 20px rgba(241, 196, 15, 0.5);
  z-index: 6;
}

.ring-5 span { color: #8b4513; }

.bullseye {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #e74c3c;
  border-radius: 50%;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 10px rgba(231, 76, 60, 0.8);
}

.stuck-knife {
  position: absolute;
  width: 20px;
  height: 80px;
  pointer-events: none;
  z-index: 10;
}

.stuck-knife .knife-blade.small {
  width: 8px;
  height: 30px;
}

.stuck-knife .knife-handle.small {
  width: 8px;
  height: 20px;
}

.knife-area {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50%;
  z-index: 50;
}

.knife-wrapper {
  position: absolute;
  cursor: grab;
  z-index: 60;
  transition: transform 0.1s ease;
}

.knife-wrapper:active {
  cursor: grabbing;
}

.knife-wrapper.flying {
  position: absolute;
  pointer-events: none;
  z-index: 55;
}

.knife {
  position: relative;
  width: 20px;
  height: 120px;
  transition: transform 0.05s ease;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4));
}

.knife-blade {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 16px;
  height: 70px;
  background: linear-gradient(180deg,
    #e8e8e8 0%,
    #c0c0c0 20%,
    #a8a8a8 50%,
    #c0c0c0 80%,
    #e8e8e8 100%);
  clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
  box-shadow: inset -2px 0 4px rgba(0, 0, 0, 0.2);
}

.knife-blade::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 2px;
  height: 100%;
  background: linear-gradient(180deg, rgba(255,255,255,0.8), rgba(255,255,255,0));
}

.knife-handle {
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 14px;
  height: 50px;
  background: linear-gradient(180deg, #8b4513, #654321, #8b4513);
  border-radius: 0 0 4px 4px;
  box-shadow:
    inset 2px 0 4px rgba(255, 255, 255, 0.1),
    inset -2px 0 4px rgba(0, 0, 0, 0.3);
}

.knife-handle::before {
  content: '';
  position: absolute;
  top: -4px;
  left: 50%;
  transform: translateX(-50%);
  width: 22px;
  height: 6px;
  background: linear-gradient(180deg, #d4af37, #b8860b);
  border-radius: 2px;
}

.knife-handle::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 18px;
  height: 8px;
  background: linear-gradient(180deg, #d4af37, #b8860b);
  border-radius: 0 0 4px 4px;
}

.aim-line {
  position: absolute;
  height: 3px;
  background: linear-gradient(90deg, rgba(255, 215, 0, 0.8), rgba(255, 215, 0, 0));
  border-radius: 2px;
  pointer-events: none;
  z-index: 40;
}

.aim-line::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 10px;
  height: 10px;
  background: #ffd700;
  border-radius: 50%;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
}

.power-meter {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  width: 200px;
  height: 30px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 15px;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.2);
}

.power-bar {
  height: 100%;
  background: linear-gradient(90deg, #2ecc71, #f1c40f, #e74c3c);
  border-radius: 15px;
  transition: width 0.05s ease;
}

.power-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: bold;
  font-size: 12px;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
}

.angle-indicator {
  position: absolute;
  bottom: 70px;
  left: 50%;
  transform: translateX(-50%);
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  font-weight: bold;
}

.hint {
  position: absolute;
  bottom: 180px;
  left: 50%;
  transform: translateX(-50%);
  padding: 12px 24px;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 30px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  animation: float 2s ease-in-out infinite;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

@keyframes float {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-10px); }
}
</style>
