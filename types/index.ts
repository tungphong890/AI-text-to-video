export interface CharacterReference {
  id: string;
  name: string;
  referenceImages: string[];
  thoughtSignatures: any[];
  styleDescriptor: string;
  generationHistory: GenerationTurn[];
  createdAt: number;
}

export interface GenerationTurn {
  prompt: string;
  imagePart: any;
  timestamp: number;
}

export interface ImageGenOptions {
  prompt: string;
  characterId?: string;
  aspectRatio?: string;
  resolution?: '512' | '1K' | '2K' | '4K';
  useSearch?: boolean;
  thinkingLevel?: 'minimal' | 'high';
}

export interface VideoGenOptions {
  prompt: string;
  imageBase64?: string;
  imageUrl?: string;
  duration?: 5 | 10;
  cameraFixed?: boolean;
}

export interface VideoTask {
  taskId: string;
  status: 'pending' | 'running' | 'succeeded' | 'failed';
  videoUrl?: string;
  error?: string;
}

export interface GenerateImageRequest {
  prompt: string;
  characterId?: string;
  aspectRatio?: string;
  resolution?: '512' | '1K' | '2K' | '4K';
  useSearch?: boolean;
}

export interface GenerateVideoRequest {
  prompt: string;
  imageBase64?: string;
  imageUrl?: string;
  duration?: 5 | 10;
  cameraFixed?: boolean;
}
