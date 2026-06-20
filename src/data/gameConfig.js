export const KNIVES = [
  {
    id: 'classic',
    name: '经典飞刀',
    description: '标准重量，适合新手',
    weight: 1.0,
    length: 120,
    bladeLength: 70,
    handleLength: 50,
    width: 20,
    dragCoefficient: 1.0,
    rotationResistance: 1.0,
    color: { blade: '#c0c0c0', handle: '#8b4513' },
    unlockScore: 0
  },
  {
    id: 'heavy',
    name: '重型猎刀',
    description: '重量大，飞行稳定',
    weight: 1.6,
    length: 140,
    bladeLength: 85,
    handleLength: 55,
    width: 24,
    dragCoefficient: 0.85,
    rotationResistance: 1.3,
    color: { blade: '#708090', handle: '#2f1810' },
    unlockScore: 100
  },
  {
    id: 'lightning',
    name: '闪电匕首',
    description: '轻巧迅捷，旋转快速',
    weight: 0.7,
    length: 100,
    bladeLength: 60,
    handleLength: 40,
    width: 16,
    dragCoefficient: 1.15,
    rotationResistance: 0.75,
    color: { blade: '#00bfff', handle: '#1e3a5f' },
    unlockScore: 200
  },
  {
    id: 'ninja',
    name: '忍者苦无',
    description: '日式传统，平衡极佳',
    weight: 0.9,
    length: 110,
    bladeLength: 75,
    handleLength: 35,
    width: 14,
    dragCoefficient: 0.95,
    rotationResistance: 0.9,
    color: { blade: '#2f4f4f', handle: '#1a1a1a' },
    unlockScore: 350
  },
  {
    id: 'western',
    name: '西部 Bowie',
    description: '经典美式，大刀片',
    weight: 1.3,
    length: 135,
    bladeLength: 85,
    handleLength: 50,
    width: 26,
    dragCoefficient: 0.9,
    rotationResistance: 1.15,
    color: { blade: '#daa520', handle: '#654321' },
    unlockScore: 500
  },
  {
    id: 'dragon',
    name: '龙纹飞刀',
    description: '传说利器，全面强化',
    weight: 1.1,
    length: 125,
    bladeLength: 78,
    handleLength: 47,
    width: 22,
    dragCoefficient: 0.8,
    rotationResistance: 0.85,
    color: { blade: '#ff4500', handle: '#8b0000' },
    unlockScore: 800
  }
]

export const SCENES = [
  {
    id: 'indoor',
    name: '室内靶场',
    description: '专业竞技场馆',
    background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    targetBg: '#8b4513',
    ambient: 'rgba(100, 149, 237, 0.1)',
    floorColor: '#2c2c2c',
    particles: 'dust',
    unlocked: true
  },
  {
    id: 'western',
    name: '西部荒野',
    description: '沙漠中的决斗场',
    background: 'linear-gradient(180deg, #f4a460 0%, #cd853f 40%, #daa520 70%, #8b4513 100%)',
    targetBg: '#a0522d',
    ambient: 'rgba(255, 165, 0, 0.15)',
    floorColor: '#8b4513',
    particles: 'sand',
    unlocked: true
  },
  {
    id: 'ninja',
    name: '忍者道场',
    description: '神秘的日式庭院',
    background: 'linear-gradient(180deg, #1a0a0a 0%, #2d1b1b 40%, #1f1f1f 70%, #0a0a0a 100%)',
    targetBg: '#4a0e0e',
    ambient: 'rgba(139, 0, 0, 0.12)',
    floorColor: '#1a1a1a',
    particles: 'sakura',
    unlocked: true
  },
  {
    id: 'arctic',
    name: '极地冰原',
    description: '冰雪中的考验',
    background: 'linear-gradient(180deg, #87ceeb 0%, #b0e0e6 40%, #e0ffff 70%, #f0f8ff 100%)',
    targetBg: '#4682b4',
    ambient: 'rgba(135, 206, 250, 0.2)',
    floorColor: '#f0ffff',
    particles: 'snow',
    unlocked: false,
    unlockScore: 300
  },
  {
    id: 'cyber',
    name: '赛博都市',
    description: '未来霓虹竞技场',
    background: 'linear-gradient(180deg, #0a0a1a 0%, #1a0a2e 30%, #0d1b2a 60%, #1b263b 100%)',
    targetBg: '#00ffff',
    ambient: 'rgba(0, 255, 255, 0.15)',
    floorColor: '#0a0a1a',
    particles: 'neon',
    unlocked: false,
    unlockScore: 600
  }
]

export const THROWING_TECHNIQUES = [
  {
    id: 'noSpin',
    name: '无旋投掷',
    description: '刀尖始终朝前，最精准',
    rotationMultiplier: 0.05,
    powerMultiplier: 0.9,
    accuracyBonus: 1.3,
    difficulty: 3,
    icon: '🎯'
  },
  {
    id: 'halfSpin',
    name: '半旋投掷',
    description: '空中旋转半圈，适合中距离',
    rotationMultiplier: 0.5,
    powerMultiplier: 1.0,
    accuracyBonus: 1.0,
    difficulty: 2,
    icon: '🔄'
  },
  {
    id: 'fullSpin',
    name: '全旋投掷',
    description: '空中旋转一整圈，经典技法',
    rotationMultiplier: 1.0,
    powerMultiplier: 1.1,
    accuracyBonus: 0.9,
    difficulty: 1,
    icon: '🌀'
  },
  {
    id: 'doubleSpin',
    name: '双旋投掷',
    description: '空中旋转两圈，高手专属',
    rotationMultiplier: 2.0,
    powerMultiplier: 1.2,
    accuracyBonus: 0.7,
    difficulty: 4,
    icon: '💫'
  }
]

export const AI_DIFFICULTY = [
  {
    id: 'easy',
    name: '新手',
    description: '初出茅庐的对手',
    accuracy: 0.4,
    powerVariance: 0.4,
    angleVariance: 25,
    reactionTime: 1500,
    avatar: '🤖'
  },
  {
    id: 'medium',
    name: '熟手',
    description: '有一定经验的选手',
    accuracy: 0.65,
    powerVariance: 0.25,
    angleVariance: 15,
    reactionTime: 1000,
    avatar: '🧑‍🎤'
  },
  {
    id: 'hard',
    name: '专家',
    description: '职业级选手',
    accuracy: 0.85,
    powerVariance: 0.12,
    angleVariance: 8,
    reactionTime: 700,
    avatar: '🥷'
  },
  {
    id: 'master',
    name: '大师',
    description: '传说中的飞刀宗师',
    accuracy: 0.95,
    powerVariance: 0.05,
    angleVariance: 3,
    reactionTime: 400,
    avatar: '👑'
  }
]

export const TRAINING_MODULES = [
  {
    id: 'distance',
    name: '距离感知训练',
    description: '通过不断变化的距离练习力度控制',
    icon: '📏',
    levels: [
      { distance: '近', targetScore: 15, rounds: 5 },
      { distance: '中', targetScore: 20, rounds: 5 },
      { distance: '远', targetScore: 25, rounds: 5 },
      { distance: '随机', targetScore: 30, rounds: 8 }
    ]
  },
  {
    id: 'rotation',
    name: '旋转控制训练',
    description: '掌握不同投掷技术的旋转特性',
    icon: '🎡',
    levels: [
      { technique: 'noSpin', targetScore: 15, rounds: 5 },
      { technique: 'halfSpin', targetScore: 20, rounds: 5 },
      { technique: 'fullSpin', targetScore: 25, rounds: 5 },
      { technique: 'mixed', targetScore: 35, rounds: 8 }
    ]
  },
  {
    id: 'accuracy',
    name: '精准度特训',
    description: '只计算靶心区域的得分',
    icon: '💎',
    levels: [
      { minRing: 5, targetScore: 10, rounds: 5 },
      { minRing: 5, targetScore: 15, rounds: 6 },
      { minRing: 6, targetScore: 20, rounds: 8 },
      { minRing: 6, targetScore: 30, rounds: 10 }
    ]
  }
]

export const GAME_MODES = [
  { id: 'classic', name: '经典模式', description: '自由投掷，累积分数', icon: '🎮' },
  { id: 'ai', name: 'AI对战', description: '与电脑一决高下', icon: '🤖' },
  { id: 'versus', name: '双人对战', description: '本地双人轮流投掷', icon: '👥' },
  { id: 'tournament', name: '锦标赛', description: '模拟在线联赛', icon: '🏆' },
  { id: 'training', name: '训练模式', description: '专项技能提升', icon: '💪' }
]
