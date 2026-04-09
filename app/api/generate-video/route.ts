import { NextRequest, NextResponse } from 'next/server';
import { createVideoTask } from '@/lib/seedance';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { prompt, imageBase64, imageUrl, duration, cameraFixed } = body;

  if (!prompt || typeof prompt !== 'string') {
    return NextResponse.json({ error: 'prompt is required' }, { status: 400 });
  }

  if (!process.env.ARK_API_KEY) {
    return NextResponse.json({ error: 'ARK_API_KEY is not configured' }, { status: 500 });
  }

  try {
    const task = await createVideoTask({
      prompt,
      imageBase64,
      imageUrl,
      duration,
      cameraFixed,
    });

    return NextResponse.json({ taskId: task.taskId, status: task.status });
  } catch (err: any) {
    console.error('Video gen error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
