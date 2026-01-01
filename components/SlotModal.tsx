import React, { useState, useEffect } from 'react';
import { TimeSlot, SlotEntry, COMMON_SEEDS } from '../types';
import { PlusCircle, MinusCircle, Edit } from './Icons';

interface SlotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: SlotEntry) => void;
  slot: TimeSlot;
  existingEntry?: SlotEntry;
}

const SlotModal: React.FC<SlotModalProps> = ({ isOpen, onClose, onSave, slot, existingEntry }) => {
  const [seedCategory, setSeedCategory] = useState('');
  const [plus, setPlus] = useState('');
  const [minus, setMinus] = useState('');
  const [todo, setTodo] = useState('');
  const [showSeedPicker, setShowSeedPicker] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (existingEntry) {
        setSeedCategory(existingEntry.seedCategory);
        setPlus(existingEntry.plus);
        setMinus(existingEntry.minus);
        setTodo(existingEntry.todo);
      } else {
        setSeedCategory('');
        setPlus('');
        setMinus('');
        setTodo('');
      }
      setShowSeedPicker(false);
    }
  }, [isOpen, existingEntry]);

  const handleSave = () => {
    onSave({
      slotId: slot.id,
      seedCategory,
      plus,
      minus,
      todo,
      timestamp: Date.now(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-paper w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-accent/10 p-4 border-b border-accent/20 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-serif font-bold text-ink">{slot.label} 检视</h2>
            <p className="text-xs text-gray-500 uppercase tracking-wide">植入意识的铭印</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <span className="text-2xl">&times;</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1 no-scrollbar">
          
          {/* Seed Selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-600 block">种子 / 目标 (Seed/Target)</label>
            <div className="relative">
              <input
                type="text"
                value={seedCategory}
                onChange={(e) => setSeedCategory(e.target.value)}
                placeholder="例如：财富、健康、关系..."
                className="w-full p-3 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-accent/50 focus:border-accent outline-none transition-all"
              />
              <button 
                onClick={() => setShowSeedPicker(!showSeedPicker)}
                className="absolute right-2 top-2 px-2 py-1 text-xs bg-gray-100 rounded text-gray-600"
              >
                选择
              </button>
            </div>
            
            {showSeedPicker && (
              <div className="grid grid-cols-1 gap-2 mt-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
                {COMMON_SEEDS.map((seed) => (
                  <button
                    key={seed}
                    onClick={() => { setSeedCategory(seed); setShowSeedPicker(false); }}
                    className="text-left text-sm px-3 py-2 bg-white rounded shadow-sm hover:bg-highlight transition-colors text-gray-700"
                  >
                    {seed}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Plus Section */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-seedGreen font-medium">
              <PlusCircle className="w-5 h-5" />
              <span>正面行动 (What I did right)</span>
            </div>
            <textarea
              value={plus}
              onChange={(e) => setPlus(e.target.value)}
              placeholder="记录你的善行，即使是微小的..."
              className="w-full p-3 bg-green-50/30 border border-green-100 rounded-lg focus:ring-2 focus:ring-green-200 outline-none resize-none h-24 text-gray-700"
            />
          </div>

          {/* Minus Section */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-seedRed font-medium">
              <MinusCircle className="w-5 h-5" />
              <span>负面行动 (What I did wrong)</span>
            </div>
            <textarea
              value={minus}
              onChange={(e) => setMinus(e.target.value)}
              placeholder="诚实记录过失，不做评判..."
              className="w-full p-3 bg-red-50/30 border border-red-100 rounded-lg focus:ring-2 focus:ring-red-200 outline-none resize-none h-24 text-gray-700"
            />
          </div>

           {/* ToDo Section */}
           <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-600 font-medium">
              <Edit className="w-5 h-5" />
              <span>改进计划 (Correction)</span>
            </div>
            <textarea
              value={todo}
              onChange={(e) => setTodo(e.target.value)}
              placeholder="我承诺下次..."
              className="w-full p-3 bg-blue-50/30 border border-blue-100 rounded-lg focus:ring-2 focus:ring-blue-200 outline-none resize-none h-24 text-gray-700"
            />
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/80 backdrop-blur">
          <button
            onClick={handleSave}
            className="w-full py-3 bg-ink text-white rounded-xl font-medium shadow-lg hover:bg-black transition-transform active:scale-95"
          >
            保存记录
          </button>
        </div>
      </div>
    </div>
  );
};

export default SlotModal;