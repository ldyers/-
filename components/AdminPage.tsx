
import React, { useRef } from 'react';
import { AppState, Participant, Prize, ReservedWinner } from '../types';
import { Upload, Plus, Trash2, Users, Gift, Star } from 'lucide-react';

interface AdminPageProps {
  state: AppState;
  updateState: (newState: Partial<AppState>) => void;
}

const AdminPage: React.FC<AdminPageProps> = ({ state, updateState }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      // @ts-ignore
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      // @ts-ignore
      const data = XLSX.utils.sheet_to_json(ws);

      const newParticipants: Participant[] = data.map((row: any, idx: number) => ({
        id: `p-${Date.now()}-${idx}`,
        name: String(row.姓名 || row.Name || ''),
        department: String(row.部门 || row.Department || '其他'),
        phone: String(row.电话 || row.Phone || ''),
        hasWon: false
      })).filter((p: any) => p.name);

      if (newParticipants.length > 0) {
        updateState({ participants: newParticipants });
        alert(`成功导入 ${newParticipants.length} 位人员`);
      } else {
        alert('未找到有效的人员数据，请确保Excel包含“姓名”和“部门”列');
      }
    };
    reader.readAsBinaryString(file);
  };

  const addPrize = () => {
    const newPrize: Prize = {
      id: `prize-${Date.now()}`,
      name: '新奖品',
      count: 1,
      remainingCount: 1,
      level: '三等奖'
    };
    updateState({ prizes: [...state.prizes, newPrize] });
  };

  const deletePrize = (id: string) => {
    updateState({ prizes: state.prizes.filter(p => p.id !== id) });
  };

  const updatePrize = (id: string, updates: Partial<Prize>) => {
    updateState({
      prizes: state.prizes.map(p => p.id === id ? { ...p, ...updates, remainingCount: updates.count !== undefined ? updates.count : p.remainingCount } : p)
    });
  };

  const toggleReserved = (participantId: string, prizeId: string) => {
    const exists = state.reservedWinners.find(r => r.participantId === participantId && r.prizeId === prizeId);
    if (exists) {
      updateState({ reservedWinners: state.reservedWinners.filter(r => r !== exists) });
    } else {
      updateState({ reservedWinners: [...state.reservedWinners, { participantId, prizeId }] });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* 奖品配置 */}
      <section className="bg-white/5 border border-white/10 rounded-3xl p-6 h-fit">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Gift className="text-yellow-500" /> 奖品配置
          </h3>
          <button onClick={addPrize} className="p-2 bg-yellow-500 text-black rounded-lg hover:scale-105 transition-transform">
            <Plus size={20} />
          </button>
        </div>
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
          {state.prizes.length === 0 && <p className="text-white/30 text-center py-8">暂无奖品，请添加</p>}
          {state.prizes.map(prize => (
            <div key={prize.id} className="bg-white/5 p-4 rounded-xl border border-white/5 flex flex-col gap-3">
              <div className="flex justify-between items-start">
                <input 
                  value={prize.level} 
                  onChange={(e) => updatePrize(prize.id, { level: e.target.value })}
                  className="bg-transparent font-bold text-yellow-500 border-none focus:ring-0 w-24"
                />
                <button onClick={() => deletePrize(prize.id)} className="text-red-500/50 hover:text-red-500">
                  <Trash2 size={16} />
                </button>
              </div>
              <input 
                value={prize.name} 
                onChange={(e) => updatePrize(prize.id, { name: e.target.value })}
                className="bg-white/5 border border-white/10 rounded px-2 py-1 text-sm focus:border-yellow-500 outline-none"
                placeholder="奖品名称"
              />
              <div className="flex items-center gap-2 text-sm">
                <span>名额:</span>
                <input 
                  type="number"
                  min="1"
                  value={prize.count} 
                  onChange={(e) => updatePrize(prize.id, { count: parseInt(e.target.value) || 1 })}
                  className="bg-white/5 border border-white/10 rounded w-16 px-2 py-1 outline-none"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 人员管理 */}
      <section className="lg:col-span-2 bg-white/5 border border-white/10 rounded-3xl p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Users className="text-yellow-500" /> 人员名单 ({state.participants.length})
          </h3>
          <div className="flex gap-2 w-full md:w-auto">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleExcelUpload} 
              accept=".xlsx,.xls" 
              className="hidden" 
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all border border-white/10 w-full md:w-auto justify-center"
            >
              <Upload size={18} /> 导入Excel
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-white/40 text-sm border-b border-white/10">
              <tr>
                <th className="py-4 font-medium px-4">姓名</th>
                <th className="py-4 font-medium px-4">部门</th>
                <th className="py-4 font-medium px-4">内定中奖 (点击星星)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {state.participants.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-white/20">暂无人员，请导入Excel表格</td>
                </tr>
              )}
              {state.participants.map(p => (
                <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                  <td className="py-4 px-4 font-medium">{p.name}</td>
                  <td className="py-4 px-4 text-white/50">{p.department}</td>
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-2">
                      {state.prizes.map(prize => {
                        const isReserved = state.reservedWinners.some(rw => rw.participantId === p.id && rw.prizeId === prize.id);
                        return (
                          <button
                            key={prize.id}
                            onClick={() => toggleReserved(p.id, prize.id)}
                            title={prize.name}
                            className={`p-1.5 rounded-lg border transition-all ${
                              isReserved 
                                ? 'bg-yellow-500 border-yellow-400 text-black' 
                                : 'bg-white/5 border-white/10 text-white/20 hover:text-white/50'
                            }`}
                          >
                            <Star size={14} fill={isReserved ? 'currentColor' : 'none'} />
                            <span className="text-[10px] ml-1">{prize.level}</span>
                          </button>
                        );
                      })}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminPage;
