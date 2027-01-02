# AI Whiteboard

Turn a text prompt into an editable diagram. Built with Next.js, Excalidraw and Groq.

## Features

- **AI generation** in five modes: diagram, flowchart, architecture, web mockup and mobile mockup
- **Editable output:** results are normal Excalidraw elements you can move, restyle and delete
- **Automatic layout** for diagram, flowchart and architecture modes
- **Canvas tools:** shapes, arrows, freehand, text, images and a floating properties toolbar
- **Notes, emoji and icons:** three note styles, an emoji picker and a searchable icon library
- **Autosave** to Postgres, with a preview thumbnail for each board
- **Dashboard:** create, archive, restore and permanently delete boards
- **PNG export**
- **Authentication** with Clerk

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Canvas | Excalidraw 0.18 |
| AI | Groq (`openai/gpt-oss-120b`) with a JSON schema response format |
| Database | Neon Postgres, Drizzle ORM |
| Auth | Clerk |
| UI | Tailwind CSS 4, shadcn/ui, lucide-react, emoji-picker-react |

## Getting started

### Prerequisites

- Node.js 20.9 or later
- A [Neon](https://neon.tech) database
- A [Clerk](https://clerk.com) application
- A [Groq](https://console.groq.com) API key

### Setup

```bash
git clone <your-repo-url>
cd ai-agentic-whiteboard
npm install
cp .env.example .env
```

Fill in `.env`:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `GROQ_API_KEY` | Groq API key |

Create the tables and start the app:

```bash
npm run db:push
npm run dev
```

Open http://localhost:3000.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Run the production build |
| `npm run db:generate` | Generate migrations |
| `npm run db:push` | Push the schema to the database |
| `npm run db:studio` | Open Drizzle Studio |

## How it works

1. The AI panel sends the prompt and the selected mode to `POST /api/ai`.
2. Groq returns nodes and connections as JSON.
3. The client lays out the graph and converts it to Excalidraw elements.
4. The new diagram is placed to the right of existing content.

### Layout algorithm

The model is good at deciding *what* connects to what, but its coordinates often overlap. For graph modes, the app ignores them:

1. A depth-first search marks edges that close a loop.
2. Each node is placed one level after its furthest parent.
3. Nodes on the same level are centred side by side. Architecture diagrams flow left to right, others top to bottom.
4. Loop arrows are routed around the outside of the diagram.

Mockup modes keep the model's positions, because placement is the point of a mockup.

## Project structure

```
app/
  api/
    ai/           AI generation
    projects/     Board create, list, archive, restore, delete
    users/        User record on first sign-in
    whiteboard/   Save board contents
  dashboard/      Board list and archive
  workspace/      Editor page
components/
  workspace/      Canvas, AI panel, notes/emoji/icons, header
  custom/         Dashboard and auth screens
  ui/             Shared UI components
db/               Drizzle schema and client
```

## Data model

- `users`: account and credits (each new board uses one; new users get 3)
- `projects`: board name, owner and archive flag
- `whiteBoard`: elements, app state, files and preview for each board

## Known limitations

- `/api/ai` has no authentication or rate limit. **Do not deploy publicly until this is fixed.**
- Autosave runs after 10 seconds of inactivity. Closing the tab or switching to Doc before then can lose recent edits.
- The Save and Share buttons are not connected yet.
- The Doc tab is a placeholder.
- The AI creates new diagrams; it cannot edit existing ones.

## Roadmap

- [ ] Secure and rate-limit the AI route
- [ ] Reliable saving
- [ ] Prompt-based editing of existing diagrams
- [ ] Sharing
- [ ] Document editor
