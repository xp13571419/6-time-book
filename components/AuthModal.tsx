
import React, { useState } from 'react';
import { User, Lock, XMark, Spinner, Cloud } from './Icons';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (email: string) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
        setError('请填写所有字段');
        return;
    }
    
    if (password.length < 6) {
        setError('密码至少需要6位');
        return;
    }

    setIsLoading(true);
    
    // Simulate Network Request
    setTimeout(() => {
        setIsLoading(false);
        onLogin(email);
        onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-purple-100">
        
        {/* Header decoration */}
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 h-32 relative flex items-center justify-center overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
             <div className="text-center z-10 text-white">
                 <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm w-16 h-16 mx-auto flex items-center justify-center mb-2">
                     <Cloud className="w-8 h-8" />
                 </div>
                 <h2 className="text-lg font-serif font-bold tracking-wide">六时书云同步</h2>
             </div>
             <button onClick={onClose} className="absolute top-3 right-3 text-white/70 hover:text-white transition-colors">
                 <XMark className="w-6 h-6" />
             </button>
        </div>

        <div className="p-6">
            <h3 className="text-xl font-bold text-ink mb-1">{isLoginMode ? '欢迎回来' : '创建账号'}</h3>
            <p className="text-xs text-gray-500 mb-6">同步您的记录到所有设备</p>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 ml-1">邮箱</label>
                    <div className="relative">
                        <div className="absolute left-3 top-3 text-gray-400">
                            <User className="w-4 h-4" />
                        </div>
                        <input 
                            type="email" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600 ml-1">密码</label>
                    <div className="relative">
                        <div className="absolute left-3 top-3 text-gray-400">
                            <Lock className="w-4 h-4" />
                        </div>
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:bg-white focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all"
                        />
                    </div>
                </div>

                {error && (
                    <p className="text-xs text-red-500 text-center bg-red-50 py-1 rounded">{error}</p>
                )}

                <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full py-3 bg-ink text-white rounded-xl font-medium shadow-lg hover:bg-black transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                    {isLoading && <Spinner className="w-4 h-4" />}
                    {isLoginMode ? '立即登录' : '注册账号'}
                </button>
            </form>

            <div className="mt-6 text-center">
                <p className="text-xs text-gray-400">
                    {isLoginMode ? '还没有账号？' : '已有账号？'}
                    <button 
                        onClick={() => setIsLoginMode(!isLoginMode)}
                        className="text-purple-600 font-bold ml-1 hover:underline"
                    >
                        {isLoginMode ? '去注册' : '去登录'}
                    </button>
                </p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100 text-[10px] text-center text-gray-400 leading-tight">
                * 演示模式：注册后数据将通过 UserID 隔离保存。<br/>如需跨设备同步，请联系开发者接入云数据库。
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
