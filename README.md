<div align="center">

# 🧠 Second Brain

**Your AI-Powered Personal Knowledge Manager**

*Capture anything. Find everything. Let AI connect the dots.*

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📖 Overview

Second Brain is a full-stack web application that helps you capture, organize, and retrieve knowledge using AI. Save text, URLs, and documents — the AI automatically generates titles, summaries, and tags. Ask questions in natural language, and the built-in **RAG (Retrieval-Augmented Generation)** engine finds the most relevant notes to give you accurate answers.

> **Why Second Brain?** Your brain is for having ideas, not storing them. Let Second Brain remember everything for you and surface the right information at the right time.

---

## ✨ Features

### Core
| Feature | Description |
|---------|-------------|
| 📥 **Multi-format Capture** | Save text, URLs (with auto-fetch), and PDF/TXT/MD files |
| 🤖 **AI Summarization** | Auto-generates titles, summaries, and tags from your content |
| 💬 **AI Chat Assistant** | Ask questions about your notes with streaming responses |
| 🔍 **RAG Retrieval** | Intelligent note retrieval using TF-IDF scoring with bi-gram matching |
| 🔎 **Full-text Search** | Search across titles, summaries, tags, and content |

### Organization
| Feature | Description |
|---------|-------------|
| 📁 **Folders** | Organize notes into custom collections |
| 🏷️ **Smart Tags** | Auto-generated tags with tag cloud browser |
| 📌 **Pin Notes** | Pin important notes to the top |
| 🔗 **Related Notes** | Discover connections based on shared tags |

### Experience
| Feature | Description |
|---------|-------------|
| 🌗 **Dark / Light Theme** | One-click theme toggle |
| ⌨️ **Keyboard Shortcuts** | `Ctrl+K` new note, `Ctrl+/` toggle chat, `?` show all |
| 📊 **Dashboard Stats** | Note count, tag count, weekly activity |
| 📤 **Export / Import** | JSON and Markdown export, JSON import |
| ✏️ **Inline Editing** | Edit titles, summaries, and content in-place |
| 🔔 **Toast Notifications** | Professional feedback for all actions |
| 📱 **Responsive Design** | Desktop and tablet optimized |

---

## 🧩 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐ │
│  │ Dashboard │  │ Note     │  │ Chat Panel        │ │
│  │ + Search  │  │ Detail   │  │ + Streaming       │ │
│  └─────┬─────┘  └─────┬────┘  └────────┬──────────┘ │
│        │              │               │              │
│  ┌─────▼──────────────▼───────────────▼────────────┐ │
│  │              Zustand State Store                 │ │
│  │         (useNotesStore + useChatStore)           │ │
│  └─────┬──────────────────────────────┬────────────┘ │
│        │                              │              │
│  ┌─────▼──────────┐  ┌───────────────▼────────────┐ │
│  │  Supabase       │  │  OpenRouter API            │ │
│  │  (DB + Auth)    │  │  + RAG Engine (client-side)│ │
│  └─────────────────┘  └──────────────────────────── │
└─────────────────────────────────────────────────────┘
```

### RAG (Retrieval-Augmented Generation)

When you ask a question in the chat, Second Brain doesn't just dump all your notes — it uses a **client-side RAG engine** to find the most relevant ones:

1. **Tokenize** — Your question is broken into terms (with stop-word removal for EN/VI)
2. **TF-IDF Score** — Each note is scored using term frequency × inverse document frequency
3. **Boost** — Title matches get 3× weight, tags 2.5×, summaries 1.5×
4. **Bi-gram** — Consecutive word matches (phrases) get bonus points
5. **Top-K** — Only the top 8 most relevant notes (with full content) are sent to the AI

This means the AI gives **better answers** while using **less tokens** — even if you have hundreds of notes.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | React 19 + TypeScript 6 + Vite 8 |
| **Styling** | Tailwind CSS 3.4 + CSS Variables |
| **State** | Zustand 4.5 |
| **AI** | OpenRouter API (NVIDIA Nemotron 3 Super) |
| **RAG** | Client-side TF-IDF with bi-gram matching |
| **Database** | Supabase (PostgreSQL + Auth + RLS) |
| **Animations** | Framer Motion |
| **Markdown** | react-markdown + remark-gfm |
| **Fonts** | Space Grotesk + DM Sans + IBM Plex Mono |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Supabase](https://supabase.com) account (free tier works)
- [OpenRouter](https://openrouter.ai) API key (free models available)

### 1. Clone & Install

```bash
git clone https://github.com/TrungH2/Second_Brain_AIG.git
cd Second_Brain
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

### 3. Database Setup

1. Open your [Supabase Dashboard](https://supabase.com/dashboard)
2. Go to **SQL Editor**
3. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it
4. Go to **Authentication → Providers → Email** and disable "Confirm email" for easier testing

### 4. Run

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Preview Mode

> If you don't set Supabase credentials, the app runs in **Preview Mode** — notes are stored in memory only. Great for trying the UI and AI features without a database.

---

## 📁 Project Structure

```
Second_Brain/
├── public/                     # Static assets
├── src/
│   ├── components/
│   │   ├── CaptureModal.tsx    # Note creation (text/url/pdf)
│   │   ├── ChatPanel.tsx       # AI chat with RAG
│   │   ├── ConfirmDialog.tsx   # Custom confirmation dialogs
│   │   ├── ExportImport.tsx    # Export/Import modal
│   │   ├── FolderSidebar.tsx   # Folder navigation
│   │   ├── KeyboardShortcuts.tsx
│   │   ├── NoteCard.tsx        # Note card with highlighting
│   │   ├── NoteList.tsx        # Note list with filtering
│   │   ├── SearchBar.tsx       # Search + sort controls
│   │   └── StatsBar.tsx        # Dashboard statistics
│   ├── hooks/
│   │   ├── useAuth.ts          # Authentication hook
│   │   └── useTheme.ts         # Theme toggle hook
│   ├── pages/
│   │   ├── AuthPage.tsx        # Login / Sign up
│   │   ├── Dashboard.tsx       # Main dashboard
│   │   ├── LandingPage.tsx     # Public landing page
│   │   ├── NoteDetail.tsx      # Note detail + editing
│   │   └── TagsPage.tsx        # Tag cloud browser
│   ├── services/
│   │   ├── openrouter.ts       # AI service (summarize + chat)
│   │   ├── rag.ts              # 🆕 RAG retrieval engine
│   │   └── supabase.ts         # Supabase client
│   ├── store/
│   │   ├── useChatStore.ts     # Chat state management
│   │   └── useNotesStore.ts    # Notes state management
│   ├── types/                  # TypeScript definitions
│   └── utils/                  # Utility functions
├── supabase/
│   └── schema.sql              # Database schema + RLS
├── .env.example                # Environment template
└── tailwind.config.js          # Tailwind configuration
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + K` | Add new note |
| `Ctrl + /` | Toggle chat panel |
| `?` | Show keyboard shortcuts |
| `Esc` | Close modal / panel |

---

## 🔒 Security

- **Row Level Security (RLS)** — Each user can only access their own data
- **API Keys** — Stored in `.env` (gitignored, never committed)
- **Input Validation** — All forms validate before submission
- **Auth** — Supabase handles password hashing, sessions, and OAuth

> ⚠️ The OpenRouter API key is used client-side. For production, consider proxying API calls through Supabase Edge Functions.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

**Built with ❤️ using React, Supabase, and OpenRouter**

[Report Bug](https://github.com/TrungH2/Second_Brain/issues) · [Request Feature](https://github.com/TrungH2/Second_Brain/issues)

</div>
