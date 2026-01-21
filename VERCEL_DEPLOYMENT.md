# Vercel Deployment Guide

## Prerequisites
1. A Vercel account (sign up at https://vercel.com)
2. A GitHub, GitLab, or Bitbucket account
3. Your Gemini API key from Google AI Studio (https://aistudio.google.com)

## Deployment Steps

### Option 1: Deploy via GitHub (Recommended)

1. **Push your project to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/ai-powered-load-eligibility-advisor.git
   git branch -M main
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com/dashboard
   - Click "New Project"
   - Select "Import Git Repository"
   - Paste your GitHub repo URL
   - Click "Continue"

3. **Configure Environment Variables**
   - In the Vercel project settings, go to "Environment Variables"
   - Add the following:
     - Key: `VITE_GEMINI_API_KEY`
     - Value: `your_actual_gemini_api_key`
   - Add again:
     - Key: `GEMINI_API_KEY`
     - Value: `your_actual_gemini_api_key`
   - Click "Save"

4. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete
   - Your project will be live!

### Option 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel
   ```

3. **Follow the prompts**
   - Link to your Vercel account
   - Set project name
   - Select project settings (keep defaults)
   - Add environment variables when prompted

4. **Set Environment Variables**
   After deployment, go to your Vercel project dashboard and:
   - Go to Settings → Environment Variables
   - Add `VITE_GEMINI_API_KEY` with your API key
   - Add `GEMINI_API_KEY` with your API key
   - Redeploy the project

## Getting Your Gemini API Key

1. Visit https://aistudio.google.com
2. Click "Create API Key"
3. Select or create a Google Cloud project
4. Copy the API key
5. Add it to Vercel environment variables

## Project Structure

```
├── api/
│   └── loanadvisor.ts          # Vercel serverless function
├── src/
│   ├── components/             # React components
│   ├── services/              # API services
│   └── App.tsx               # Main app
├── vercel.json               # Vercel configuration
├── vite.config.ts            # Vite configuration
└── package.json              # Dependencies
```

## What Gets Deployed

- **Frontend**: React app built with Vite (output to `dist/`)
- **Backend**: Serverless functions in `api/` folder
- The `/api/loanAdvisor` endpoint handles loan eligibility analysis

## Troubleshooting

### Build fails
- Ensure Node.js version is compatible (Vercel uses Node.js 18.x by default)
- Check that all dependencies are in `package.json`

### API calls fail
- Verify `GEMINI_API_KEY` is set in Environment Variables
- Check that the API key is valid and has quota remaining
- Look at Vercel Functions logs for error details

### Frontend can't reach API
- The API is automatically available at `/api/loanAdvisor`
- Ensure `geminiService.ts` calls the correct endpoint

## Environment Variables Needed

| Variable | Value | Where to get |
|----------|-------|--------------|
| `VITE_GEMINI_API_KEY` | Your Gemini API key | https://aistudio.google.com |
| `GEMINI_API_KEY` | Your Gemini API key | https://aistudio.google.com |

## After Deployment

Your app will be live at: `https://your-project.vercel.app`

To redeploy:
- Push to your main branch on GitHub
- Vercel will automatically rebuild and deploy
- Or use `vercel` command in CLI

## Support

- Vercel docs: https://vercel.com/docs
- Gemini API docs: https://ai.google.dev/docs
