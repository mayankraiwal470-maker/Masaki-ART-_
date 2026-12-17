# Artist Academy — AI Art Teacher

A deployable starter web app with:
- Real image-vision analysis of the uploaded reference image
- Personalized, medium-specific art lessons
- Side-by-side reference and finished-artwork AI feedback
- Browser text-to-speech lesson reading
- Responsive web interface

## Important: credentials and hosting

This project is source code, not a hosted public website. To make the AI work, the project owner must:
1. Have an OpenAI API account with API access and billing enabled.
2. Create an API key.
3. Deploy this Node.js project to a trusted Node hosting provider.
4. Add `OPENAI_API_KEY` as a **server-side environment variable** in the hosting dashboard. Never put it in `public/`, frontend JavaScript, or a public repository.

Do not share your API key in chat or send it to anyone.

## Run locally

Install Node.js 20 or newer.

```bash
npm install
```

Copy `.env.example` to `.env`, then add your key to `.env`:

```env
OPENAI_API_KEY=your_secret_key_here
OPENAI_MODEL=gpt-4.1-mini
PORT=3000
```

Start the app:

```bash
npm start
```

Open `http://localhost:3000`.

## API endpoints

### `GET /api/health`
Returns whether the server has an API key configured and which model is selected. It never returns the key.

### `POST /api/analyze`
Multipart form fields:
- `image`: JPG, PNG or WEBP image (max 10 MB)
- `medium`: Watercolor, Pencil Sketch, Colored Pencil, Pen and Ink, Acrylic Painting, or Digital Art
- `level`: Beginner or Intermediate
- `language`: English or Hindi

Returns image-specific analysis and structured lesson steps.

### `POST /api/feedback`
Multipart form fields:
- `reference`: original reference image
- `artwork`: finished artwork
- `medium`: selected medium

Returns constructive visual comparison feedback.

## Security notes

- API key is read only by the server from environment variables.
- Uploaded files are processed in memory and are not intentionally saved to disk.
- File type and size are checked.
- AI endpoints have a basic per-IP rate limit. For a public production app, add user authentication, per-user quotas, abuse monitoring, HTTPS, privacy disclosures, and storage/retention controls as needed.
- API usage may incur charges. Review the provider's current pricing and usage limits before sharing the app publicly.

## Current limitations

- Lessons and uploads are held in the browser session; persistent accounts and cloud artwork storage are not included.
- Voice uses the browser's speech synthesis and available system voices.
- Visual step descriptions are generated, but the app does not yet generate separate image demonstrations.
- Spotify embeds and background music are not included in this starter backend.
- Hindi output depends on the model's language performance; review lesson translations for technical accuracy.


## Install on Android (PWA)

After deploying this app to a website with HTTPS:
1. Open the website in Chrome on your Android phone.
2. Tap Chrome's three-dot menu.
3. Choose **Install app** or **Add to Home screen** (wording varies by Chrome version).
4. Confirm. Artist Academy will appear on your Home Screen and open in an app-like window.

The PWA shell can open while offline, but AI image analysis and artwork feedback require an internet connection and a working backend/API key. This is an installable web app, not yet a separately compiled APK. A native APK can be packaged later using Android Studio/Capacitor.
