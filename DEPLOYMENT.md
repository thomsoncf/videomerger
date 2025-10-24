# Deployment Guide

## Setting Up Secrets

This application requires R2 credentials to be set as secrets. **Never commit secrets to Git!**

### For Production (Cloudflare)

Set your secrets using the Wrangler CLI:

```bash
# Set R2 Access Key
wrangler secret put R2_ACCESS_KEY
# Enter your R2 access key when prompted

# Set R2 Secret Key
wrangler secret put R2_SECRET_KEY
# Enter your R2 secret key when prompted
```

### For Local Development

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and fill in your actual values:
   ```env
   R2_ACCESS_KEY=your_actual_access_key
   R2_SECRET_KEY=your_actual_secret_key
   R2_BUCKET_NAME=ffmpeg
   R2_ENDPOINT=https://e9dcd930400daa89a5813ed389f8d9a5.r2.cloudflarestorage.com
   ```

3. **Important:** Never commit `.env` to Git! It's already in `.gitignore`.

## Deployment Steps

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build the frontend:
   ```bash
   npm run build
   ```

3. Set production secrets (first time only):
   ```bash
   wrangler secret put R2_ACCESS_KEY
   wrangler secret put R2_SECRET_KEY
   ```

4. Deploy:
   ```bash
   wrangler deploy
   ```

## Environment Variables

### Worker (Non-Secret)
These are defined in `wrangler.jsonc` under `vars`:
- `R2_BUCKET_NAME` - Your R2 bucket name
- `R2_ENDPOINT` - Your R2 endpoint URL

### Container (Secrets)
These must be set via `wrangler secret put`:
- `R2_ACCESS_KEY` - R2 access key (secret)
- `R2_SECRET_KEY` - R2 secret key (secret)

## Verifying Secrets

To list your configured secrets:
```bash
wrangler secret list
```

To update a secret:
```bash
wrangler secret put SECRET_NAME
```

To delete a secret:
```bash
wrangler secret delete SECRET_NAME
```
