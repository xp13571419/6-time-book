
import React, { useState, useEffect } from 'react';
import { Goal, GoalType } from '../types';
import { getGoals, addGoal, completeGoal, deleteGoal } from '../services/storage';
import { Flag, Trophy, Target, XMark, Check } from './Icons';

interface GoalManagerProps {
    onClose: () => void;
    onGoalsChange: () => void;
}

const GoalManager: React.FC<GoalManagerProps> = ({ onClose, onGoalsChange }) => {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [tab, setTab] = useState<'active' | 'achieved'>('active');
    const [newShortGoal, setNewShortGoal] = useState('');
    const [newLongGoal, setNewLongGoal] = useState('');

    useEffect(() => {
        setGoals(getGoals());
    }, []);

    const handleAddGoal = (content: string, type: GoalType) => {
        if (!content.trim()) return;
        const updated = addGoal(content, type);
        setGoals(updated);
        onGoalsChange();
        if (type === 'short') setNewShortGoal('');
        else setNewLongGoal('');
    };

    const handleComplete = (id: string) => {
        // Optimistic UI update could go here, but let's just reload
        const updated = completeGoal(id);
        setGoals(updated);
        onGoalsChange();
    };

    const handleDelete = (id: string) => {
        if (confirm('确定要删除这个目标吗？')) {
            const updated = deleteGoal(id);
            setGoals(updated);
            onGoalsChange();
        }
    };

    const activeShort = goals.filter(g => g.type === 'short' && !g.isCompleted);
    const activeLong = goals.filter(g => g.type === 'long' && !g.isCompleted);
    const achieved = goals.filter(g => g.isCompleted).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-[#fdfbf7] w-full max-w-lg h-[90vh] sm:h-auto sm:max-h-[85vh] sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden">
                
                {/* Header */}
                <div className="bg-white border-b border-stone-100 p-4 flex items-center justify-between sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                         <div className="p-2 bg-amber-50 rounded-full text-amber-600">
                             <Target className="w-5 h-5" />
                         </div>
                         <h2 className="text-lg font-serif font-bold text-ink">愿景与目标</h2>
                    </div>
                    <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-50">
                        <XMark className="w-6 h-6" />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex p-2 bg-stone-50 gap-2 border-b border-stone-100">
                    <button 
                        onClick={() => setTab('active')}
                        className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${tab === 'active' ? 'bg-white shadow-sm text-ink' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                        进行中
                    </button>
                    <button 
                        onClick={() => setTab('achieved')}
                        className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${tab === 'achieved' ? 'bg-white shadow-sm text-amber-600' : 'text-stone-400 hover:text-stone-600'}`}
                    >
                        成就馆 ({achieved.length})
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-8 bg-[#fdfbf7]">
                    
                    {tab === 'active' && (
                        <>
                            {/* Short Term Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-emerald-600">
                                    <Flag className="w-5 h-5" />
                                    <h3 className="font-bold text-sm uppercase tracking-wide">短期目标 (Short-term)</h3>
                                </div>
                                <p className="text-xs text-stone-400 -mt-2">例如：减重5kg，月入1w+ (2-5个月)，伴侣</p>

                                {activeShort.length > 0 ? (
                                    activeShort.map(goal => (
                                        <div key={goal.id} className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm flex items-start justify-between group">
                                            <p className="font-serif text-lg text-ink leading-relaxed">{goal.content}</p>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleDelete(goal.id)} className="p-2 text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <XMark className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleComplete(goal.id)}
                                                    className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg hover:bg-emerald-100 transition-colors flex items-center gap-1"
                                                >
                                                    <Check className="w-3 h-3" /> 达成
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-white p-2 rounded-xl border border-stone-200 border-dashed">
                                        <input 
                                            type="text" 
                                            placeholder="设定一个新的短期目标..." 
                                            value={newShortGoal}
                                            onChange={(e) => setNewShortGoal(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddGoal(newShortGoal, 'short')}
                                            className="w-full p-2 bg-transparent outline-none placeholder-stone-300 text-ink"
                                        />
                                        {newShortGoal && (
                                            <button onClick={() => handleAddGoal(newShortGoal, 'short')} className="w-full mt-2 py-2 bg-stone-100 text-stone-600 text-xs font-bold rounded-lg hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                                                确认设定
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Long Term Section */}
                            <div className="space-y-4 pt-4 border-t border-stone-100">
                                <div className="flex items-center gap-2 text-indigo-600">
                                    <Trophy className="w-5 h-5" />
                                    <h3 className="font-bold text-sm uppercase tracking-wide">长期目标 (Long-term)</h3>
                                </div>
                                <p className="text-xs text-stone-400 -mt-2">例如：成为怎样的人（老师、教练），触碰空性</p>

                                {activeLong.length > 0 ? (
                                    activeLong.map(goal => (
                                        <div key={goal.id} className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm flex items-start justify-between group">
                                            <p className="font-serif text-lg text-ink leading-relaxed">{goal.content}</p>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleDelete(goal.id)} className="p-2 text-stone-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <XMark className="w-4 h-4" />
                                                </button>
                                                <button 
                                                    onClick={() => handleComplete(goal.id)}
                                                    className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1"
                                                >
                                                    <Check className="w-3 h-3" /> 达成
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="bg-white p-2 rounded-xl border border-stone-200 border-dashed">
                                        <input 
                                            type="text" 
                                            placeholder="设定一个新的长期愿景..." 
                                            value={newLongGoal}
                                            onChange={(e) => setNewLongGoal(e.target.value)}
                                            onKeyDown={(e) => e.key === 'Enter' && handleAddGoal(newLongGoal, 'long')}
                                            className="w-full p-2 bg-transparent outline-none placeholder-stone-300 text-ink"
                                        />
                                        {newLongGoal && (
                                            <button onClick={() => handleAddGoal(newLongGoal, 'long')} className="w-full mt-2 py-2 bg-stone-100 text-stone-600 text-xs font-bold rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                                                确认设定
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    {tab === 'achieved' && (
                        <div className="space-y-4">
                            {achieved.length === 0 ? (
                                <div className="text-center py-10 opacity-50">
                                    <Trophy className="w-12 h-12 mx-auto text-stone-300 mb-2" />
                                    <p className="text-sm text-stone-400">还没有达成记录，继续加油！</p>
                                </div>
                            ) : (
                                achieved.map(goal => (
                                    <div key={goal.id} className="bg-white p-4 rounded-xl border border-amber-100/50 shadow-sm opacity-80 flex flex-col gap-1">
                                        <div className="flex justify-between items-start">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded border ${goal.type === 'short' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                                                {goal.type === 'short' ? '短期' : '长期'}
                                            </span>
                                            <span className="text-xs text-stone-400">
                                                {goal.completedAt ? new Date(goal.completedAt).toLocaleDateString() : ''} 达成
                                            </span>
                                        </div>
                                        <p className="text-ink font-serif line-through decoration-stone-300 text-opacity-60">{goal.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default GoalManager;
