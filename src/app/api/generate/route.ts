import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// 初始化 Supabase (服务端不需要公开的 anon key，这里为了简单沿用之前的配置)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = body.prompt;
    const userId = body.userId; // 👈 新增：接收用户ID

    if (!prompt) {
      return NextResponse.json({ error: "提示词不能为空" }, { status: 400 });
    }

    // 1. 调用 SiliconFlow 画图
    const response = await fetch("https://api.siliconflow.cn/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.SILICONFLOW_API_KEY}`,
      },
      body: JSON.stringify({
        model: "black-forest-labs/FLUX.1-schnell",
        prompt: prompt,
        image_size: "1024x1024",
        num_inference_steps: 4
      }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      const errorMsg = data.message || JSON.stringify(data);
      throw new Error(`SiliconFlow API Error: ${errorMsg}`);
    }

    const imageUrl = data.images[0].url;

    // 2. 存入 Supabase 数据库
    const { error: dbError } = await supabase
      .from("generated_images")
      .insert([
        { 
          prompt: prompt, 
          image_url: imageUrl,
          user_id: userId // 👈 新增：把用户ID存进去！
        }
      ]);

    if (dbError) {
      console.error("Database Error:", dbError);
      // 注意：即使存库失败，图也生成了，这里我们选择不中断报错，或者你可以选择报错
    }

    return NextResponse.json({ url: imageUrl });

  } catch (error: any) {
    console.error("Generate Error:", error);
    return NextResponse.json(
      { error: error.message || "生成失败" },
      { status: 500 }
    );
  }
}