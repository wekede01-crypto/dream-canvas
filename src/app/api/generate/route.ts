import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase'; // 👈 这里改回直接导入 supabase

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json({ error: '提示词不能为空' }, { status: 400 });
    }

    console.log('1. 正在请求 AI 生成图片:', prompt);

    // --- 1. 调用 AI 生成图片 ---
    const aiResponse = await fetch(`${process.env.AI_API_BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.AI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "black-forest-labs/FLUX.1-schnell",
        prompt: prompt,
        image_size: "1024x1024",
        num_inference_steps: 4
      }),
    });

    if (!aiResponse.ok) {
      const errorData = await aiResponse.json();
      console.error('AI API Error:', errorData);
      throw new Error('AI 生成失败');
    }

    const aiData = await aiResponse.json();
    const tempImageUrl = aiData.data[0].url;
    console.log('2. AI 生成成功，临时链接:', tempImageUrl);

    // --- 2. 下载图片并上传到 Supabase Storage ---
    const imageRes = await fetch(tempImageUrl);
    const imageBuffer = await imageRes.arrayBuffer();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.png`;

    const { error: uploadError } = await supabase
      .storage
      .from('gallery')
      .upload(fileName, imageBuffer, {
        contentType: 'image/png'
      });

    if (uploadError) {
      console.error('上传 Supabase 失败:', uploadError);
      throw new Error('图片上传失败');
    }

    // 获取上传后的公开永久链接
    const { data: { publicUrl } } = supabase
      .storage
      .from('gallery')
      .getPublicUrl(fileName);

    // --- 3. 将信息存入数据库 ---
    const { error: dbError } = await supabase
      .from('generated_images')
      .insert([{ prompt: prompt, image_url: publicUrl }]);

    if (dbError) throw new Error('保存记录失败');

    return NextResponse.json({ url: publicUrl });

  } catch (error: any) {
    console.error('处理流程错误:', error);
    return NextResponse.json(
      { error: error.message || '服务器内部错误' }, 
      { status: 500 }
    );
  }
}