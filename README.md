# The Besties 💬

An AI-powered group chat with the All-In Podcast hosts: Chamath, Sacks, Jason, and Friedberg.

## Features

- 🎭 AI-generated responses with accurate personalities
- 📱 Mobile-friendly iMessage-style interface
- ⏱️ Daily message cap (500/day)
- 🔐 Secure API key handling via Netlify Functions

---

## Deployment Instructions

### Step 1: Set Up Your Anthropic API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Navigate to **Settings** → **Limits** and set a monthly spend limit ($20-50 recommended)
3. Go to **API Keys** and create a new key
4. Copy the key (you'll need it in Step 3)

### Step 2: Deploy to Netlify

**Option A: Deploy via GitHub (Recommended)**

1. Create a new GitHub repository
2. Upload all these files to the repository
3. Go to [netlify.com](https://netlify.com) and sign up/log in
4. Click **"Add new site"** → **"Import an existing project"**
5. Connect your GitHub and select the repository
6. Netlify will auto-detect the settings from `netlify.toml`
7. Click **"Deploy site"**

**Option B: Deploy via Drag & Drop**

1. Go to [netlify.com](https://netlify.com) and sign up/log in
2. Go to **Sites** → **"Add new site"** → **"Deploy manually"**
3. First, build locally:
   ```bash
   npm install
   npm run build
   ```
4. Drag the `dist` folder to Netlify
5. Note: You'll need to upload the `netlify/functions` folder separately or use GitHub method

### Step 3: Add Your API Key to Netlify

1. In Netlify, go to your site's dashboard
2. Navigate to **Site settings** → **Environment variables**
3. Click **"Add a variable"**
4. Set:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** Your API key from Step 1
5. Click **Save**
6. Go to **Deploys** and click **"Trigger deploy"** → **"Deploy site"**

### Step 4: Test It!

1. Visit your Netlify URL (something like `your-site-name.netlify.app`)
2. Start chatting with the besties!

---

## Customization

### Adjust Rate Limits

In `src/App.jsx`, modify this constant:

```javascript
const DAILY_CAP = 500;  // Total messages per day
```

### Change Site Name

Update the `<title>` in `index.html` and redeploy.

---

## Project Structure

```
besties-app/
├── index.html              # Entry HTML file
├── netlify.toml            # Netlify configuration
├── package.json            # Dependencies
├── vite.config.js          # Build configuration
├── src/
│   ├── main.jsx           # React entry point
│   ├── App.jsx            # Main app component
│   └── App.css            # All styles
└── netlify/
    └── functions/
        └── chat.js        # Serverless function (keeps API key secret)
```

---

## Troubleshooting

**"API key not configured" error**
- Make sure you added `ANTHROPIC_API_KEY` in Netlify's environment variables
- Trigger a new deploy after adding the variable

**Rate limit errors**
- Clear your browser's localStorage to reset the daily count
- The daily cap resets at midnight UTC

**Blank screen on mobile**
- Check browser console for errors
- Make sure all files were deployed correctly

---

## Cost Estimate

With the default rate limits:
- ~500 messages/day max
- Each message uses ~500-1000 tokens
- Estimated cost: $5-15/month with moderate usage

**Always set a spend limit in your Anthropic Console!**

---

Enjoy chatting with The Besties! 🎉
