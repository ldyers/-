
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Winner, Participant, Prize } from '../types';
import { getWinnerBlessing } from '../services/geminiService';
import confetti from 'canvas-confetti';

interface DrawPageProps {
  state: AppState;
  updateState: (newState: Partial<AppState>) => void;
}

const DrawPage: React.FC<DrawPageProps> = ({ state, updateState }) => {
  const [isRolling, setIsRolling] = useState(false);
  const [currentName, setCurrentName] = useState<string>('???');
  const [currentDept, setCurrentDept] = useState<string>('');
  const [drawWinner, setDrawWinner] = useState<Winner | null>(null);
  const [blessing, setBlessing] = useState<string>('');
  const [isBlessingLoading, setIsBlessingLoading] = useState(false);
  const rollIntervalRef = useRef<number | null>(null);

  const currentPrize = state.prizes.find(p => p.id === state.currentPrizeId);

  // 获取可参与抽奖的人选（未中奖）
  const getEligibleParticipants = useCallback(() => {
    return state.participants.filter(p => !state.winners.some(w => w.participant.id === p.id));
  }, [state.participants, state.winners]);

  const startRoll = () => {
    if (isRolling || !currentPrize || currentPrize.remainingCount <= 0) {
      if (!currentPrize) alert('请先配置奖品');
      else if (currentPrize.remainingCount <= 0) alert('该奖品已抽完');
      return;
    }

    const eligible = getEligibleParticipants();
    if (eligible.length === 0) {
      alert('所有人都已经中奖了！');
      return;
    }

    setIsRolling(true);
    setDrawWinner(null);
    setBlessing('');

    rollIntervalRef.current = window.setInterval(() => {
      const randomIndex = Math.floor(Math.random() * eligible.length);
      const person = eligible[randomIndex];
      setCurrentName(person.name);
      setCurrentDept(person.department);
    }, 50);
  };

  const stopRoll = async () => {
    if (!isRolling || !currentPrize) return;
    setIsRolling(false);
    if (rollIntervalRef.current) clearInterval(rollIntervalRef.current);

    const eligible = getEligibleParticipants();
    
    // 逻辑：检查是否有预设中奖人
    const reservedForThisPrize = state.reservedWinners.filter(rw => rw.prizeId === currentPrize.id);
    let selectedParticipant: Participant | undefined;

    // 如果有预设，且预设的人还没中过奖
    const validReserved = reservedForThisPrize
      .map(rw => eligible.find(p => p.id === rw.participantId))
      .filter(Boolean) as Participant[];

    if (validReserved.length > 0) {
      // 随机选一个预设的
      selectedParticipant = validReserved[Math.floor(Math.random() * validReserved.length)];
    } else {
      // 随机选一个符合条件的
      selectedParticipant = eligible[Math.floor(Math.random() * eligible.length)];
    }

    if (selectedParticipant) {
      const newWinner: Winner = {
        participant: selectedParticipant,
        prize: currentPrize,
        drawTime: Date.now()
      };

      setDrawWinner(newWinner);
      setCurrentName(selectedParticipant.name);
      setCurrentDept(selectedParticipant.department);

      // 欢庆效果
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FFD700', '#FFA500', '#FFFFFF']
      });

      // 更新全局状态
      const newPrizes = state.prizes.map(p => 
        p.id === currentPrize.id ? { ...p, remainingCount: p.remainingCount - 1 } : p
      );
      updateState({
        winners: [...state.winners, newWinner],
        prizes: newPrizes
      });

      // 获取Gemini祝福
      setIsBlessingLoading(true);
      const msg = await getWinnerBlessing(selectedParticipant.name, selectedParticipant.department, currentPrize.name);
      setBlessing(msg);
      setIsBlessingLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 h-[calc(100vh-180px)] flex flex-col items-center justify-center relative">
      {/* 奖品展示 */}
      <div className="absolute top-0 left-0 w-full flex justify-between items-start mb-12">
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm max-w-sm">
          <p className="text-yellow-500/70 text-sm font-bold tracking-widest uppercase mb-2">正在抽取</p>
          <h2 className="text-4xl font-bold mb-4 neon-text">{currentPrize?.level || '奖项未选'} - {currentPrize?.name || '请配置'}</h2>
          <div className="flex gap-4 items-center">
            <div className="px-4 py-2 bg-yellow-500/20 rounded-lg border border-yellow-500/50">
              <span className="text-yellow-500 font-bold">剩余：{currentPrize?.remainingCount || 0}</span>
            </div>
            <div className="text-white/40 text-sm">
              共 {currentPrize?.count || 0} 名额
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {state.prizes.map(p => (
            <button
              key={p.id}
              onClick={() => updateState({ currentPrizeId: p.id })}
              className={`px-6 py-3 rounded-xl border transition-all text-left flex justify-between items-center gap-8 ${
                state.currentPrizeId === p.id 
                  ? 'bg-yellow-500 border-yellow-400 text-black shadow-lg scale-105' 
                  : 'bg-white/5 border-white/10 hover:border-white/30 text-white/70'
              }`}
            >
              <span className="font-bold">{p.level}</span>
              <span className="opacity-80 text-sm">{p.remainingCount}/{p.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 抽奖主视图 */}
      <div className="flex flex-col items-center gap-12 w-full max-w-2xl">
        <div className="relative group">
          <div className="absolute -inset-10 bg-yellow-500/20 rounded-full blur-[100px] group-hover:bg-yellow-500/30 transition-all duration-1000"></div>
          
          <div className="relative w-80 h-80 md:w-96 md:h-96 rounded-full border-4 border-yellow-500/30 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xl shadow-[0_0_60px_rgba(255,215,0,0.1)]">
            {isRolling ? (
              <div className="animate-pulse flex flex-col items-center">
                <span className="text-6xl md:text-8xl font-chinese font-bold text-yellow-500 tracking-tighter mb-4">{currentName}</span>
                <span className="text-xl md:text-2xl text-white/40">{currentDept}</span>
              </div>
            ) : drawWinner ? (
              <div className="flex flex-col items-center text-center px-8">
                <span className="text-yellow-500/70 text-sm font-bold mb-2">恭喜中奖</span>
                <span className="text-6xl md:text-8xl font-chinese font-bold text-white tracking-widest mb-4 drop-shadow-2xl">{drawWinner.participant.name}</span>
                <span className="text-xl md:text-2xl text-yellow-500/50">{drawWinner.participant.department}</span>
              </div>
            ) : (
              <div className="flex flex-col items-center opacity-30">
                <span className="text-6xl md:text-8xl font-chinese">准备</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-6 z-10">
          {!isRolling ? (
            <button
              onClick={startRoll}
              disabled={!currentPrize || currentPrize.remainingCount <= 0}
              className="px-12 py-5 bg-gradient-to-r from-yellow-400 to-amber-600 text-black rounded-full font-bold text-2xl shadow-[0_10px_40px_rgba(255,215,0,0.3)] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
            >
              开始抽奖
            </button>
          ) : (
            <button
              onClick={stopRoll}
              className="px-12 py-5 bg-white text-black rounded-full font-bold text-2xl shadow-[0_10px_40px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all"
            >
              停止
            </button>
          )}
        </div>

        {/* 智能祝福 */}
        <div className="h-20 flex items-center justify-center max-w-xl text-center">
          {isBlessingLoading ? (
            <div className="flex gap-2 items-center text-white/50 italic animate-pulse">
              <span>正在生成专属贺词...</span>
            </div>
          ) : blessing ? (
            <div className="text-xl font-medium text-yellow-200/90 italic animate-fade-in px-4">
               “ {blessing} ”
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default DrawPage;
