---
name: Rainy Piano Architecture
overview: 为"雨滴钢琴"Web应用制定完整的技术架构设计文档和分阶段开发计划，涵盖渲染引擎、音频引擎、输入系统、判定系统、乐谱解析等核心模块。
todos:
  - id: phase1-setup
    content: "Phase 1: 项目基础搭建 - Vite/React/TS/Tailwind 初始化 + Canvas 渲染循环 + 背景与琴键条"
    status: completed
  - id: phase2-raindrop
    content: "Phase 2: 雨滴系统 - 乐谱格式定义 + ScoreParser + RaindropManager + 蝌蚪渲染 + BPM时钟"
    status: completed
  - id: phase3-audio-input
    content: "Phase 3: 输入与音频 - KeyboardManager + Tone.js钢琴采样 + AudioEngine + 自由弹奏"
    status: completed
  - id: phase4-judgment
    content: "Phase 4: 判定系统 - 时间窗口判定 + 长按检测 + 命中反馈 + 休止符 + 评分连击"
    status: completed
  - id: phase5-ui
    content: "Phase 5: UI与交互 - 歌曲选择 + 演奏流程 + HUD + 调号切换 + 示例曲目"
    status: completed
  - id: phase6-polish
    content: "Phase 6: 优化打磨 - 音频延迟优化 + 渲染性能 + 响应式 + 视觉特效 + 新手引导"
    status: completed
  - id: phase7-extend
    content: "Phase 7: 扩展功能 - 录制分享 + 多皮肤系统 + 歌曲库扩展"
    status: pending
isProject: false
---

# 雨滴钢琴 (Rainy Piano) 技术架构设计与开发计划

---

## 一、技术选型


| 领域   | 选型                             | 理由                                 |
| ---- | ------------------------------ | ---------------------------------- |
| 框架   | **React 18 + TypeScript**      | 类型安全，组件化 UI 管理                     |
| 构建   | **Vite**                       | 极快的 HMR，原生 ESM 支持                  |
| 游戏渲染 | **HTML5 Canvas 2D**            | 雨滴下落动画性能足够，无需引入 WebGL/PixiJS 额外复杂度 |
| 音频引擎 | **Tone.js** (基于 Web Audio API) | 内置 Sampler 乐器，支持钢琴采样加载、延音控制、低延迟播放  |
| 状态管理 | **Zustand**                    | 轻量，适合游戏状态管理                        |
| 样式   | **Tailwind CSS**               | 快速构建 UI 界面                         |


---

## 二、系统架构

架构采用 **UI 层 + 游戏引擎层** 分离设计：React 负责菜单/HUD 等 UI，Canvas 游戏引擎独立运行游戏循环。

```mermaid
graph TB
    subgraph UILayer [UI Layer - React]
        App[App]
        SongSelect[SongSelect]
        Settings[Settings]
        HUD[HUD Overlay]
        GameCanvas[GameCanvas Component]
    end

    subgraph EngineLayer [Game Engine Layer - Canvas]
        GameLoop[GameLoop]
        Clock[Clock / BPM Sync]
        RaindropManager[RaindropManager]
        JudgmentSystem[JudgmentSystem]
        Renderer[CanvasRenderer]
    end

    subgraph AudioLayer [Audio Layer - Tone.js]
        AudioEngine[AudioEngine]
        PianoSampler[PianoSampler]
        SustainCtrl[SustainController]
    end

    subgraph InputLayer [Input Layer]
        KeyboardManager[KeyboardManager]
        KeyMapping[KeyMapping Config]
    end

    subgraph DataLayer [Data Layer]
        ScoreParser[ScoreParser]
        ScoreLoader[ScoreLoader]
        MusicTheory[MusicTheory Utils]
    end

    App --> SongSelect
    App --> Settings
    App --> GameCanvas
    GameCanvas --> GameLoop
    GameLoop --> Clock
    GameLoop --> RaindropManager
    GameLoop --> JudgmentSystem
    GameLoop --> Renderer
    JudgmentSystem --> AudioEngine
    AudioEngine --> PianoSampler
    AudioEngine --> SustainCtrl
    KeyboardManager --> JudgmentSystem
    KeyMapping --> KeyboardManager
    ScoreParser --> RaindropManager
    ScoreLoader --> ScoreParser
    MusicTheory --> ScoreParser
    MusicTheory --> AudioEngine
```



---

## 三、核心模块设计

### 3.1 目录结构

```
RainyPiano/
├── docs/
│   └── PRD.md
├── public/
│   └── samples/              # 钢琴采样音频文件 (mp3/ogg)
├── src/
│   ├── engine/               # 游戏引擎（纯 TS，不依赖 React）
│   │   ├── GameEngine.ts     # 主引擎：初始化、启动、暂停、销毁
│   │   ├── GameLoop.ts       # requestAnimationFrame 循环
│   │   ├── Clock.ts          # BPM 时钟，beat 到像素的映射
│   │   ├── RaindropManager.ts# 雨滴对象池管理（生成、回收、状态更新）
│   │   └── JudgmentSystem.ts # 按键判定（时间窗口、长按检测、评分）
│   ├── audio/
│   │   ├── AudioEngine.ts    # 音频总控（初始化上下文、用户手势解锁）
│   │   ├── PianoSampler.ts   # Tone.js Sampler 封装，加载钢琴采样
│   │   └── SustainController.ts # 长按延音控制
│   ├── input/
│   │   ├── KeyboardManager.ts# keydown/keyup 监听，防重复触发
│   │   └── keyMappings.ts    # 三行键盘 -> 三个八度的映射表
│   ├── renderer/
│   │   ├── CanvasRenderer.ts # Canvas 主渲染器（清屏、分层绘制）
│   │   ├── RaindropRenderer.ts # 蝌蚪状雨滴绘制（含简谱数字）
│   │   ├── TrackRenderer.ts  # 音轨/轨道线绘制
│   │   ├── PianoBarRenderer.ts # 底部虚拟琴键条
│   │   └── BackgroundRenderer.ts # 天空背景 + 雨丝粒子
│   ├── score/
│   │   ├── ScoreParser.ts    # JSON 乐谱 -> 内部 Note 数据结构
│   │   ├── ScoreLoader.ts    # 异步加载乐谱文件
│   │   └── types.ts          # Note, Score, SongMeta 类型定义
│   ├── music/
│   │   └── transpose.ts      # 调号转换（1=C -> 1=G 等）
│   ├── store/
│   │   └── gameStore.ts      # Zustand：游戏状态（分数、连击、进度等）
│   ├── ui/
│   │   ├── App.tsx
│   │   ├── pages/
│   │   │   ├── HomePage.tsx      # 首页/歌曲选择
│   │   │   └── PlayPage.tsx      # 演奏页面
│   │   ├── components/
│   │   │   ├── GameCanvas.tsx    # Canvas 容器，桥接 React 与引擎
│   │   │   ├── HUD.tsx           # 分数/连击/进度 叠加层
│   │   │   ├── SongCard.tsx      # 歌曲选择卡片
│   │   │   └── KeySignatureSelector.tsx # 调号选择器
│   │   └── hooks/
│   │       ├── useGameEngine.ts  # 引擎生命周期 hook
│   │       └── useKeyboard.ts    # 键盘事件 hook
│   ├── config/
│   │   └── constants.ts      # 落速、判定窗口、颜色等常量
│   ├── types/
│   │   └── index.ts          # 全局类型定义
│   ├── main.tsx
│   └── index.css
├── songs/                    # 乐谱 JSON 文件
│   └── little-star.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

### 3.2 乐谱数据格式 (JSON)

```json
{
  "meta": {
    "title": "小星星",
    "artist": "莫扎特",
    "bpm": 120,
    "key": "C",
    "timeSignature": [4, 4]
  },
  "notes": [
    { "pitch": "1",  "beat": 0, "duration": 1 },
    { "pitch": "1",  "beat": 1, "duration": 1 },
    { "pitch": "5",  "beat": 2, "duration": 1 },
    { "pitch": "5",  "beat": 3, "duration": 1 },
    { "pitch": "6",  "beat": 4, "duration": 1 },
    { "pitch": "6",  "beat": 5, "duration": 1 },
    { "pitch": "5",  "beat": 6, "duration": 2 },
    { "pitch": "0",  "beat": 8, "duration": 1 }
  ]
}
```

- `pitch`: `"1"`-`"7"` 中央音阶，`"1."`-`"7."` 高音（上加点），`".1"`-`".7"` 低音（下加点），`"0"` 休止符
- `beat`: 该音符在乐曲中的起始拍位置（基于 BPM 换算为时间）
- `duration`: 持续拍数（1=四分音符，2=二分音符，4=全音符，0.5=八分音符）

### 3.3 键盘映射表

```typescript
// keyMappings.ts
export const KEY_TO_NOTE: Record<string, { degree: number; octaveOffset: number }> = {
  // 低音区 (数字行) - 深蓝色
  '1': { degree: 1, octaveOffset: -1 },
  '2': { degree: 2, octaveOffset: -1 },
  '3': { degree: 3, octaveOffset: -1 },
  '4': { degree: 4, octaveOffset: -1 },
  '5': { degree: 5, octaveOffset: -1 },
  '6': { degree: 6, octaveOffset: -1 },
  '7': { degree: 7, octaveOffset: -1 },
  // 中央音阶 (QWERTY行) - 翠绿色
  'q': { degree: 1, octaveOffset: 0 },
  'w': { degree: 2, octaveOffset: 0 },
  'e': { degree: 3, octaveOffset: 0 },
  'r': { degree: 4, octaveOffset: 0 },
  't': { degree: 5, octaveOffset: 0 },
  'y': { degree: 6, octaveOffset: 0 },
  'u': { degree: 7, octaveOffset: 0 },
  // 高音区 (ASDF行) - 亮橙色
  'a': { degree: 1, octaveOffset: 1 },
  's': { degree: 2, octaveOffset: 1 },
  'd': { degree: 3, octaveOffset: 1 },
  'f': { degree: 4, octaveOffset: 1 },
  'g': { degree: 5, octaveOffset: 1 },
  'h': { degree: 6, octaveOffset: 1 },
  'j': { degree: 7, octaveOffset: 1 },
};
```

### 3.4 关键数据流

```mermaid
sequenceDiagram
    participant User as 用户键盘
    participant KM as KeyboardManager
    participant JS as JudgmentSystem
    participant RM as RaindropManager
    participant AE as AudioEngine
    participant CR as CanvasRenderer

    Note over RM: 每帧更新雨滴位置
    RM->>CR: 提供活跃雨滴列表
    CR->>CR: 绘制雨滴 + 琴键 + 背景

    User->>KM: keydown 事件
    KM->>JS: 传递按键 + 时间戳
    JS->>RM: 查询该轨道上判定区内的雨滴
    RM-->>JS: 返回匹配的雨滴
    JS->>AE: 触发对应音符播放
    AE->>AE: Tone.js Sampler 播放采样
    JS->>CR: 触发命中视觉反馈

    User->>KM: keyup 事件
    KM->>JS: 传递释放 + 时间戳
    JS->>AE: 停止延音（长按判定）
```



### 3.5 核心算法要点

- **时间轴映射**: `pixelY = canvasHeight - (note.beatTime - currentTime) * fallSpeed`，雨滴从上方下落
- **判定窗口**: 以雨滴到达琴键的理想时刻为中心，前后各 `JUDGE_WINDOW_MS`（建议 150ms）为有效判定范围
- **长按判定**: 记录 keydown 时间戳，keyup 时计算持续时间，与音符 duration 对比，覆盖 >= 80% 即判定为"完美长按"
- **调号转换**: 简谱 degree (1-7) 先映射到 C 大调音程 [0,2,4,5,7,9,11]，再加上调号偏移量得到 MIDI 音高

---

## 四、分阶段开发计划

### Phase 1: 项目基础搭建 (第 1 周)

- 初始化 Vite + React + TypeScript + Tailwind 项目
- 搭建目录结构
- 实现 Canvas 基础渲染循环 (`GameLoop`, `CanvasRenderer`)
- 实现天空渐变背景 + 雨丝粒子效果
- 实现底部虚拟琴键条静态渲染

### Phase 2: 雨滴系统 (第 2 周)

- 定义乐谱 JSON 格式和 TypeScript 类型
- 实现 `ScoreParser` 和 `ScoreLoader`
- 实现 `RaindropManager`（生成、下落、对象池回收）
- 实现 `RaindropRenderer`（蝌蚪形态、简谱数字、三色区分、长短雨滴）
- 实现 `Clock` BPM 时间同步

### Phase 3: 输入与音频 (第 3 周)

- 实现 `KeyboardManager`（keydown/keyup，防重复）
- 实现键盘三行映射配置
- 集成 Tone.js，实现 `PianoSampler` 加载钢琴采样
- 实现 `AudioEngine` 音频总控和用户手势解锁
- 实现按键即时发声（自由弹奏模式）

### Phase 4: 判定系统 (第 4 周)

- 实现 `JudgmentSystem` 时间窗口判定
- 实现长按检测与 `SustainController`
- 实现命中视觉反馈（琴键高亮、雨滴消散动画）
- 实现休止符（透明间隙雨滴）
- 实现评分/连击系统 (`gameStore`)

### Phase 5: UI 与交互 (第 5 周)

- 实现 `HomePage` 歌曲选择界面
- 实现 `PlayPage` 演奏界面完整流程（倒计时 -> 演奏 -> 结算）
- 实现 `HUD` 叠加层（分数、连击、进度条）
- 实现调号选择器 (`KeySignatureSelector`)
- 实现 `transpose.ts` 调号转换逻辑
- 制作 2-3 首内置示例曲目

### Phase 6: 优化与打磨 (第 6 周)

- 音频延迟优化（预加载、AudioContext resume 策略）
- Canvas 渲染性能优化（脏矩形、对象池）
- 窗口自适应/响应式布局
- 视觉打磨（雨滴拖尾、水花溅射、按键波纹）
- 键盘提示引导（新手教程）

### Phase 7: 扩展功能 (第 7-8 周，可选)

- 录制与回放功能
- 导出"雨滴序列文件"分享
- 多皮肤系统（默认/惊悚主题）
- 更多歌曲库

---

## 五、关键技术风险与应对

- **音频延迟**: Web Audio API 在首次播放时需用户手势激活 AudioContext。方案：在首页设置"点击开始"按钮触发 `Tone.start()`
- **键盘冲突**: 部分键盘存在按键冲突（Ghost Key），无法同时检测超过 3-4 个按键。方案：优先保证常用组合可用，文档提示用户使用支持 N-Key Rollover 的键盘
- **采样文件体积**: 高质量钢琴采样可能较大。方案：按需加载（仅加载当前调号涉及的音高），使用 mp3/ogg 压缩格式
- **帧率稳定性**: requestAnimationFrame 在标签页不可见时暂停。方案：检测 visibilitychange 事件自动暂停游戏

