# 雨滴钢琴 技术架构文档

## 1. 架构概览

采用 **UI 层 + 游戏引擎层** 分离设计：React 负责菜单 / HUD 等 UI 界面，Canvas 游戏引擎独立运行渲染循环和游戏逻辑，通过回调函数和 Zustand store 桥接两层通信。

```
┌─────────────────────────────────────────────────────────┐
│                    UI Layer (React)                      │
│  App → HomePage / PlayPage                              │
│  GameCanvas (canvas 容器) ← HUD (叠加层)                 │
│  SongCard · KeySignatureSelector · Tutorial             │
│  useGameEngine hook (生命周期桥接)                        │
├─────────────────────────────────────────────────────────┤
│                    Zustand Store                         │
│  phase · score · combo · progress · currentKey          │
├─────────────────────────────────────────────────────────┤
│                 Game Engine Layer (Canvas)               │
│  GameEngine (总协调)                                     │
│  ├── GameLoop (requestAnimationFrame 循环)              │
│  ├── Clock (BPM 时间轴)                                 │
│  ├── RaindropManager (雨滴对象池)                        │
│  └── JudgmentSystem (按键判定 + 评分)                    │
├─────────────────────────────────────────────────────────┤
│                  Renderer Layer (Canvas 2D)              │
│  CanvasRenderer (主渲染器，分层绘制调度)                   │
│  ├── BackgroundRenderer (天空渐变 + 雨丝粒子)            │
│  ├── TrackRenderer (21 轨道线 + 判定线)                  │
│  ├── RaindropRenderer (neon 雨滴 + 命中特效 + 水花)      │
│  └── PianoBarRenderer (底部虚拟琴键条)                   │
├─────────────────────────────────────────────────────────┤
│                    Audio Layer (Tone.js)                 │
│  AudioEngine (总控 + AudioContext 解锁)                  │
│  ├── PianoSampler (Salamander 钢琴采样加载/播放)         │
│  └── SustainController (长按延音管理)                    │
├─────────────────────────────────────────────────────────┤
│                    Input Layer                           │
│  KeyboardManager (keydown/keyup 防重复)                  │
│  keyMappings (三行键盘 → 三个八度映射表)                  │
├─────────────────────────────────────────────────────────┤
│                    Data Layer                            │
│  ScoreParser (JSON → Raindrop[])                        │
│  ScoreLoader (fetch + 缓存)                             │
│  transpose (调号转换 · degree → MIDI → noteName)         │
└─────────────────────────────────────────────────────────┘
```

## 2. 目录结构

```
RainyPiano/
├── docs/
│   ├── PRD.md                  # 产品需求文档
│   └── architecture.md         # 本文档
├── public/
│   └── songs/                  # 乐谱 JSON (静态资源)
│       ├── little-star.json
│       ├── ode-to-joy.json
│       └── jasmine.json
├── songs/                      # 乐谱源文件 (开发用)
├── src/
│   ├── audio/
│   │   ├── AudioEngine.ts      # 音频总控，初始化/播放/延音
│   │   ├── PianoSampler.ts     # Tone.js Sampler 封装
│   │   └── SustainController.ts# 长按延音生命周期管理
│   ├── config/
│   │   └── constants.ts        # 全局常量 + BPM 推导函数
│   ├── engine/
│   │   ├── GameEngine.ts       # 主引擎：初始化/启动/暂停/销毁
│   │   ├── GameLoop.ts         # requestAnimationFrame 循环
│   │   ├── Clock.ts            # BPM 时钟，时间轴管理
│   │   ├── RaindropManager.ts  # 雨滴对象池（生成/更新/回收）
│   │   └── JudgmentSystem.ts   # 时间窗口判定 + 评分 + 命中特效
│   ├── input/
│   │   ├── KeyboardManager.ts  # keydown/keyup 监听，防重复触发
│   │   └── keyMappings.ts      # 三行键盘 → 三个八度映射表
│   ├── music/
│   │   └── transpose.ts        # 调号转换 (degree → MIDI → noteName)
│   ├── renderer/
│   │   ├── CanvasRenderer.ts   # Canvas 主渲染器（分层绘制调度）
│   │   ├── BackgroundRenderer.ts # 天空渐变背景 + 雨丝粒子
│   │   ├── TrackRenderer.ts    # 21 轨道线 + 脉冲判定线
│   │   ├── RaindropRenderer.ts # neon 雨滴 + 命中特效 + 水花粒子
│   │   └── PianoBarRenderer.ts # 底部虚拟琴键条 + 按键高亮
│   ├── score/
│   │   ├── ScoreParser.ts      # JSON 乐谱 → Raindrop 数据结构
│   │   ├── ScoreLoader.ts      # 异步加载乐谱（带缓存）
│   │   └── types.ts            # 类型重导出
│   ├── store/
│   │   └── gameStore.ts        # Zustand: 游戏状态
│   ├── types/
│   │   └── index.ts            # 全局 TypeScript 接口定义
│   ├── ui/
│   │   ├── App.tsx             # 根组件（页面路由）
│   │   ├── pages/
│   │   │   ├── HomePage.tsx    # 歌曲选择页
│   │   │   └── PlayPage.tsx    # 演奏页
│   │   ├── components/
│   │   │   ├── GameCanvas.tsx  # Canvas 容器，桥接 React ↔ 引擎
│   │   │   ├── HUD.tsx         # 分数/连击/进度叠加层
│   │   │   ├── SongCard.tsx    # 歌曲选择卡片
│   │   │   ├── KeySignatureSelector.tsx # 调号选择器
│   │   │   └── Tutorial.tsx    # 新手操作指南弹窗
│   │   ├── data/
│   │   │   └── songList.ts    # 内置曲目注册表
│   │   └── hooks/
│   │       ├── useGameEngine.ts # 引擎生命周期 hook
│   │       └── useKeyboard.ts   # 键盘事件 hook
│   ├── main.tsx                # 入口
│   └── index.css               # Tailwind 入口 + 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── .gitignore
```

## 3. 核心模块设计

### 3.1 GameEngine（主引擎）

`GameEngine` 是整个游戏的核心协调者，持有所有子系统的引用：

```
GameEngine
├── GameLoop        → 每帧调用 update(dt)
├── Clock           → 提供 BPM 同步的当前时间
├── RaindropManager → 管理所有雨滴的位置和状态
├── JudgmentSystem  → 处理按键判定和评分
├── CanvasRenderer  → 分层渲染到 Canvas
├── AudioEngine     → 触发钢琴音色
└── KeyboardManager → 接收键盘输入
```

**状态机（GamePhase）：**

```
idle → countdown → playing ⇄ paused → finished
                 ↗                       │
                 └───────────────────────┘ (再来一次)
```

**每帧更新流程：**

1. 倒计时阶段：更新倒计时数字和动画
2. 演奏阶段：
   - `Clock.getCurrentTime()` → 获取当前时间轴位置
   - `RaindropManager.update(time)` → 更新所有雨滴 Y 坐标
   - `JudgmentSystem.updateEffects()` → 衰减命中特效
   - 检测是否所有音符已处理（触发结算）
3. `CanvasRenderer.render(dt, drops, effects, pressedLanes)` → 分层绘制

### 3.2 BPM 同步的下落速度

雨滴下落速度不是固定常量，而是由 BPM 动态推导：

```
LEAD_IN_BEATS = 4  (雨滴在判定线上方可见的拍数)
leadInSec = LEAD_IN_BEATS × 60 / BPM
fallSpeed = JUDGE_LINE_Y / leadInSec  (像素/秒)
```

这保证了：
- **任何 BPM 下**，一个雨滴从画布顶部到判定线始终经过 `LEAD_IN_BEATS` 拍
- **视觉密度自适应**：慢曲（BPM 低）雨滴稀疏，快曲（BPM 高）雨滴密集
- **精确对齐**：`headY = JUDGE_LINE_Y - (beatTime - currentTime) × fallSpeed`，当 `currentTime === beatTime` 时，`headY` 精确等于 `JUDGE_LINE_Y`

### 3.3 轨道对齐系统

所有渲染器共享同一套几何常量，保证轨道线 ↔ 雨滴 ↔ 琴键三者精确对齐：

```typescript
TRACK_MARGIN = 50          // 两侧留白
TOTAL_LANES = 21           // 3 八度 × 7 音阶

// 统一的 lane → X 坐标计算
getLaneX(lane, canvasWidth) =
    TRACK_MARGIN + (lane + 0.5) × (canvasWidth - TRACK_MARGIN × 2) / TOTAL_LANES
```

- `TrackRenderer` 用 `getLaneX` 画竖线和判定线
- `RaindropRenderer` 用 `getLaneX` 定位雨滴圆心
- `PianoBarRenderer` 用 `getLaneX` 定位琴键标签
- `JudgmentSystem` 用 `getLaneX` 定位命中特效

### 3.4 键盘映射与判定流程

```
键盘事件 → KeyboardManager → GameEngine
                                │
                        ┌───────┴───────┐
                   playing 阶段      其他阶段
                        │               │
              JudgmentSystem        AudioEngine
              ├─ 查询判定窗口          └─ 直接发声
              ├─ 计算时间差              (自由弹奏)
              ├─ 标记命中/评分
              ├─ 触发音频
              └─ 生成视觉特效
```

**判定时间窗口：**
- 以 `drop.beatTime` 为中心
- PERFECT: |Δt| ≤ 50ms
- GOOD: |Δt| ≤ 100ms
- MISS: |Δt| ≤ 150ms
- 超出窗口：不判定（等待雨滴继续下落直至 miss）

### 3.5 音频系统

```
AudioEngine
├── init()  → Tone.start() (用户手势解锁 AudioContext)
│             + PianoSampler.load() (加载 Salamander 采样)
│
├── playNote(midi)  → sampler.triggerAttack(noteName)
├── stopNote(midi)  → sampler.triggerRelease(noteName)
│
├── startSustain(key, midi, duration)
│   → triggerAttack + SustainController 记录开始时间
│
└── endSustain(key)
    → SustainController 计算覆盖率
    → triggerRelease
    → 返回 ratio (< 0.8 则判为断 combo)
```

**采样加载策略：** 使用 Tone.js Sampler 的自动音高插值，仅加载关键音高采样点（每个八度 4 个），由 Sampler 自动插值其余音高，平衡质量与加载速度。

### 3.6 Canvas 分层渲染

每帧按固定顺序绘制四个图层，后绘制的覆盖先绘制的：

```
1. BackgroundRenderer  — 天空渐变 + 雨丝粒子
2. TrackRenderer       — 轨道线 + 脉冲判定线
3. RaindropRenderer    — 雨滴(尾→头) + 命中特效 + 水花粒子
4. PianoBarRenderer    — 底部琴键条 + 按键高亮
```

### 3.7 React ↔ Engine 桥接

```
React (PlayPage)
  └─ GameCanvas
       └─ useGameEngine hook
            ├─ initEngine() → new GameEngine(canvas, callbacks)
            ├─ loadSong()   → engine.loadSong(score, key)
            ├─ startCountdown() → engine.startCountdown()
            ├─ pause/resume/setKey
            └─ destroy (useEffect cleanup)

Engine → React:
  callbacks 调用 Zustand store.getState().setXxx()
  → React 组件自动 re-render (HUD, PlayPage overlays)
```

关键设计：`useGameEngine` 返回值用 `useMemo` 包裹，保证引用稳定，避免 React re-render 导致引擎重复初始化。

## 4. 数据流

### 4.1 歌曲加载到演奏

```
songList.ts (曲目注册表)
  → HomePage (选歌)
    → PlayPage (score = await ScoreLoader.load(path))
      → handleStart()
        → engine.loadSong(score, key)
          → ScoreParser.parseScore(score, key) → Raindrop[]
          → RaindropManager.load(raindrops, bpm)
          → new Clock(bpm), new JudgmentSystem(...)
        → engine.startCountdown()
          → 3-2-1 倒计时
          → clock.start()
          → phase = 'playing'
```

### 4.2 每帧渲染

```
GameLoop.tick()
  → GameEngine.update(dt)
    → Clock.getCurrentTime()
    → RaindropManager.update(currentTime)
      → 每个雨滴: y = JUDGE_LINE_Y - (beatTime - currentTime) × fallSpeed
    → JudgmentSystem.updateEffects()
    → CanvasRenderer.render(dt, visibleDrops, effects, pressedLanes)
```

### 4.3 按键判定

```
User keydown
  → KeyboardManager.handleDown
    → GameEngine callback
      → JudgmentSystem.handleKeyDown(keyNote)
        → pitchToLane(degree, octaveOffset) → lane
        → RaindropManager.findDropInJudgeWindow(lane, time, window)
        → if found: markHit + score + combo + effect + audio
        → if not found: freeplay audio

User keyup
  → JudgmentSystem.handleKeyUp(keyNote)
    → AudioEngine.endSustain(key) → ratio
    → if ratio < 80%: break combo
```

## 5. 关键设计决策

| 决策                   | 选择           | 理由                                                         |
| ---------------------- | -------------- | ------------------------------------------------------------ |
| 渲染方式               | Canvas 2D      | 雨滴动画无需 WebGL 复杂度，2D context 性能足够               |
| 引擎与 UI 分离         | 纯 TS 引擎     | 游戏逻辑不依赖 React 渲染周期，避免 re-render 影响帧率       |
| 状态桥接               | Zustand        | 轻量，引擎通过 `getState()` 直接写入，无 React 渲染路径      |
| 下落速度               | BPM 推导       | 比固定速度更自然，视觉密度自适应不同节奏                     |
| 音频采样               | 远程 CDN       | 避免打包体积膨胀，利用 Tone.js 内置 Salamander 采样 CDN     |
| Hook 返回值稳定性      | useMemo        | 防止 React re-render 触发 useEffect 重复调用 loadSong       |

## 6. 性能考量

- **requestAnimationFrame**：标签页不可见时自动暂停渲染；额外监听 `visibilitychange` 暂停游戏逻辑
- **对象复用**：雨滴数组在 `load()` 时一次性分配，`update()` 中原地修改属性，避免 GC
- **分层渲染**：背景渐变缓存为 `CanvasGradient`，不随帧重建
- **Canvas 缩放**：逻辑分辨率固定 1200×700，通过 CSS `width/height` 响应式缩放，避免重绘面积变化
- **dt 上限**：`Math.min(dt, 0.05)` 防止标签页切回时的大跳帧
