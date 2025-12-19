
import React from 'react';
import { Winner } from '../types';
import { Trophy, Clock } from 'lucide-react';

interface HistoryPageProps {
  winners: Winner[];
}

const HistoryPage: React.FC<HistoryPageProps> = ({ winners }) => {
  const sortedWinners = [...winners].sort((a, b) => b.drawTime - a.drawTime);

  return (
    <div className="max-w-5xl mx-auto px-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold flex items-center gap-3">
          <Trophy className="text-yellow-500" size={32} />
          幸运中奖榜单
        </h2>
        <div className="text-white/50 text-sm">
          累计中奖: <span className="text-yellow-500 font-bold">{winners.length}</span> 人
        </div>
      </div>

      {winners.length === 0 ? (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-20 text-center flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center text-white/10">
             <Trophy size={40} />
          </div>
          <p className="text-white/30 text-xl">尚无中奖记录，快去开启抽奖吧！</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedWinners.map((winner, idx) => (
            <div 
              key={idx} 
              className="bg-white/5 border border-white/10 p-6 rounded-2xl hover:border-yellow-500/50 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Trophy size={60} />
              </div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="text-yellow-500 font-bold mb-1 tracking-wider uppercase text-xs">{winner.prize.level}</h4>
                  <h3 className="text-xl font-bold">{winner.prize.name}</h3>
                </div>
                <div className="bg-yellow-500 text-black p-2 rounded-full">
                  <Trophy size={16} />
                </div>
              </div>
              
              <div className="flex items-end justify-between border-t border-white/10 pt-4">
                <div>
                  <p className="text-2xl font-chinese text-white font-bold">{winner.participant.name}</p>
                  <p className="text-white/40 text-sm">{winner.participant.department}</p>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-white/30">
                  <Clock size={10} />
                  {new Date(winner.drawTime).toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
