import { NextRequest, NextResponse } from 'next/server';
import { pollVideoTask } from '@/lib/seedance';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const taskId = searchParams.get('taskId');

  if (!taskId) {
    return NextResponse.json({ error: 'Missing taskId' }, { status: 400 });
  }

  if (!process.env.ARK_API_KEY) {
    return NextResponse.json({ error: 'ARK_API_KEY is not configured' }, { status: 500 });
  }

  try {
    const task = await pollVideoTask(taskId);
    return NextResponse.json(task);
  } catch (err: any) {
    console.error('Poll video error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
