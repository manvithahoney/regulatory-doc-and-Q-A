# Deploying to GitHub and Render

## 1. Push to GitHub
1. Create an empty repo at github.com/new (for example, `audit-rag-chat`). Don't add a README.
2. In the `rag-project` folder (the one containing `storybook-app`), run:
   git init
   git add .
   git commit -m "Audit assistant RAG chat"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/audit-rag-chat.git
   git push -u origin main
   (`.env` and `node_modules` are git-ignored, so your key is not uploaded.)

## 2. Create the Render web service
1. Go to render.com, sign in with GitHub, click **New → Web Service**, and pick your repo.
2. Settings:
   - Root Directory: `storybook-app`
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Instance type: Free
3. Under **Environment**, add:
   - `GEMINI_API_KEY` = your Gemini key (AIza... or AQ... from AI Studio)
4. Click **Create Web Service**. When it's live, Render gives you a URL like `https://audit-rag-chat.onrender.com`. That's your live demo.

Notes:
- The free plan sleeps after about 15 minutes idle. The first visit after that takes ~30-60 seconds.
- Rotate your key if it was ever pasted in chat or a public place.

## Local development (unchanged idea, two terminals)
- Terminal 1: `npm run dev:api` (starts the server on port 3001, reads `.env`)
- Terminal 2: `npm run dev` (opens http://localhost:5173, which forwards /api to port 3001)
- `.env` needs: `GEMINI_API_KEY=...` (rename from VITE_GEMINI_API_KEY)
