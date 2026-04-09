'use client';

import { useState, useEffect } from 'react';
import { useStudioPipeline } from '@/hooks/useStudioPipeline';
import CharacterManager from './components/CharacterManager';
import ImagePanel from './components/ImagePanel';
import VideoPanel from './components/VideoPanel';
import PromptEditor from './components/PromptEditor';
import type { CharacterReference } from '@/types';

export default function StudioPage() {
  const {
    character,
    setCharacter,
    currentImage,
    setCurrentImage,
    currentVideo,
    currentTaskId,
    status,
    error,
    setError,
    generateFrame,
    animateFrame,
  } = useStudioPipeline();

  const [imagePrompt, setImagePrompt] = useState('');
  const [motionPrompt, setMotionPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [duration, setDuration] = useState<5 | 10>(5);
  const [cameraFixed, setCameraFixed] = useState(false);
  const [characters, setCharacters] = useState<CharacterReference[]>([]);
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [videoInputImage, setVideoInputImage] = useState<string | null>(null);

  const refreshCharacters = async () => {
    const res = await fetch('/api/character/list');
    const data = await res.json();
    setCharacters(data);
  };

  useEffect(() => {
    refreshCharacters();
  }, []);

  const handleCharacterSelect = (id: string | null) => {
    setSelectedCharId(id);
    if (id) {
      const found = characters.find(c => c.id === id) || null;
      setCharacter(found);
    } else {
      setCharacter(null);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setError(null);
    try {
      const img = await generateFrame(imagePrompt, { aspectRatio });
      setVideoInputImage(img);
    } catch {
      // error already set in hook
    }
  };

  const handleGenerateVideo = async () => {
    const img = videoInputImage || currentImage;
    if (!img || !motionPrompt.trim()) return;
    setError(null);
    try {
      await animateFrame(img, motionPrompt, { duration, cameraFixed });
    } catch {
      // error already set in hook
    }
  };

  const isIdle = status === 'idle';
  const isGeneratingImage = status === 'generating-image';
  const isGeneratingVideo = status === 'generating-video';

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎬</span>
            <div>
              <h1 className="text-xl font-bold">ArcStudio</h1>
              <p className="text-xs text-gray-500">AI Image + Video Generation</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className={`h-2 w-2 rounded-full ${isIdle ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
            {isGeneratingImage ? 'Generating image...' : isGeneratingVideo ? 'Generating video...' : 'Ready'}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 flex gap-6">
        {/* Left sidebar: Characters */}
        <aside className="w-64 flex-shrink-0">
          <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
            <CharacterManager
              characters={characters}
              selectedId={selectedCharId}
              onSelect={handleCharacterSelect}
              onRefresh={refreshCharacters}
            />
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 flex flex-col gap-6">
          {/* Error banner */}
          {error && (
            <div className="rounded-lg border border-red-700 bg-red-900/30 p-3 text-sm text-red-300 flex items-start justify-between">
              <span>{error}</span>
              <button onClick={() => setError(null)} className="ml-4 text-red-400 hover:text-red-200">×</button>
            </div>
          )}

          {/* Image Generation */}
          <section className="rounded-xl border border-gray-700 bg-gray-900 p-5">
            <h2 className="text-base font-semibold mb-4 text-gray-200">
              🖼️ Image Generation
              {character && <span className="ml-2 text-sm text-blue-400">→ {character.name}</span>}
            </h2>
            <div className="flex gap-4">
              <div className="flex-1 flex flex-col gap-3">
                <PromptEditor
                  label="Image Prompt"
                  value={imagePrompt}
                  onChange={setImagePrompt}
                  placeholder="Describe the scene you want to generate..."
                  disabled={!isIdle}
                />
                <div className="flex gap-3 items-center">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-400">Aspect Ratio</label>
                    <select
                      value={aspectRatio}
                      onChange={e => setAspectRatio(e.target.value)}
                      disabled={!isIdle}
                      className="rounded border border-gray-600 bg-gray-800 px-2 py-1 text-sm text-gray-100"
                    >
                      {['16:9', '9:16', '1:1', '4:3', '3:4'].map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={handleGenerateImage}
                    disabled={!isIdle || !imagePrompt.trim()}
                    className="mt-5 rounded-lg bg-blue-600 hover:bg-blue-700 px-6 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingImage ? 'Generating...' : 'Generate Image'}
                  </button>
                </div>
              </div>
              <div className="w-72">
                <ImagePanel
                  imageBase64={currentImage}
                  isGenerating={isGeneratingImage}
                  onSendToVideo={img => setVideoInputImage(img)}
                />
              </div>
            </div>
          </section>

          {/* Video Generation */}
          <section className="rounded-xl border border-gray-700 bg-gray-900 p-5">
            <h2 className="text-base font-semibold mb-4 text-gray-200">🎬 Video Generation (Seedance)</h2>
            <div className="flex gap-4">
              <div className="flex-1 flex flex-col gap-3">
                {/* Input image indicator */}
                {videoInputImage && (
                  <div className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-800 p-2">
                    <img
                      src={`data:image/png;base64,${videoInputImage}`}
                      alt="Input"
                      className="h-12 w-20 rounded object-cover"
                    />
                    <div className="text-xs text-gray-400">
                      <div className="font-medium text-gray-300">Input image ready</div>
                      <button
                        onClick={() => setVideoInputImage(null)}
                        className="text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
                <PromptEditor
                  label="Motion Prompt"
                  value={motionPrompt}
                  onChange={setMotionPrompt}
                  placeholder="Describe the motion: e.g. 'Character walks forward, wind gently moves hair. Cinematic dolly shot.'"
                  disabled={!isIdle}
                />
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-gray-400">Duration</label>
                    <select
                      value={duration}
                      onChange={e => setDuration(Number(e.target.value) as 5 | 10)}
                      disabled={!isIdle}
                      className="rounded border border-gray-600 bg-gray-800 px-2 py-1 text-sm text-gray-100"
                    >
                      <option value={5}>5 seconds</option>
                      <option value={10}>10 seconds</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 mt-4">
                    <input
                      type="checkbox"
                      id="cameraFixed"
                      checked={cameraFixed}
                      onChange={e => setCameraFixed(e.target.checked)}
                      disabled={!isIdle}
                      className="rounded"
                    />
                    <label htmlFor="cameraFixed" className="text-sm text-gray-400">Fixed camera</label>
                  </div>
                  <button
                    onClick={handleGenerateVideo}
                    disabled={!isIdle || !motionPrompt.trim() || (!videoInputImage && !currentImage)}
                    className="mt-4 rounded-lg bg-purple-600 hover:bg-purple-700 px-6 py-2 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isGeneratingVideo ? 'Generating...' : 'Generate Video'}
                  </button>
                </div>
                {!videoInputImage && !currentImage && (
                  <p className="text-xs text-gray-600">Generate an image first, or use the Send to Video button</p>
                )}
              </div>
              <div className="w-72">
                <VideoPanel
                  videoUrl={currentVideo}
                  status={status}
                  taskId={currentTaskId}
                />
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
