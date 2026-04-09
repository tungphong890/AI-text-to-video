'use client';

import { useState, useCallback } from 'react';
import type { CharacterReference } from '@/types';

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export function useStudioPipeline() {
  const [character, setCharacter] = useState<CharacterReference | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [currentVideo, setCurrentVideo] = useState<string | null>(null);
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'generating-image' | 'generating-video'>('idle');
  const [error, setError] = useState<string | null>(null);

  const generateFrame = useCallback(
    async (
      imagePrompt: string,
      opts?: { aspectRatio?: string; resolution?: string; useSearch?: boolean }
    ) => {
      setStatus('generating-image');
      setError(null);
      try {
        const res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: imagePrompt,
            characterId: character?.id,
            aspectRatio: opts?.aspectRatio ?? '16:9',
            resolution: opts?.resolution ?? '1K',
            useSearch: opts?.useSearch ?? false,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Image generation failed');
        setCurrentImage(data.imageBase64);
        return data.imageBase64 as string;
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setStatus('idle');
      }
    },
    [character]
  );

  const animateFrame = useCallback(
    async (
      imageBase64: string,
      motionPrompt: string,
      opts?: { duration?: 5 | 10; cameraFixed?: boolean }
    ) => {
      setStatus('generating-video');
      setError(null);
      try {
        const res = await fetch('/api/generate-video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: motionPrompt,
            imageBase64,
            duration: opts?.duration ?? 5,
            cameraFixed: opts?.cameraFixed ?? false,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Video task creation failed');
        const { taskId } = data;
        setCurrentTaskId(taskId);

        // Poll until done
        let interval = 5000;
        const maxWait = 300_000;
        const startTime = Date.now();
        while (Date.now() - startTime < maxWait) {
          await sleep(interval);
          interval = Math.min(interval * 1.3, 15_000);

          const pollRes = await fetch(`/api/poll-video?taskId=${taskId}`);
          const pollData = await pollRes.json();

          if (pollData.status === 'succeeded' && pollData.videoUrl) {
            setCurrentVideo(pollData.videoUrl);
            setCurrentTaskId(null);
            return pollData.videoUrl as string;
          }
          if (pollData.status === 'failed') {
            throw new Error(pollData.error || 'Video generation failed');
          }
        }
        throw new Error('Video generation timed out');
      } catch (err: any) {
        setError(err.message);
        throw err;
      } finally {
        setStatus('idle');
      }
    },
    []
  );

  const createScene = useCallback(
    async (imagePrompt: string, motionPrompt: string) => {
      const imageBase64 = await generateFrame(imagePrompt);
      const videoUrl = await animateFrame(imageBase64, motionPrompt);
      return { imageBase64, videoUrl };
    },
    [generateFrame, animateFrame]
  );

  return {
    character,
    setCharacter,
    currentImage,
    setCurrentImage,
    currentVideo,
    setCurrentVideo,
    currentTaskId,
    status,
    error,
    setError,
    generateFrame,
    animateFrame,
    createScene,
  };
}
