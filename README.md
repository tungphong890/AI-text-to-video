# 🎬 ArcStudio

**AI-powered image and video generation studio** — Create character-consistent images with Google Gemini, then animate them into videos with Seedance 1.5 Pro (Bytedance Ark).

Built with Next.js 16 (App Router), TypeScript, and TailwindCSS.

---

## ✨ Features

- **Text-to-Image** — Generate high-quality images from text prompts using Gemini 2.0 Flash Image Generation
- **Image-to-Video** — Animate any image into a cinematic video clip using Seedance 1.5 Pro
- **Character Consistency** — Create named characters with a reference image bank (up to 4 images). Each new generation passes thought signatures and reference images to maintain visual consistency across scenes
- **Multi-turn Context** — Uses Gemini's multi-turn chat API to preserve character identity across multiple image generations
- **Async Video Pipeline** — Video generation is asynchronous with smart exponential-backoff polling
- **Character Manager** — Full CRUD for character sessions from the sidebar UI

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   FRONTEND (Next.js)                      │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐  │
│  │ Image Studio│  │ Video Studio│  │ Character Manager│  │
│  │  (Gemini)   │  │ (Seedance)  │  │ (Reference Bank) │  │
│  └──────┬──────┘  └──────┬──────┘  └────────┬─────────┘  │
└─────────┼───────────────┼──────────────────┼─────────────┘
          │               │                   │
┌─────────▼───────────────▼──────────────────▼─────────────┐
│                  BACKEND (Next.js API Routes)              │
│  /api/generate-image   /api/generate-video   /api/char... │
└─────────┬───────────────────────┬────────────────────────┘
          │                       │
   ┌──────▼──────┐         ┌──────▼──────┐
   │ Google      │         │ Bytedance   │
   │ Gemini API  │         │ Ark API     │
   └─────────────┘         └─────────────┘
```

---

## 📋 Prerequisites

| Requirement | Version |
|-------------|---------|
| Node.js | >= 18.x (20 LTS or 24 recommended) |
| npm | >= 9.x |
| Google Gemini API key | [Get here](https://aistudio.google.com/app/apikey) |
| Bytedance Ark API key | [Get here](https://www.volcengine.com/product/ark) |

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/tungphong890/AI-text-to-video.git
cd AI-text-to-video
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and fill in your API keys:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
ARK_API_KEY=your_ark_api_key_here
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you will be redirected to the studio at `/studio`.

---

## 📁 Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── generate-image/route.ts      ← POST: Gemini image generation
│   │   ├── generate-video/route.ts      ← POST: Seedance video task creation
│   │   ├── poll-video/route.ts          ← GET:  Poll video task status
│   │   └── character/
│   │       ├── create/route.ts          ← POST: Create character
│   │       ├── [id]/route.ts            ← GET / PATCH / DELETE character
│   │       └── list/route.ts            ← GET:  List all characters
│   ├── studio/
│   │   ├── page.tsx                     ← Main studio UI
│   │   └── components/
│   │       ├── CharacterManager.tsx     ← Character sidebar with CRUD
│   │       ├── ImagePanel.tsx           ← Image display + download
│   │       ├── VideoPanel.tsx           ← Video player + status
│   │       └── PromptEditor.tsx         ← Textarea prompt input
│   ├── layout.tsx
│   └── page.tsx                         ← Redirects to /studio
├── hooks/
│   └── useStudioPipeline.ts             ← Image→Video pipeline hook
├── lib/
│   ├── character-store.ts               ← In-memory character sessions
│   ├── gemini.ts                        ← Gemini API client
│   └── seedance.ts                      ← Seedance/Ark API client
├── types/
│   └── index.ts                         ← Shared TypeScript types
├── .env.local.example                   ← Environment variable template
├── vercel.json                          ← Vercel function timeout config
└── requirements.txt                     ← Dependency reference
```

---

## 🔌 API Reference

### `POST /api/generate-image`

Generate an image using Gemini. Optionally bind to a character for consistency.

**Request body:**
```json
{
  "prompt": "A warrior standing at the edge of a cliff at sunset",
  "characterId": "optional-character-uuid",
  "aspectRatio": "16:9",
  "resolution": "1K",
  "useSearch": false
}
```

**Response:**
```json
{
  "imageBase64": "iVBORw0KGgo...",
  "text": "Optional caption from model",
  "groundingMetadata": null
}
```

---

### `POST /api/generate-video`

Create an async video generation task from an image using Seedance 1.5 Pro.

**Request body:**
```json
{
  "prompt": "The warrior walks forward, wind moves their cloak. Cinematic dolly shot.",
  "imageBase64": "iVBORw0KGgo...",
  "duration": 5,
  "cameraFixed": false
}
```

**Response:**
```json
{
  "taskId": "task_abc123",
  "status": "pending"
}
```

---

### `GET /api/poll-video?taskId=task_abc123`

Poll the status of a video generation task.

**Response:**
```json
{
  "taskId": "task_abc123",
  "status": "succeeded",
  "videoUrl": "https://..."
}
```

Possible `status` values: `pending` | `running` | `succeeded` | `failed`

---

### `POST /api/character/create`

Create a new character session for consistent image generation.

**Request body:**
```json
{
  "name": "Aria",
  "styleDescriptor": "young woman, silver hair, black leather jacket, blue eyes"
}
```

**Response:** Full `CharacterReference` object with generated `id`.

---

### `GET /api/character/list`

Returns an array of all characters, sorted newest first.

---

### `GET /api/character/:id`

Fetch a single character by ID. Returns `404` if not found.

---

### `PATCH /api/character/:id`

Update character fields (e.g., name, styleDescriptor).

---

### `DELETE /api/character/:id`

Delete a character and its reference images.

---

## 🎭 Character Consistency — How It Works

The hardest problem in generative AI storytelling is keeping a character looking the same across multiple images. ArcStudio solves this with a 3-layer approach:

### 1. Reference Image Bank (max 4 images)

Every time a character generates a new image, that image is added to the character's reference bank (keeping the 4 most recent). On the next generation, all 4 images are sent alongside the new prompt.

### 2. Thought Signatures

Gemini returns a `thought_signature` in each response. ArcStudio stores these and re-injects them as model turns in the next request. Without this, the model loses character identity between requests.

### 3. Multi-turn Chat

Instead of a single prompt call, ArcStudio constructs a multi-turn conversation where:
- Turn 1 (user): "Create the initial character" + reference images
- Turn 1 (model): Previous generated image + thought signature
- Turn 2 (user): New prompt with character context instructions

```
Generation 1 → Save image + thought_signature
Generation 2 → Send [ref images + sig] as history → model stays consistent
Generation 3 → Send [latest 4 ref images + latest sig] → model stays consistent
```

---

## 🎬 Image → Video Pipeline

```
1. Generate image with Gemini (text prompt + optional character)
         ↓
2. Click "Send to Video →" button
         ↓
3. Write motion prompt (e.g., "walks forward, cinematic dolly")
         ↓
4. POST /api/generate-video → get taskId (async)
         ↓
5. Frontend polls /api/poll-video every 5s (exponential backoff up to 15s)
         ↓
6. When status = 'succeeded' → video appears in VideoPanel
```

**Good motion prompts:**
```
"The character walks forward confidently, wind gently moving their hair. Cinematic dolly shot."

"Camera slowly circles around the character as they look at the horizon. Epic wide shot."

"Character turns to face camera, slight smile. Shallow depth of field, bokeh background."
```

---

## ⚙️ Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | ✅ Yes | Google AI Studio API key for Gemini image generation |
| `ARK_API_KEY` | ✅ Yes | Bytedance Ark API key for Seedance video generation |
| `ARK_BASE_URL` | No | Ark API base URL (default: `https://ark.ap-southeast.bytepluses.com/api/v3`) |
| `NEXT_PUBLIC_APP_URL` | No | Public URL of the app (default: `http://localhost:3000`) |
| `REDIS_URL` | No | Redis connection string for persistent character sessions |
| `R2_BUCKET_NAME` | No | Cloudflare R2 bucket name for video storage |
| `R2_ACCOUNT_ID` | No | Cloudflare account ID |
| `R2_ACCESS_KEY_ID` | No | R2 access key |
| `R2_SECRET_ACCESS_KEY` | No | R2 secret key |

---

## 🚢 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel

# Add environment variables
vercel env add GEMINI_API_KEY
vercel env add ARK_API_KEY
```

The included `vercel.json` configures function timeouts:
- `/api/generate-image` → 60s (Gemini can be slow with thinking enabled)
- `/api/generate-video` → 30s (task creation only)
- `/api/poll-video` → 10s

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t arcstudio .
docker run -p 3000:3000 \
  -e GEMINI_API_KEY=your_key \
  -e ARK_API_KEY=your_key \
  arcstudio
```

### Self-hosted with PM2

```bash
npm run build
npx pm2 start npm --name arcstudio -- start
npx pm2 save
```

---

## 🛠️ Development Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## 🔧 Troubleshooting

**"GEMINI_API_KEY is not configured"**
→ Make sure `.env.local` exists and contains your key. Restart the dev server after editing.

**"No image generated"**
→ Gemini occasionally returns text without an image. The system will auto-retry with a simplified prompt. If it persists, try a shorter/simpler prompt.

**Video stuck on "generating"**
→ Seedance 1.5 Pro can take 1–5 minutes. The UI polls every 5 seconds with backoff up to 15s. Check your ARK API key if it never completes.

**Character looks different each time**
→ Make sure you have selected the character in the sidebar before generating. The first generation sets the baseline reference — use a detailed, clear prompt for the best canonical image.

**Port already in use**
→ Next.js will automatically try the next available port (3001, 3002, etc.). The terminal will show the actual URL.

---

## 📖 References

- [Google Gemini Image Generation API](https://ai.google.dev/gemini-api/docs/image-generation)
- [Bytedance Ark API (Seedance)](https://www.volcengine.com/docs/82379)
- [ArcReel — Open Source AI Video Platform](https://github.com/ArcReel/ArcReel)
- [Next.js App Router Docs](https://nextjs.org/docs/app)

---

## 📄 License

MIT
