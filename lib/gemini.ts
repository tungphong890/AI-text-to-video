import { GoogleGenAI } from '@google/genai';
import type { ImageGenOptions } from '@/types';

const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const CONSISTENCY_SYSTEM_PROMPT = `
You are creating images for a character in a long creative project.
Each new image must maintain ABSOLUTE CONSISTENCY with previous images:

DO NOT CHANGE:
- Face: shape, eye color, nose, mouth
- Hair: color, style, length
- Outfit (unless explicitly asked to change)
- Skin tone and complexion
- Body proportions and figure

ONLY CHANGE:
- Pose and action as requested
- Background and environment as requested
- Facial expression (minor) as requested
`;

async function retryGemini<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      if (err.status === 429) {
        await sleep(Math.pow(2, i) * 1000);
        continue;
      }
      throw err;
    }
  }
  throw new Error('Max retries exceeded');
}

function buildCharacterPrompt(prompt: string, character: any): string {
  return `${prompt}

IMPORTANT - Character sync:
- This is the character "${character.name}"
- ${character.styleDescriptor}
- Keep COMPLETELY intact: face, hair, outfit, skin tone, body proportions
- Only change: pose, action, background as requested
- Reference the provided reference images`;
}

export interface GenerateImageResult {
  imageBase64: string | null;
  text: string | null;
  allParts: any[];
  groundingMetadata: any | null;
}

export async function generateImage(
  options: ImageGenOptions,
  characterStore?: { getCharacter: (id: string) => any }
): Promise<GenerateImageResult> {
  const {
    prompt,
    characterId,
    aspectRatio = '16:9',
    resolution = '1K',
    useSearch = false,
    thinkingLevel = 'minimal',
  } = options;

  const contents: any[] = [];
  let historyMessages: any[] = [];

  if (characterId && characterStore) {
    const character = characterStore.getCharacter(characterId);

    if (character && character.generationHistory.length > 0) {
      const lastTurn = character.generationHistory[character.generationHistory.length - 1];

      historyMessages = [
        {
          role: 'user',
          parts: [
            { text: 'Create the initial character.' },
            ...character.referenceImages.map((img: string) => ({
              inline_data: { mime_type: 'image/png', data: img },
            })),
          ],
        },
        {
          role: 'model',
          parts: lastTurn.imagePart,
        },
      ];

      contents.push({
        role: 'user',
        parts: [{ text: buildCharacterPrompt(prompt, character) }],
      });
    } else if (character && character.referenceImages.length > 0) {
      contents.push({ text: buildCharacterPrompt(prompt, character) });
      character.referenceImages.forEach((img: string) => {
        contents.push({ inline_data: { mime_type: 'image/png', data: img } });
      });
    } else {
      contents.push(prompt);
    }
  } else {
    contents.push(prompt);
  }

  const config: any = {
    responseModalities: ['TEXT', 'IMAGE'],
    thinkingConfig: {
      thinkingBudget: thinkingLevel === 'high' ? 2048 : 512,
      includeThoughts: true,
    },
  };

  if (useSearch) {
    config.tools = [{ googleSearch: {} }];
  }

  let response: any;

  await retryGemini(async () => {
    if (historyMessages.length > 0) {
      const chat = genai.chats.create({
        model: 'gemini-2.0-flash-preview-image-generation',
        history: historyMessages,
        config,
      });
      response = await chat.sendMessage(
        contents[0]?.parts || [{ text: contents[0] }]
      );
    } else {
      response = await genai.models.generateContent({
        model: 'gemini-2.0-flash-preview-image-generation',
        contents: Array.isArray(contents) ? contents : [contents],
        config,
      });
    }
  });

  const result = {
    imageBase64: null as string | null,
    text: null as string | null,
    allParts: response?.candidates?.[0]?.content?.parts || [],
    groundingMetadata: response?.candidates?.[0]?.groundingMetadata || null,
  };

  for (const part of result.allParts) {
    if (part.text && !part.thought) result.text = part.text;
    if (part.inlineData) result.imageBase64 = part.inlineData.data;
  }

  // Retry with simplified prompt if no image was generated
  if (!result.imageBase64) {
    const simplifiedOptions = {
      ...options,
      prompt: options.prompt.split('.')[0], // Use first sentence only
      thinkingLevel: 'high' as const,
      characterId: undefined, // Remove character context for retry
    };
    const retryResult = await generateImage(simplifiedOptions, characterStore);
    if (!retryResult.imageBase64) {
      throw new Error('Image generation failed after retry');
    }
    return retryResult;
  }

  return result;
}
