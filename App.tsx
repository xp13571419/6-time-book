
import React, { useState, useEffect } from 'react';
import { DEFAULT_SLOTS, DayData, SlotEntry, DailyReflection, Goal } from './types';
import { getDayData, saveSlotEntry, saveReflection, getGoals } from './services/storage';
import SlotModal from './components/SlotModal';
import DailyReview from './components/DailyReview';
import Statistics from './components/Statistics';
import GoalManager from './components/GoalManager';
import AuthModal from './components/AuthModal';
import { ChevronLeft, ChevronRight, BookOpen, PlusCircle, MinusCircle, Target, Chart, Trophy, Flag, Flower, User, Cloud, LogOut } from './components/Icons';

const App = () => {
  // Date State
  const [currentDate, setCurrentDate] = useState<string>('');
  const [dayData, setDayData] = useState<DayData | null>(null);
  
  // UI State
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showGoalManager, setShowGoalManager] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Goal State
  const [activeGoals, setActiveGoals] = useState<{short?: Goal, long?: Goal}>({});
  const [achievedCount, setAchievedCount] = useState(0);

  // User State
  const [user, setUser] = useState<{email: string, id: string} | null>(null);

  useEffect(() => {
    // Check for existing user session
    const savedUser = localStorage.getItem('six_time_book_user');
    if (savedUser) {
        setUser(JSON.parse(savedUser));
    }

    // Set initial date to today YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    setCurrentDate(today);
  }, []);

  // Effect: When Date OR User changes, reload data
  useEffect(() => {
    if (currentDate) {
      loadDataForCurrentView();
    }
  }, [currentDate, user]);

  const loadDataForCurrentView = () => {
      const userId = user?.id; // If undefined, load local/guest data
      const data = getDayData(currentDate, userId);
      setDayData(data);
      refreshGoals(userId);
      setIsReviewOpen(false);
  };

  const refreshGoals = (userId?: string) => {
      const allGoals = getGoals(userId);
      setActiveGoals({
          short: allGoals.find(g => g.type === 'short' && !g.isCompleted),
          long: allGoals.find(g => g.type === 'long' && !g.isCompleted)
      });
      setAchievedCount(allGoals.filter(g => g.isCompleted).length);
  };

  // Auth Handlers
  const handleLogin = (email: string) => {
      // Simulate login - create a simple ID from email
      const fakeId = btoa(email); 
      const newUser = { email, id: fakeId };
      setUser(newUser);
      localStorage.setItem('six_time_book_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
      setUser(null);
      localStorage.removeItem('six_time_book_user');
      setShowUserMenu(false);
      // Data will auto-reload for "guest" (null user) due to useEffect
  };

  const handleDateChange = (offset: number) => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + offset);
    setCurrentDate(date.toISOString().split('T')[0]);
  };

  const handleSaveEntry = (entry: SlotEntry) => {
    if (!currentDate) return;
    saveSlotEntry(currentDate, entry, user?.id);
    setDayData(getDayData(currentDate, user?.id)); // Refresh
  };

  const handleSaveReflection = (reflection: DailyReflection) => {
    if (!currentDate) return;
    saveReflection(currentDate, reflection, user?.id);
    setDayData(getDayData(currentDate, user?.id)); // Refresh
  };

  const handleGoalChange = (val: string) => {
    if (!dayData) return;
    setDayData({
        ...dayData,
        reflection: {
            ...dayData.reflection,
            goal: val
        }
    });
  };

  const handleGoalBlur = () => {
    if (!dayData) return;
    handleSaveReflection(dayData.reflection);
  }

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', weekday: 'short' };
    return date.toLocaleDateString('zh-CN', options);
  };

  // Helper to determine seed status color with prettier styles
  const getSeedStatusColor = (entry?: SlotEntry) => {
    // Empty state: Pale Green theme (Fresh and subtle)
    if (!entry) return 'bg-white border-emerald-100/80 hover:border-emerald-300/50 hover:bg-emerald-50/30 hover:shadow-md';
    
    // Filled states: Gradients for a premium look
    if (entry.plus && !entry.minus) return 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-200 shadow-sm';
    if (!entry.plus && entry.minus) return 'bg-gradient-to-br from-rose-50/90 to-white border-rose-200 shadow-sm';
    if (entry.plus && entry.minus) return 'bg-gradient-to-br from-amber-50/90 to-white border-amber-200 shadow-sm';
    return 'bg-gradient-to-br from-sky-50/90 to-white border-sky-200 shadow-sm'; // Just text or todo
  };

  // Helper for the time bubble style
  const getBubbleStyle = (entry?: SlotEntry) => {
     if (entry) return 'bg-white border-transparent text-ink shadow-sm ring-1 ring-black/5';
     // Empty state: Pale Green background with darker green text
     return 'bg-emerald-50 text-emerald-600 border-emerald-100';
  };

  if (!dayData) return <div className="flex h-screen items-center justify-center text-gray-400">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-ink pb-10">
      
      {/* Navbar / Header */}
      <header className="sticky top-0 z-10 bg-paper/95 backdrop-blur border-b border-stone-200 shadow-sm px-4 py-3">
        <div className="flex justify-between items-center max-w-lg mx-auto relative">
          <button onClick={() => handleDateChange(-1)} className="p-2 text-stone-500 hover:bg-stone-100 rounded-full transition-colors">
            <ChevronLeft />
          </button>
          
          <div className="text-center">
            <h1 className="text-lg font-serif font-bold tracking-tight text-ink">{formatDateDisplay(currentDate)}</h1>
            <div className="flex items-center justify-center gap-1">
                <p className="text-xs text-stone-400 uppercase tracking-widest">Six Time Book</p>
                {user && <Cloud className="w-3 h-3 text-emerald-400" />}
            </div>
          </div>

          <div className="flex items-center gap-1">
             <button onClick={() => setShowStats(true)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors">
                <Chart className="w-6 h-6" />
             </button>
             
             {/* User Profile Button */}
             <div className="relative">
                 <button 
                    onClick={user ? () => setShowUserMenu(!showUserMenu) : () => setShowAuthModal(true)} 
                    className={`p-2 rounded-full transition-colors ${user ? 'text-purple-600 bg-purple-50' : 'text-stone-400 hover:bg-stone-100'}`}
                 >
                    <User className="w-6 h-6" />
                 </button>
                 
                 {/* User Dropdown */}
                 {showUserMenu && user && (
                     <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-stone-100 overflow-hidden z-20 animate-in fade-in zoom-in-50 duration-200">
                         <div className="p-3 border-b border-stone-100 bg-stone-50">
                             <p className="text-xs font-bold text-ink truncate">{user.email}</p>
                             <p className="text-[10px] text-green-600 flex items-center gap-1 mt-1">
                                 <Cloud className="w-3 h-3" /> 已同步
                             </p>
                         </div>
                         <button 
                            onClick={handleLogout}
                            className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2"
                         >
                             <LogOut className="w-4 h-4" /> 退出登录
                         </button>
                     </div>
                 )}
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 py-6 space-y-6">
        
        {/* Goal & Vision Card (Replacing the old input only card) */}
        <div 
            onClick={() => setShowGoalManager(true)}
            className="bg-white rounded-2xl shadow-sm border border-emerald-100/60 p-5 cursor-pointer relative overflow-hidden group hover:shadow-md transition-all"
        >
            {/* Background decoration */}
            <div className="absolute top-0 right-0 p-4 opacity-5">
                <Target className="w-24 h-24 text-emerald-900" />
            </div>

            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-emerald-700">
                    <Target className="w-5 h-5" />
                    <h2 className="text-sm font-bold uppercase tracking-wide">愿景与目标</h2>
                </div>
                {achievedCount > 0 && (
                    <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-full border border-amber-100 text-amber-600">
                        <Trophy className="w-3 h-3" />
                        <span className="text-[10px] font-bold">达成 {achievedCount}</span>
                    </div>
                )}
            </div>

            <div className="space-y-3 relative z-10">
                {/* Short Term Display */}
                <div className="flex items-start gap-2">
                    <div className="mt-1 text-emerald-500"><Flag className="w-4 h-4" /></div>
                    <div className="flex-1">
                        <p className="text-xs text-stone-400 uppercase font-medium">短期目标</p>
                        {activeGoals.short ? (
                            <p className="text-ink font-serif font-medium">{activeGoals.short.content}</p>
                        ) : (
                            <p className="text-stone-300 italic text-sm">点击设定短期目标...</p>
                        )}
                    </div>
                </div>
                {/* Long Term Display */}
                <div className="flex items-start gap-2">
                    <div className="mt-1 text-indigo-400"><Trophy className="w-4 h-4" /></div>
                    <div className="flex-1">
                        <p className="text-xs text-stone-400 uppercase font-medium">长期愿景</p>
                        {activeGoals.long ? (
                            <p className="text-ink font-serif font-medium">{activeGoals.long.content}</p>
                        ) : (
                            <p className="text-stone-300 italic text-sm">点击设定长期愿景...</p>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="absolute bottom-2 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-emerald-600 font-medium">
                点击管理 &gt;
            </div>
        </div>

        {/* Seed Partner Section (Updated to Pale Purple Theme) */}
        <div className="bg-purple-50/30 p-4 rounded-xl shadow-sm border border-purple-100/60 flex flex-col gap-2">
           <div className="flex items-center gap-2 text-purple-600">
               <Flower className="w-4 h-4" />
               <h2 className="text-xs font-bold uppercase tracking-wide">种子伙伴 / Seed Partner</h2>
           </div>
           <input 
             type="text" 
             value={dayData.reflection.goal}
             onChange={(e) => handleGoalChange(e.target.value)}
             onBlur={handleGoalBlur}
             placeholder="记录今天的种子伙伴及计划..."
             className="w-full bg-transparent text-lg font-serif text-ink placeholder-purple-300/60 outline-none border-b border-transparent focus:border-purple-300 transition-colors pb-1"
           />
        </div>

        {/* Quote / Intro Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-start gap-4">
          <div className="bg-stone-100 p-3 rounded-full text-stone-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900 mb-1">铭印原理</h2>
            <p className="text-xs text-gray-500 leading-relaxed italic">
              "事物都具有潜能，可以成为任何事物。现在的经历，源自过去的铭印。"
            </p>
          </div>
        </div>

        {/* Timeline Slots */}
        <div className="relative space-y-4">
            {/* Vertical Line - Pale Green */}
            <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-emerald-100/50 -z-10"></div>

            {DEFAULT_SLOTS.map((slot) => {
              const entry = dayData.entries[slot.id];
              return (
                <div key={slot.id} className="relative group">
                  <button 
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all duration-300 flex items-start gap-4 ${getSeedStatusColor(entry)}`}
                  >
                    {/* Time Bubble */}
                    <div className={`flex-shrink-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center text-xs font-bold border ${getBubbleStyle(entry)}`}>
                       <span>{slot.label}</span>
                    </div>

                    {/* Content Preview */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                         <span className="text-sm font-semibold text-gray-700">{slot.description}</span>
                         {entry && <span className="text-[10px] px-2 py-0.5 bg-white/50 rounded-full border border-black/5 text-gray-500 truncate max-w-[100px]">{entry.seedCategory}</span>}
                      </div>
                      
                      {entry ? (
                         <div className="space-y-1">
                            {entry.plus && (
                                <div className="flex items-start gap-1.5 overflow-hidden">
                                    <PlusCircle className="w-3 h-3 text-seedGreen mt-1 flex-shrink-0" />
                                    <p className="text-xs text-gray-600 truncate">{entry.plus}</p>
                                </div>
                            )}
                            {entry.minus && (
                                <div className="flex items-start gap-1.5 overflow-hidden">
                                    <MinusCircle className="w-3 h-3 text-seedRed mt-1 flex-shrink-0" />
                                    <p className="text-xs text-gray-600 truncate">{entry.minus}</p>
                                </div>
                            )}
                            {!entry.plus && !entry.minus && <p className="text-xs text-gray-400 italic">已记录</p>}
                         </div>
                      ) : (
                        <p className="text-xs text-emerald-600/50 mt-1 italic">点击记录当下的身、口、意...</p>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
        </div>

        {/* Daily Review Section */}
        <DailyReview 
          reflection={dayData.reflection}
          onSave={handleSaveReflection}
          isOpen={isReviewOpen}
          toggleOpen={() => setIsReviewOpen(!isReviewOpen)}
        />

      </main>

      {/* Modal for Editing Slot */}
      {selectedSlotId && (
        <SlotModal
          isOpen={!!selectedSlotId}
          onClose={() => setSelectedSlotId(null)}
          onSave={handleSaveEntry}
          slot={DEFAULT_SLOTS.find(s => s.id === selectedSlotId)!}
          existingEntry={dayData.entries[selectedSlotId]}
        />
      )}

      {/* Statistics Overlay */}
      {showStats && (
        <Statistics onClose={() => setShowStats(false)} />
      )}
      
      {/* Goal Manager Overlay */}
      {showGoalManager && (
          <GoalManager onClose={() => setShowGoalManager(false)} onGoalsChange={() => refreshGoals(user?.id)} />
      )}

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onLogin={handleLogin}
      />

    </div>
  );
};

export default App;
