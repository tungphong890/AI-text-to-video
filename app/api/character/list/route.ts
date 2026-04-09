import { NextResponse } from 'next/server';
import { listCharacters } from '@/lib/character-store';

export async function GET() {
  const characters = listCharacters();
  return NextResponse.json(characters);
}
