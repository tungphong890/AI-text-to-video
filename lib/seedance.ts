import type { VideoGenOptions, VideoTask } from '@/types';

const ARK_BASE_URL =
  process.env.ARK_BASE_URL || 'https://ark.ap-southeast.bytepluses.com/api/v3';

export async function createVideoTask(options: VideoGenOptions): Promise<VideoTask> {
  const { prompt, imageBase64, imageUrl, duration = 5, cameraFixed = false } = options;

  const content: any[] = [
    {
      type: 'text',
      text: `${prompt} --duration ${duration} --camerafixed ${cameraFixed}`,
    },
  ];

  if (imageBase64) {
    content.push({
      type: 'image_url',
      image_url: {
        url: `data:image/png;base64,${imageBase64}`,
      },
    });
  } else if (imageUrl) {
    content.push({
      type: 'image_url',
      image_url: { url: imageUrl },
    });
  }

  const response = await fetch(`${ARK_BASE_URL}/contents/generations/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.ARK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'seedance-1-5-pro-251215',
      content,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Seedance API error: ${err}`);
  }

  const data = await response.json();
  return {
    taskId: data.id,
    status: 'pending',
  };
}

export async function pollVideoTask(taskId: string): Promise<VideoTask> {
  const response = await fetch(
    `${ARK_BASE_URL}/contents/generations/tasks/${taskId}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.ARK_API_KEY}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Poll error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    taskId,
    status: data.status,
    videoUrl: data.content?.find((c: any) => c.type === 'video_url')?.video_url?.url,
    error: data.error?.message,
  };
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export async function pollUntilDone(
  taskId: string,
  onProgress?: (status: string) => void,
  maxWaitMs = 300_000
): Promise<string> {
  const startTime = Date.now();
  let interval = 3000;

  while (Date.now() - startTime < maxWaitMs) {
    const task = await pollVideoTask(taskId);
    onProgress?.(task.status);

    if (task.status === 'succeeded' && task.videoUrl) {
      return task.videoUrl;
    }
    if (task.status === 'failed') {
      throw new Error(task.error || 'Video generation failed');
    }

    await sleep(interval);
    interval = Math.min(interval * 1.3, 10_000);
  }

  throw new Error('Video generation timed out');
}
