'use client';

interface ImagePanelProps {
  imageBase64: string | null;
  isGenerating: boolean;
  onSendToVideo: (imageBase64: string) => void;
}

export default function ImagePanel({ imageBase64, isGenerating, onSendToVideo }: ImagePanelProps) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-gray-300">Generated Image</h3>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-gray-600 bg-gray-900">
        {isGenerating ? (
          <div className="flex h-full items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-600 border-t-blue-500" />
              <p className="text-sm text-gray-400">Generating image...</p>
            </div>
          </div>
        ) : imageBase64 ? (
          <img
            src={`data:image/png;base64,${imageBase64}`}
            alt="Generated"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-600">
            <div className="text-center">
              <div className="text-4xl mb-2">🖼️</div>
              <p className="text-sm">Image will appear here</p>
            </div>
          </div>
        )}
      </div>
      {imageBase64 && !isGenerating && (
        <div className="flex gap-2">
          <a
            href={`data:image/png;base64,${imageBase64}`}
            download="generated-image.png"
            className="flex-1 rounded border border-gray-600 px-3 py-2 text-center text-sm text-gray-300 hover:bg-gray-700"
          >
            Download
          </a>
          <button
            onClick={() => onSendToVideo(imageBase64)}
            className="flex-1 rounded bg-purple-600 hover:bg-purple-700 px-3 py-2 text-sm text-white"
          >
            Send to Video →
          </button>
        </div>
      )}
    </div>
  );
}
