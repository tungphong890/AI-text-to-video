import { v4 as uuidv4 } from 'uuid';
import type { CharacterReference, GenerationTurn } from '@/types';

// In-memory store (use Redis for production)
const store = new Map<string, CharacterReference>();

export function createCharacter(name: string, styleDescriptor: string): CharacterReference {
  const char: CharacterReference = {
    id: uuidv4(),
    name,
    referenceImages: [],
    thoughtSignatures: [],
    styleDescriptor,
    generationHistory: [],
    createdAt: Date.now(),
  };
  store.set(char.id, char);
  return char;
}

export function getCharacter(id: string): CharacterReference | undefined {
  return store.get(id);
}

export function listCharacters(): CharacterReference[] {
  return Array.from(store.values()).sort((a, b) => b.createdAt - a.createdAt);
}

export function updateCharacter(id: string, updates: Partial<CharacterReference>): CharacterReference {
  const char = store.get(id);
  if (!char) throw new Error('Character not found');
  const updated = { ...char, ...updates };
  store.set(id, updated);
  return updated;
}

export function deleteCharacter(id: string): void {
  store.delete(id);
}

export function addReferenceImage(
  characterId: string,
  imageBase64: string,
  geminiParts: any[]
): void {
  const char = store.get(characterId);
  if (!char) throw new Error('Character not found');

  // Keep max 4 reference images
  char.referenceImages.push(imageBase64);
  if (char.referenceImages.length > 4) {
    char.referenceImages = char.referenceImages.slice(-4);
  }

  // Save thought signatures from image parts
  const imageParts = geminiParts.filter((p: any) => p.inline_data || p.thought_signature);
  char.generationHistory.push({
    prompt: '',
    imagePart: imageParts,
    timestamp: Date.now(),
  });

  store.set(characterId, char);
}
