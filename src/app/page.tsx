'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Loader2, Send, Sparkles, Image as ImageIcon } from 'lucide-react';

// 定义图片数据的类型
type ImageRecord = {
  id: number;
  prompt: string;
  image_url: string;
  created_at: string;
};

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<ImageRecord[]>([]);

  // 1. 页面加载时，去 Supabase 拉取所有图片
  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    const { data, error } = await supabase
      .from('generated_images')
      .select('*')
      .order('created_at', { ascending: false }); // 最新生成的排前面

    if (error) {
      console.error('获取图片失败:', error);
    } else if (data) {
      setImages(data);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();
      
      if (data.url) {
        setPrompt(''); // 清空输入框
        await fetchImages(); // 重新拉取列表，把新图显示出来
      } else {
        alert('生成失败: ' + (data.error || '未知错误'));
      }
    } catch (error) {
      console.error(error);
      alert('请求出错，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-black selection:text-white">
      
      {/* 顶部 Hero 区域 */}
      <header className="pt-20 pb-12 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-6 animate-fade-in">
          <Sparkles size={16} />
          <span>由 SiliconFlow & Supabase 驱动</span>
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
          AI 灵感画廊
        </h1>
        <p className="text-lg text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
          输入你的奇思妙想，让 AI 将其转化为视觉艺术，并永久收藏在公共画廊中。
        </p>

        {/* 输入框区域 */}
        <div className="relative max-w-2xl mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          <div className="relative flex gap-2 bg-white p-2 rounded-2xl shadow-xl border border-gray-100">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerate()}
              placeholder="描述你想画的画面... (支持中文)"
              className="flex-1 px-4 py-3 bg-transparent text-gray-800 placeholder-gray-400 focus:outline-none text-lg"
              disabled={loading}
            />
            <button
              onClick={handleGenerate}
              disabled={loading || !prompt.trim()}
              className="bg-black text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 min-w-[120px] justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>绘制中</span>
                </>
              ) : (
                <>
                  <Send size={18} />
                  <span>生成</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 画廊展示区域 */}
      <main className="max-w-7xl mx-auto px-6 pb-20">
        <div className="flex items-center gap-2 mb-8 border-b border-gray-200 pb-4">
          <ImageIcon size={20} className="text-gray-500" />
          <h2 className="text-xl font-bold text-gray-800">最新作品 ({images.length})</h2>
        </div>

        {images.length === 0 ? (
          // 空状态
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
            <div className="text-gray-300 mb-4">
              <ImageIcon size={48} className="mx-auto" />
            </div>
            <p className="text-gray-500 text-lg">画廊还没作品，快来抢占第一张沙发！🛋️</p>
          </div>
        ) : (
          // 图片网格 (响应式布局)
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {images.map((img) => (
              <div 
                key={img.id} 
                className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100"
              >
                {/* 图片容器 */}
                <div className="aspect-square bg-gray-100 relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={img.image_url} 
                    alt={img.prompt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  {/* 遮罩层 */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                {/* 底部信息 */}
                <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <p className="text-white text-sm font-medium leading-relaxed line-clamp-3 drop-shadow-md">
                    {img.prompt}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-xs text-white/80">
                    <span>{new Date(img.created_at).toLocaleDateString()}</span>
                    <a 
                      href={img.image_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white/20 hover:bg-white/40 backdrop-blur-md px-3 py-1 rounded-full text-white transition-colors"
                    >
                      下载原图
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
} 