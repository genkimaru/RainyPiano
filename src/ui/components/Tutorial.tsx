interface TutorialProps {
  onClose: () => void;
}

export function Tutorial({ onClose }: TutorialProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-[#1a1a3e] rounded-2xl p-8 max-w-lg w-full mx-4 border border-white/10 shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-6">操作指南</h2>

        <div className="space-y-5">
          <div>
            <h3 className="text-amber-400 font-semibold mb-2">🎹 键盘映射</h3>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
                <div className="text-blue-400 font-medium mb-1">低音区</div>
                <div className="text-white/70 font-mono">1 2 3 4 5 6 7</div>
              </div>
              <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                <div className="text-emerald-400 font-medium mb-1">中音区</div>
                <div className="text-white/70 font-mono">Q W E R T Y U</div>
              </div>
              <div className="bg-amber-500/10 p-3 rounded-lg border border-amber-500/20">
                <div className="text-amber-400 font-medium mb-1">高音区</div>
                <div className="text-white/70 font-mono">A S D F G H J</div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-emerald-400 font-semibold mb-2">🎮 游戏规则</h3>
            <ul className="text-white/70 text-sm space-y-1.5">
              <li>• 雨滴从天空落下，到达底部琴键时按下对应按键</li>
              <li>• 长音符需要长按对应按键，覆盖 80% 以上才算完美</li>
              <li>• 时机越准确，得分越高：PERFECT {'>'} GOOD {'>'} MISS</li>
              <li>• 连续命中可积累 COMBO 连击</li>
            </ul>
          </div>

          <div>
            <h3 className="text-blue-400 font-semibold mb-2">⌨️ 快捷键</h3>
            <ul className="text-white/70 text-sm space-y-1">
              <li><span className="text-white/90 font-mono bg-white/10 px-1.5 py-0.5 rounded text-xs">Space</span> 暂停 / 继续</li>
              <li><span className="text-white/90 font-mono bg-white/10 px-1.5 py-0.5 rounded text-xs">Esc</span> 返回选歌</li>
            </ul>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-colors"
        >
          知道了
        </button>
      </div>
    </div>
  );
}
