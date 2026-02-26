import React from 'react';
import { useGameStore } from '../../store/gameStore';

interface TutorialStep {
  step: number;
  title: string;
  text: string;
  highlight?: string;
}

const STEPS: TutorialStep[] = [
  {
    step: 0,
    title: '欢迎来到你的小农场！🌾',
    text: '这是你的农场。先选择一种种子，然后点击地块开始种植吧！',
    highlight: '先在下方选择"小麦"或"胡萝卜"，再点击地块种植。',
  },
  {
    step: 1,
    title: '等待作物成熟 🌱',
    text: '种子已经种下！小麦只需 2 分钟就能收割，胡萝卜需要 5 分钟。\n\n等作物成熟后，点击地块收割即可。',
  },
  {
    step: 2,
    title: '收割成功！现在出售吧 💰',
    text: '你已经收获了第一批作物！去仓库把它们卖出去，换成金币。\n\n点击底部的"仓库"按钮。',
  },
  {
    step: 3,
    title: '完成！开始你的农场之旅 🎉',
    text: '做得很好！\n\n• 完成订单可以获得声望，积累声望会升级\n• 升级到 Lv5 可以解锁磨坊，把小麦变成价值 3 倍的面粉！\n• 游戏会自动保存，离开后作物继续生长',
  },
];

export default function TutorialOverlay() {
  const { tutorialStep, advanceTutorial } = useGameStore(s => ({
    tutorialStep: s.player.tutorialStep,
    advanceTutorial: s.advanceTutorial,
  }));

  const stepData = STEPS.find(s => s.step === tutorialStep);
  if (!stepData || tutorialStep < 0) return null;

  const isLast = tutorialStep === STEPS.length - 1;

  return (
    <div className="fixed inset-x-0 top-0 z-40 px-4 pt-4 pointer-events-none">
      <div className="bg-gray-900/95 border border-yellow-500/60 rounded-2xl shadow-2xl p-4 max-w-md mx-auto pointer-events-auto">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-bold text-yellow-400 text-sm">{stepData.title}</h3>
          <span className="text-xs text-gray-500">{tutorialStep + 1}/{STEPS.length}</span>
        </div>
        <p className="text-sm text-gray-200 whitespace-pre-line leading-relaxed mb-3">
          {stepData.text}
        </p>
        {stepData.highlight && (
          <p className="text-xs text-yellow-300 bg-yellow-900/30 rounded-lg px-3 py-2 mb-3">
            👆 {stepData.highlight}
          </p>
        )}
        <div className="flex items-center gap-2">
          <div className="flex gap-1 flex-1">
            {STEPS.map(s => (
              <div
                key={s.step}
                className={`h-1 flex-1 rounded-full ${s.step <= tutorialStep ? 'bg-yellow-500' : 'bg-gray-700'}`}
              />
            ))}
          </div>
          {(tutorialStep === 2 || isLast) && (
            <button
              onClick={advanceTutorial}
              className="px-3 py-1 bg-yellow-500 hover:bg-yellow-400 text-gray-900 text-xs font-bold rounded-lg"
            >
              {isLast ? '开始游戏！' : '我知道了'}
            </button>
          )}
          {tutorialStep === 3 && (
            <button
              onClick={() => useGameStore.getState().advanceTutorial()}
              className="text-xs text-gray-500 hover:text-gray-400"
            >
              跳过引导
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
