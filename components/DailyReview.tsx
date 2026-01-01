
import React, { useState, useEffect } from 'react';
import { DailyReflection, DailyChecklist } from '../types';
import { Coffee, Flower, Lotus, Activity, Check } from './Icons';

interface DailyReviewProps {
  reflection: DailyReflection;
  onSave: (reflection: DailyReflection) => void;
  isOpen: boolean;
  toggleOpen: () => void;
}

// Config with specific color themes for each practice
const CHECKLIST_CONFIG: { key: keyof DailyChecklist; label: string; theme: string }[] = [
    { key: 'penStory', label: '笔的故事', theme: 'amber' },
    { key: 'fourAwarenesses', label: '四觉知', theme: 'sky' },
    { key: 'consciousnessSelfie', label: '意识自拍', theme: 'violet' },
    { key: 'miniFourSteps', label: 'mini四步骤', theme: 'emerald' },
    { key: 'toothbrushMeditation', label: '刷牙冥想', theme: 'cyan' },
    { key: 'gratitudeJournal', label: '感恩日记', theme: 'rose' },
    { key: 'successJournal', label: '成功日记', theme: 'orange' },
    { key: 'encourageOthers', label: '鼓励他人', theme: 'indigo' },
];

// Helper to generate dynamic classes based on theme
const getThemeClasses = (theme: string, isChecked: boolean) => {
    // Explicit mapping ensures Tailwind generates these classes correctly
    const map: Record<string, string> = {
        amber: isChecked ? 'bg-amber-100 border-amber-300 text-amber-900' : 'bg-amber-50/60 border-amber-100 text-amber-800/70 hover:bg-amber-100/80',
        sky: isChecked ? 'bg-sky-100 border-sky-300 text-sky-900' : 'bg-sky-50/60 border-sky-100 text-sky-800/70 hover:bg-sky-100/80',
        violet: isChecked ? 'bg-violet-100 border-violet-300 text-violet-900' : 'bg-violet-50/60 border-violet-100 text-violet-800/70 hover:bg-violet-100/80',
        emerald: isChecked ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : 'bg-emerald-50/60 border-emerald-100 text-emerald-800/70 hover:bg-emerald-100/80',
        cyan: isChecked ? 'bg-cyan-100 border-cyan-300 text-cyan-900' : 'bg-cyan-50/60 border-cyan-100 text-cyan-800/70 hover:bg-cyan-100/80',
        rose: isChecked ? 'bg-rose-100 border-rose-300 text-rose-900' : 'bg-rose-50/60 border-rose-100 text-rose-800/70 hover:bg-rose-100/80',
        orange: isChecked ? 'bg-orange-100 border-orange-300 text-orange-900' : 'bg-orange-50/60 border-orange-100 text-orange-800/70 hover:bg-orange-100/80',
        indigo: isChecked ? 'bg-indigo-100 border-indigo-300 text-indigo-900' : 'bg-indigo-50/60 border-indigo-100 text-indigo-800/70 hover:bg-indigo-100/80',
    };
    return map[theme] || map['emerald'];
};

const getIconClasses = (theme: string, isChecked: boolean) => {
     const map: Record<string, string> = {
        amber: isChecked ? 'bg-amber-500 border-amber-500' : 'bg-white border-amber-200',
        sky: isChecked ? 'bg-sky-500 border-sky-500' : 'bg-white border-sky-200',
        violet: isChecked ? 'bg-violet-500 border-violet-500' : 'bg-white border-violet-200',
        emerald: isChecked ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-emerald-200',
        cyan: isChecked ? 'bg-cyan-500 border-cyan-500' : 'bg-white border-cyan-200',
        rose: isChecked ? 'bg-rose-500 border-rose-500' : 'bg-white border-rose-200',
        orange: isChecked ? 'bg-orange-500 border-orange-500' : 'bg-white border-orange-200',
        indigo: isChecked ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-indigo-200',
     };
     return map[theme] || 'bg-white border-gray-200';
}

const DailyReview: React.FC<DailyReviewProps> = ({ reflection, onSave, isOpen, toggleOpen }) => {
  const [data, setData] = useState<DailyReflection>(reflection);

  useEffect(() => {
    setData(reflection);
  }, [reflection]);

  const handleChange = (field: keyof DailyReflection, value: any, index?: number) => {
    const newData = { ...data };
    
    if (field === 'bestThings' && typeof index === 'number') {
      const newList = [...data.bestThings];
      newList[index] = value;
      newData.bestThings = newList;
    } else if (field === 'improvements' && typeof index === 'number') {
      const newList = [...data.improvements];
      newList[index] = value;
      newData.improvements = newList;
    } else if (field === 'coffeeMeditation' || field === 'meditationDuration' || field === 'meditationNotes' || field === 'yogaDuration') {
      // @ts-ignore
      newData[field] = value;
    }

    setData(newData);
  };

  const toggleChecklist = (key: keyof DailyChecklist) => {
      const newData = { ...data };
      if (!newData.dailyChecklist) {
          // Fallback if data structure is old
           newData.dailyChecklist = {
              penStory: false,
              fourAwarenesses: false,
              consciousnessSelfie: false,
              miniFourSteps: false,
              toothbrushMeditation: false,
              gratitudeJournal: false,
              successJournal: false,
              encourageOthers: false
           };
      }
      newData.dailyChecklist[key] = !newData.dailyChecklist[key];
      setData(newData);
      onSave(newData); // Save immediately on toggle
  };

  const handleBlur = () => {
    onSave(data);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden mb-24 transition-all duration-500 ease-in-out">
      <button 
        onClick={toggleOpen}
        className="w-full p-5 flex items-center justify-between bg-gradient-to-r from-stone-50 to-white active:bg-stone-100"
      >
        <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-full text-yellow-700">
                <Coffee className="w-6 h-6" />
            </div>
            <div className="text-left">
                <h3 className="font-serif font-bold text-lg text-ink">每日功课 & 咖啡冥想</h3>
                <p className="text-xs text-gray-500">Day Review & Practice</p>
            </div>
        </div>
        <div className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9L12 15L18 9" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </button>

      {isOpen && (
        <div className="p-6 space-y-8 animate-in slide-in-from-top-4 duration-300">
          
          {/* Daily Practice */}
          <div className="space-y-4">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">每日功课 / Daily Practice</h4>
              
              {/* Checklist Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                  {CHECKLIST_CONFIG.map((item) => {
                      const isChecked = data.dailyChecklist?.[item.key] || false;
                      const themeClasses = getThemeClasses(item.theme, isChecked);
                      const iconClasses = getIconClasses(item.theme, isChecked);

                      return (
                          <button
                              key={item.key}
                              onClick={() => toggleChecklist(item.key)}
                              className={`
                                  flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 shadow-sm
                                  ${themeClasses}
                              `}
                          >
                              <div className={`
                                  w-5 h-5 rounded-full border flex items-center justify-center transition-colors flex-shrink-0
                                  ${iconClasses}
                              `}>
                                  {isChecked && <Check className="w-3 h-3 text-white" />}
                              </div>
                              <span className="text-sm font-medium text-left leading-tight">{item.label}</span>
                          </button>
                      );
                  })}
              </div>

              {/* Meditation & Yoga Block */}
              <div className="grid grid-cols-2 gap-4">
                 {/* Meditation */}
                 <div className="col-span-2 sm:col-span-1 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-indigo-700">
                           <Lotus className="w-5 h-5" />
                           <h4 className="font-semibold text-sm">冥想 (Meditation)</h4>
                        </div>
                        <div className="flex items-center gap-1">
                           <input
                             type="number"
                             value={data.meditationDuration}
                             onChange={(e) => handleChange('meditationDuration', e.target.value)}
                             onBlur={handleBlur}
                             placeholder="0"
                             className="w-12 text-center bg-white border border-indigo-200 rounded-lg py-1 text-sm focus:ring-2 focus:ring-indigo-200 outline-none"
                           />
                           <span className="text-xs text-gray-500">min</span>
                        </div>
                    </div>
                    <textarea
                       value={data.meditationNotes}
                       onChange={(e) => handleChange('meditationNotes', e.target.value)}
                       onBlur={handleBlur}
                       placeholder="简短感受 (Feeling)..."
                       className="w-full bg-white/50 border border-indigo-100 rounded p-2 text-sm focus:bg-white outline-none transition-colors placeholder-indigo-300/70 resize-none h-16"
                    />
                 </div>

                 {/* Yoga */}
                 <div className="col-span-2 sm:col-span-1 bg-rose-50/50 p-4 rounded-xl border border-rose-100 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-rose-700">
                           <Activity className="w-5 h-5" />
                           <h4 className="font-semibold text-sm">瑜伽 (Yoga)</h4>
                        </div>
                         <div className="flex items-center gap-1">
                           <input
                             type="number"
                             value={data.yogaDuration}
                             onChange={(e) => handleChange('yogaDuration', e.target.value)}
                             onBlur={handleBlur}
                             placeholder="0"
                             className="w-12 text-center bg-white border border-rose-200 rounded-lg py-1 text-sm focus:ring-2 focus:ring-rose-200 outline-none"
                           />
                           <span className="text-xs text-gray-500">min</span>
                        </div>
                    </div>
                     <div className="flex-1 flex items-center justify-center">
                        <p className="text-xs text-rose-300 italic text-center">保持觉知，身心合一</p>
                     </div>
                 </div>
              </div>
          </div>

          <hr className="border-gray-100" />

          {/* Best 3 Things */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-emerald-600">
              <Flower className="w-5 h-5" />
              <h4 className="font-semibold">今天做得最好的三件事 (3 Good Things)</h4>
            </div>
            <div className="space-y-3 pl-2 border-l-2 border-emerald-100">
              {[0, 1, 2].map((i) => (
                <input
                  key={`best-${i}`}
                  type="text"
                  value={data.bestThings[i]}
                  onChange={(e) => handleChange('bestThings', e.target.value, i)}
                  onBlur={handleBlur}
                  placeholder={`${i + 1}. ...`}
                  className="w-full bg-transparent border-b border-gray-200 py-2 text-sm focus:border-emerald-400 focus:bg-emerald-50/30 outline-none transition-all"
                />
              ))}
            </div>
          </div>

          {/* Improve 3 Things */}
          <div>
            <div className="flex items-center gap-2 mb-3 text-orange-600">
              <Flower className="w-5 h-5" />
              <h4 className="font-semibold">今天最值得改进的事 (3 Improvements)</h4>
            </div>
            <div className="space-y-3 pl-2 border-l-2 border-orange-100">
              {[0, 1, 2].map((i) => (
                <input
                  key={`improve-${i}`}
                  type="text"
                  value={data.improvements[i]}
                  onChange={(e) => handleChange('improvements', e.target.value, i)}
                  onBlur={handleBlur}
                  placeholder={`${i + 1}. ...`}
                  className="w-full bg-transparent border-b border-gray-200 py-2 text-sm focus:border-orange-400 focus:bg-orange-50/30 outline-none transition-all"
                />
              ))}
            </div>
          </div>

          {/* Coffee Meditation */}
          <div className="bg-yellow-50/50 p-4 rounded-xl border border-yellow-100">
            <h4 className="font-serif font-bold text-ink mb-2">今日体会 / 咖啡冥想</h4>
            <p className="text-xs text-gray-500 mb-3 leading-relaxed">
              带着喜悦入睡，回想今天种下的好种子，让它们在潜意识中发芽。
            </p>
            <textarea
              value={data.coffeeMeditation}
              onChange={(e) => handleChange('coffeeMeditation', e.target.value)}
              onBlur={handleBlur}
              placeholder="写下你今天的喜悦和感悟..."
              className="w-full bg-white/50 p-3 rounded-lg border border-yellow-200 focus:ring-2 focus:ring-yellow-200 outline-none h-32 text-sm leading-relaxed"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default DailyReview;
