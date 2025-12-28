'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { Loader2, Sparkles, User, LayoutGrid, FolderHeart, Trash2, Download } from 'lucide-react'; // 👈 新增 Trash2, Download
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type GeneratedImage = {
  id: number;
  image_url: string;
  prompt: string;
  created_at: string;
  user_id: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'mine'>('all');
  
  // 新增：用于显示正在下载/删除的状态，防止重复点击
  const [processingId, setProcessingId] = useState<number | null>(null);

  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user || activeTab === 'all') {
      fetchImages();
    }
  }, [user, activeTab]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const fetchImages = async () => {
    let query = supabase
      .from('generated_images')
      .select('*')
      .order('created_at', { ascending: false });

    if (activeTab === 'mine' && user) {
      query = query.eq('user_id', user.id);
    }

    const { data } = await query;
    if (data) setImages(data);
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, userId: user?.id }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '生成失败');
      
      fetchImages();
      setPrompt('');
      if (activeTab === 'all') setActiveTab('mine'); 
    } catch (error) {
      console.error(error);
      alert('生成失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setActiveTab('all');
    router.refresh();
  };

  // === 新功能 1: 删除图片 ===
  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // 防止触发卡片点击
    if (!confirm('确定要永久删除这张图片吗？')) return;

    setProcessingId(id);
    try {
      const { error } = await supabase.from('generated_images').delete().eq('id', id);
      if (error) throw error;

      // 成功后，直接在前端过滤掉这张图，不用重新请求 API，速度更快
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (error: any) {
      alert('删除失败: ' + error.message);
    } finally {
      setProcessingId(null);
    }
  };

  // === 新功能 2: 下载原图 ===
  const handleDownload = async (url: string, prompt: string, id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setProcessingId(id);
    try {
      // 1. Fetch 图片数据
      const response = await fetch(url);
      const blob = await response.blob();
      
      // 2. 创建临时下载链接
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      // 用提示词作为文件名，并加上时间戳防止重名
      link.download = `${prompt.slice(0, 20).trim()}_${Date.now()}.png`;
      
      // 3. 触发点击并清理
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('下载失败，尝试直接打开:', error);
      // 如果 Fetch 失败（比如跨域问题），则退化为在新窗口打开
      window.open(url, '_blank');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight cursor-pointer" onClick={() => setActiveTab('all')}>
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white">
              <Sparkles size={16} />
            </div>
            <span>Dream Canvas</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="hidden md:flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                  <User size={14} />
                  <span>{user.email}</span>
                </div>
                <button 
                  onClick={handleLogout}
                  className="text-sm font-medium text-gray-500 hover:text-black transition-colors"
                >
                  退出
                </button>
              </>
            ) : (
              <Link href="/login" className="bg-black text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-gray-800 transition-all">
                登录 / 注册
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {user && (
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-violet-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative flex gap-2 bg-white p-2 rounded-2xl shadow-xl border border-gray-100">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="描述你想画的画面..."
                  className="flex-1 px-4 py-3 bg-transparent border-none outline-none text-lg placeholder-gray-400"
                  onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                />
                <button
                  onClick={handleGenerate}
                  disabled={loading || !prompt}
                  className="bg-black text-white px-6 py-3 rounded-xl font-bold hover:bg-gray-800 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
                  <span>生成</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {!user && (
           <div className="text-center mb-12">
             <h1 className="text-4xl font-black mb-4">AI 灵感画廊</h1>
             <p className="text-gray-500">登录后即可开始创作属于你的艺术作品</p>
           </div>
        )}

        <div className="flex items-center justify-center mb-8">
          <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-200 inline-flex">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'all' 
                  ? 'bg-black text-white shadow-md' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <LayoutGrid size={16} />
              社区广场
            </button>
            <button
              onClick={() => user ? setActiveTab('mine') : alert('请先登录')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'mine' 
                  ? 'bg-black text-white shadow-md' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <FolderHeart size={16} />
              我的作品
            </button>
          </div>
        </div>

        {images.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((img) => (
              <div key={img.id} className="group relative aspect-square bg-gray-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300">
                <Image
                  src={img.image_url}
                  alt={img.prompt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* 悬浮遮罩层 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  
                  {/* === 功能按钮区 (右上角) === */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    {/* 下载按钮 (所有人可见) */}
                    <button 
                      onClick={(e) => handleDownload(img.image_url, img.prompt, img.id, e)}
                      className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white hover:text-black transition-all"
                      title="下载原图"
                    >
                      {processingId === img.id ? <Loader2 size={16} className="animate-spin"/> : <Download size={16} />}
                    </button>

                    {/* 删除按钮 (只有自己的图才显示) */}
                    {user && img.user_id === user.id && (
                      <button 
                        onClick={(e) => handleDelete(img.id, e)}
                        className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-red-500 hover:text-white transition-all"
                        title="删除图片"
                      >
                         {processingId === img.id ? <Loader2 size={16} className="animate-spin"/> : <Trash2 size={16} />}
                      </button>
                    )}
                  </div>

                  <p className="text-white text-sm font-medium line-clamp-2 mb-2">
                    {img.prompt}
                  </p>
                  
                  {user && img.user_id === user.id && (
                    <span className="inline-block self-start text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full">
                      MY
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              {activeTab === 'mine' ? <FolderHeart size={32} /> : <LayoutGrid size={32} />}
            </div>
            <p>{activeTab === 'mine' ? '你还没有生成过图片，快去试试吧！' : '暂时没有图片'}</p>
          </div>
        )}
      </main>
    </div>
  );
}