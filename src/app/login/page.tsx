'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { Loader2, Mail, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        alert('注册成功！');
        router.push('/');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push('/');
      }
    } catch (error: any) {
      alert('出错: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F3F4F6] p-4">
      
      {/* 卡片容器：
          1. py-14: 上下内边距大幅增加 (增加呼吸感)
          2. px-10: 左右内边距
          3. max-w-[440px]: 稍微再宽一点点，更舒展
      */}
      <div className="w-full max-w-[440px] bg-white rounded-[2.5rem] shadow-xl px-10 py-14 relative">
        
        {/* 顶部 Logo 区 */}
        <div className="flex flex-col items-center mb-12"> {/* mb-12: Logo离输入框更远 */}
          <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-gray-200 transform rotate-3 hover:rotate-6 transition-transform">
            <Sparkles size={28} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">
            {isSignUp ? '创建账号' : '欢迎回来'}
          </h1>
          <p className="text-gray-500 font-medium">
            {isSignUp ? '加入 Dream Canvas' : '登录你的灵感空间'}
          </p>
        </div>

        {/* 表单区 */}
        {/* space-y-7: 核心修改！输入框之间的距离增加到 28px */}
        <form onSubmit={handleAuth} className="space-y-7">
          
          {/* 邮箱输入框 */}
          <div className="group flex items-center bg-gray-50/80 rounded-2xl border-2 border-transparent focus-within:bg-white focus-within:border-gray-900 transition-all overflow-hidden h-16"> {/* h-16: 高度增加到 64px */}
            <div className="w-14 h-full flex items-center justify-center text-gray-400 group-focus-within:text-gray-900 shrink-0">
              <Mail size={22} />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 h-full bg-transparent text-gray-900 text-base font-medium placeholder-gray-400 outline-none pr-4
              [&:-webkit-autofill]:shadow-[0_0_0_100px_#f9fafb_inset] [&:-webkit-autofill]:text-fill-gray-900
              group-focus-within:[&:-webkit-autofill]:shadow-[0_0_0_100px_white_inset]"
              placeholder="电子邮箱"
            />
          </div>

          {/* 密码输入框 */}
          <div className="group flex items-center bg-gray-50/80 rounded-2xl border-2 border-transparent focus-within:bg-white focus-within:border-gray-900 transition-all overflow-hidden h-16">
            <div className="w-14 h-full flex items-center justify-center text-gray-400 group-focus-within:text-gray-900 shrink-0">
              <Lock size={22} />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="flex-1 h-full bg-transparent text-gray-900 text-base font-medium placeholder-gray-400 outline-none
              [&:-webkit-autofill]:shadow-[0_0_0_100px_#f9fafb_inset] [&:-webkit-autofill]:text-fill-gray-900
              group-focus-within:[&:-webkit-autofill]:shadow-[0_0_0_100px_white_inset]"
              placeholder="密码"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="w-14 h-full flex items-center justify-center text-gray-400 hover:text-gray-600 cursor-pointer shrink-0"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* 登录按钮 */}
          {/* mt-8: 按钮顶部额外增加 32px 的距离 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-16 bg-gray-900 hover:bg-black text-white rounded-2xl font-bold text-lg shadow-xl shadow-gray-900/10 hover:shadow-gray-900/20 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed !mt-10"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" /> : (isSignUp ? '立即注册' : '登 录')}
          </button>
        </form>

        {/* 底部链接 */}
        <div className="mt-10 text-center">
          <p className="text-gray-500 font-medium">
            {isSignUp ? '已经有账号了？' : '还没有账号？'}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="ml-2 text-gray-900 font-bold hover:underline transition-all"
            >
              {isSignUp ? '去登录' : '免费注册'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}