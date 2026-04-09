import { NextRequest, NextResponse } from 'next/server';
import { generateImage } from '@/lib/gemini';
import { getCharacter, addReferenceImage } from '@/lib/character-store';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { prompt, characterId, aspectRatio, resolution, useSearch } = body;

  if (!prompt || typeof prompt !== 'string') {
    return NextResponse.json({ error: 'prompt is required' }, { status: 400 });
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: 'GEMINI_API_KEY is not configured' }, { status: 500 });
  }

  try {
    const result = await generateImage(
      { prompt, characterId, aspectRatio, resolution, useSearch },
      { getCharacter }
    );

    if (!result.imageBase64) {
      return NextResponse.json({ error: 'No image generated' }, { status: 500 });
    }

    if (characterId) {
      addReferenceImage(characterId, result.imageBase64, result.allParts);
    }

    return NextResponse.json({
      imageBase64: result.imageBase64,
      text: result.text,
      groundingMetadata: result.groundingMetadata,
    });
  } catch (err: any) {
    console.error('Image gen error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
