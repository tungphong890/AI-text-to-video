import { NextRequest, NextResponse } from 'next/server';
import { createCharacter } from '@/lib/character-store';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, styleDescriptor } = body;

  if (!name || typeof name !== 'string') {
    return NextResponse.json({ error: 'name is required' }, { status: 400 });
  }

  try {
    const character = createCharacter(name, styleDescriptor || '');
    return NextResponse.json(character);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
