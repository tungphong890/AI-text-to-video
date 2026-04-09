'use client';

interface VideoPanelProps {
  videoUrl: string | null;
  status: 'idle' | 'generating-image' | 'generating-video';
  taskId?: string | null;
}

export default function VideoPanel({ videoUrl, status, taskId }: VideoPanelProps) {
  const isGenerating = status === 'generating-video';

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-300">Generated Video</h3>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-gray-600 bg-gray-900">
        {isGenerating ? (
          <div className="flex h-full items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-600 border-t-purple-500" />
              <p className="text-sm text-gray-400">Generating video...</p>
              {taskId && (
                <p className="text-xs text-gray-600">Task: {taskId.slice(0, 16)}...</p>
              )}
              <p className="text-xs text-gray-600">This may take 1-3 minutes</p>
            </div>
          </div>
        ) : videoUrl ? (
          <video
            src={videoUrl}
            controls
            autoPlay
            loop
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-600">
            <div className="text-center">
              <div className="text-4xl mb-2">🎬</div>
              <p className="text-sm">Video will appear here</p>
            </div>
          </div>
        )}
      </div>
      {videoUrl && !isGenerating && (
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded border border-gray-600 px-3 py-2 text-center text-sm text-gray-300 hover:bg-gray-700"
        >
          Open Full Video
        </a>
      )}
    </div>
  );
}
