import React, { useState, useEffect } from 'react';
import { DailyReflection } from '../types';
import { getAllReflections } from '../services/storage';
import { Lotus, Activity, Calendar } from './Icons';

type TimeRange = 'week' | 'month' | 'year';

interface StatsProps {
    onClose: () => void;
}

const Statistics: React.FC<StatsProps> = ({ onClose }) => {
  const [range, setRange] = useState<TimeRange>('week');
  const [stats, setStats] = useState({
    meditationTotal: 0,
    yogaTotal: 0,
    daysRecorded: 0,
    meditationAvg: 0,
    yogaAvg: 0
  });

  useEffect(() => {
    calculateStats();
  }, [range]);

  const calculateStats = () => {
    const allData = getAllReflections();
    const now = new Date();
    
    // Filter functions
    const filterFn = (item: DailyReflection) => {
      const itemDate = new Date(item.date);
      if (range === 'week') {
         // Current week (Monday start)
         const day = now.getDay() || 7; 
         if (day !== 1) now.setHours(-24 * (day - 1)); 
         // Reset to start of week (roughly, for simple logic we can check if it's within last 7 days or same ISO week)
         // Let's use simple "Last 7 days" + Today logic for robustness or strictly Same Week.
         // Let's do: Is within the current week's range?
         const startOfWeek = new Date(now);
         startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Monday
         startOfWeek.setHours(0,0,0,0);
         return itemDate >= startOfWeek;
      } else if (range === 'month') {
         return itemDate.getMonth() === now.getMonth() && itemDate.getFullYear() === now.getFullYear();
      } else {
         return itemDate.getFullYear() === now.getFullYear();
      }
    };

    const filtered = allData.filter(filterFn);

    let medTotal = 0;
    let yogaTotal = 0;
    let daysWithActivity = 0;

    filtered.forEach(d => {
        const m = parseInt(d.meditationDuration || '0', 10);
        const y = parseInt(d.yogaDuration || '0', 10);
        
        medTotal += isNaN(m) ? 0 : m;
        yogaTotal += isNaN(y) ? 0 : y;

        if (m > 0 || y > 0) daysWithActivity++;
    });

    setStats({
        meditationTotal: medTotal,
        yogaTotal: yogaTotal,
        daysRecorded: filtered.length, // Total days entry exists
        meditationAvg: filtered.length ? Math.round(medTotal / filtered.length) : 0,
        yogaAvg: filtered.length ? Math.round(yogaTotal / filtered.length) : 0
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#f5f5f4] overflow-y-auto animate-in slide-in-from-right duration-300">
       {/* Header */}
       <header className="sticky top-0 bg-paper/95 backdrop-blur border-b border-stone-200 px-4 py-4 flex items-center justify-between">
            <h2 className="text-xl font-serif font-bold text-ink">修行统计</h2>
            <button onClick={onClose} className="p-2 text-stone-500 hover:bg-stone-100 rounded-full">
                <span className="text-sm font-medium">关闭</span>
            </button>
       </header>

       <div className="max-w-lg mx-auto p-4 space-y-6">
           
           {/* Segmented Control */}
           <div className="flex bg-stone-200 p-1 rounded-xl">
               {(['week', 'month', 'year'] as TimeRange[]).map((r) => (
                   <button
                     key={r}
                     onClick={() => setRange(r)}
                     className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${range === r ? 'bg-white text-emerald-600 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
                   >
                       {r === 'week' ? '本周' : r === 'month' ? '本月' : '今年'}
                   </button>
               ))}
           </div>

           {/* Summary Cards */}
           <div className="grid grid-cols-2 gap-4">
               {/* Meditation Card */}
               <div className="col-span-1 bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex flex-col gap-4">
                    <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Lotus className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-stone-500 text-xs font-medium uppercase">冥想时长</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-ink">{stats.meditationTotal}</span>
                            <span className="text-xs text-stone-400">分钟</span>
                        </div>
                    </div>
                    <div className="pt-3 border-t border-stone-100">
                        <p className="text-xs text-stone-400">平均: {stats.meditationAvg} 分钟/天</p>
                    </div>
               </div>

               {/* Yoga Card */}
               <div className="col-span-1 bg-white p-5 rounded-2xl shadow-sm border border-emerald-100 flex flex-col gap-4">
                    <div className="w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                        <Activity className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-stone-500 text-xs font-medium uppercase">瑜伽时长</p>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-ink">{stats.yogaTotal}</span>
                            <span className="text-xs text-stone-400">分钟</span>
                        </div>
                    </div>
                    <div className="pt-3 border-t border-stone-100">
                         <p className="text-xs text-stone-400">平均: {stats.yogaAvg} 分钟/天</p>
                    </div>
               </div>
           </div>

           {/* Generic Stats */}
           <div className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                        <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="text-sm font-bold text-ink">记录天数</p>
                        <p className="text-xs text-stone-400">在此期间</p>
                    </div>
                </div>
                <div className="text-xl font-bold text-emerald-600">
                    {stats.daysRecorded} <span className="text-sm font-normal text-stone-400">天</span>
                </div>
           </div>

           <div className="text-center pt-8 pb-4">
               <p className="text-xs text-stone-300 italic">"坚持本身就是一种强大的铭印"</p>
           </div>
       </div>
    </div>
  );
};

export default Statistics;