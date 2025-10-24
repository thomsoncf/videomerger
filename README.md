# 🎬 FFmpeg Video Merger

A serverless video merging application built on Cloudflare Workers, Containers, and React. Merge 2-5 videos using FFmpeg with automatic upload to R2 storage.

## Features

- 🎥 **Merge 2-5 videos** - Concatenate multiple MP4 videos into one
- ⚡ **Serverless architecture** - Powered by Cloudflare Workers and Containers
- 🔄 **FFmpeg processing** - Professional video concatenation in the cloud
- 💾 **R2 storage** - Automatic upload to Cloudflare R2
- 🎨 **Modern UI** - Clean, responsive React interface
- ✨ **Demo mode** - Try it instantly with pre-loaded test videos
- 📥 **Direct downloads** - Get your merged video immediately

## Tech Stack

- **Frontend**: Vite + React
- **Backend**: FastAPI (Python) running in Docker container
- **Video Processing**: FFmpeg
- **Infrastructure**: Cloudflare Workers + Containers
- **Storage**: Cloudflare R2
- **Deployment**: Wrangler

## Prerequisites

- Node.js 18+
- Docker
- A Cloudflare account
- Wrangler CLI installed (`npm install -g wrangler`)
- R2 bucket configured

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Copy the example file:
   ```bash
   cp .env.example .env
   ```
   
   Fill in your R2 credentials in `.env` (for local dev only - never commit!)

3. **Run development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:8787](http://localhost:8787) in your browser.

4. **Build for production**
   ```bash
   npm run build
   ```

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions on:
- Setting up production secrets
- Deploying to Cloudflare
- Environment variable configuration

Quick deploy:
```bash
# Set secrets (first time only)
wrangler secret put R2_ACCESS_KEY
wrangler secret put R2_SECRET_KEY

# Build and deploy
npm run build
wrangler deploy
```

## Project Structure

```
.
├── src/
│   ├── index.ts          # Cloudflare Worker (routing logic)
│   ├── App.jsx           # React frontend
│   ├── App.css           # Styles
│   └── main.jsx          # React entry point
├── app.py                # FastAPI backend (FFmpeg processing)
├── Dockerfile            # Container configuration
├── wrangler.jsonc        # Cloudflare Workers config
├── index.html            # HTML template
└── DEPLOYMENT.md         # Deployment instructions
```

## How It Works

1. **User submits 2-5 video URLs** via the React frontend
2. **Worker routes `/api/*` requests** to the container backend
3. **FastAPI container**:
   - Downloads videos from URLs
   - Concatenates them using FFmpeg
   - Uploads result to R2 storage
4. **User receives download link** to the merged video

## Environment Variables

### Production (via Wrangler Secrets)
- `R2_ACCESS_KEY` - Your R2 access key (secret)
- `R2_SECRET_KEY` - Your R2 secret key (secret)

### Worker Config (wrangler.jsonc)
- `R2_BUCKET_NAME` - Your R2 bucket name
- `R2_ENDPOINT` - Your R2 endpoint URL

## API Endpoints

### `POST /api/merge`

Merge multiple videos.

**Request body:**
```json
{
  "videos": [
    "https://videos.demoflair.com/1.mp4",
    "https://videos.demoflair.com/2.mp4"
  ]
}
```

**Response:**
```json
{
  "message": "Merge and upload successful",
  "r2_object_key": "4b110279-a635-497a-bfdb-2be3164551c8/output.mp4",
  "download_url": "https://videos.demoflair.com/4b110279-a635-497a-bfdb-2be3164551c8/output.mp4"
}
```

## Development

### Frontend Development
Edit `src/App.jsx` for UI changes. Hot reload is enabled.

### Backend Development
Edit `app.py` for FFmpeg processing logic. Requires container rebuild:
```bash
# Wrangler automatically rebuilds containers during dev
npm run dev
```

### Styling
Edit `src/App.css` and `src/index.css` for styling changes.

## Security

- ✅ Secrets stored in Wrangler encrypted storage
- ✅ `.env` files excluded from Git
- ✅ Environment variables for configuration
- ✅ CORS and input validation
- ⚠️ **Never commit secrets to Git!**

## Resources

- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Cloudflare Containers](https://developers.cloudflare.com/containers/)
- [Cloudflare R2](https://developers.cloudflare.com/r2/)
- [FFmpeg Documentation](https://ffmpeg.org/documentation.html)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)

## License

MIT

---

**Live Demo:** [videomerger.demoflair.com](https://videomerger.demoflair.com)
