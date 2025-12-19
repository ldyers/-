
import React, { useState, useEffect } from 'react';
import { Settings, Trophy, Users, History, PlayCircle, Trash2 } from 'lucide-react';
import { loadState, saveState, clearState } from './store';
import { AppState, Participant, Prize, Winner, ReservedWinner } from './types';
import DrawPage from './components/DrawPage';
import AdminPage from './components/AdminPage';
import HistoryPage from './components/HistoryPage';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'draw' | 'admin' | 'history'>('draw');
  const [state, setState] = useState<AppState>(loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const updateState = (newState: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...newState }));
  };

  const resetAll = () => {
    if (confirm('确定要清除所有抽奖数据和配置吗？')) {
      clearState();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-black text-white relative">
      {/* 顶部导航 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/50 backdrop-blur-md border-b border-white/10 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-yellow-500 p-2 rounded-lg rotate-12">
            <Trophy className="text-black" size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter bg-gradient-to-r from-yellow-400 to-amber-600 bg-clip-text text-transparent">
            MAGIC DRAW <span className="text-sm font-light text-white/50 ml-2">2025</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-full border border-white/10">
          <button 
            onClick={() => setActiveTab('draw')}
            className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${activeTab === 'draw' ? 'bg-yellow-500 text-black shadow-lg' : 'hover:bg-white/10'}`}
          >
            <PlayCircle size={18} />
            <span className="font-medium">抽奖现场</span>
          </button>
          <button 
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${activeTab === 'admin' ? 'bg-yellow-500 text-black shadow-lg' : 'hover:bg-white/10'}`}
          >
            <Settings size={18} />
            <span className="font-medium">后台管理</span>
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-6 py-2 rounded-full transition-all ${activeTab === 'history' ? 'bg-yellow-500 text-black shadow-lg' : 'hover:bg-white/10'}`}
          >
            <History size={18} />
            <span className="font-medium">中奖记录</span>
          </button>
        </div>

        <button 
          onClick={resetAll}
          className="text-red-500/50 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-500/10"
          title="清除数据"
        >
          <Trash2 size={20} />
        </button>
      </nav>

      {/* 主体内容 */}
      <main className="flex-1 pt-24 pb-12">
        {activeTab === 'draw' && (
          <DrawPage state={state} updateState={updateState} />
        )}
        {activeTab === 'admin' && (
          <AdminPage state={state} updateState={updateState} />
        )}
        {activeTab === 'history' && (
          <HistoryPage winners={state.winners} />
        )}
      </main>

      {/* 背景装饰 */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(255,215,0,0.05)_0%,_transparent_70%)]" />
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-yellow-600/10 rounded-full blur-[120px]" />
      </div>
    </div>
  );
};

export default App;
