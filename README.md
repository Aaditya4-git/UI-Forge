# UI-Forge ⚡

An AI-powered UI component generator. Describe a component, pick a framework, and get production-ready HTML/CSS/JS code in seconds.

## Features

- 🤖 AI generation using Google Gemini 2.5 Flash
- 🎨 Supports HTML+CSS, Tailwind CSS, Bootstrap, and vanilla JS
- ⚡ Quick template chips to get started fast
- 👁️ Live preview of the generated component
- 📋 Copy code with visual checkmark feedback
- 📥 Download as a .html file
- 🔁 Regenerate if you don't like the result
- 🕐 Prompt history (last 10) saved in localStorage
- 🗑️ Delete individual history items or clear all
- 🌗 Dark / Light mode (preference saved in localStorage)
- 📱 Responsive layout — works on mobile too
- 📺 Fullscreen preview mode

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up your API key

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Open `.env` and paste your Gemini API key:

```
VITE_GEMINI_API_KEY=your_key_here
```

Get a free key at: https://aistudio.google.com/app/apikey

### 3. Run the app

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Project Structure

```
ui-forge/
├── index.html                  # HTML entry point
├── vite.config.js              # Vite config
├── tailwind.config.js          # Tailwind config
├── postcss.config.js           # PostCSS config
├── package.json
├── .env.example                # Template for your API key
├── .gitignore
└── src/
    ├── main.jsx                # React entry point
    ├── index.css               # Global styles + Tailwind
    ├── App.jsx                 # Routes + dark mode state
    ├── components/
    │   └── Navbar.jsx          # Top navigation bar
    └── pages/
        ├── Home.jsx            # Main generator page
        └── Nopage.jsx          # 404 page
```

---

## Build for production

```bash
npm run build
```

Output goes to the `dist/` folder. Deploy to Vercel, Netlify, or any static host.

---

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- Google Gemini API (`@google/genai`)
- Monaco Editor (`@monaco-editor/react`)
- React Router DOM
- React Select
- React Toastify
- React Spinners
- React Icons
