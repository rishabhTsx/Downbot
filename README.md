![Downbot banner](./media/thumb.png)

# Downbot

Downbot is a full-stack, agentic AI chat application that combines real-time streaming, persistent conversations, web search, and user-specific memory in a minimal, responsive interface.

[Live Demo](https://downbot-iota.vercel.app/) · [GitHub Repository](https://github.com/rishabhTsx/Downbot)

## Features

- **AI chat with streaming responses** — responses arrive incrementally through Server-Sent Events (SSE), with a live thinking indicator and Markdown rendering.
- **Agentic tool calling** — a LangChain agent uses tools when needed, including Tavily web search through the Model Context Protocol (MCP).
- **Persistent user memory** — custom memory tools retrieve and update user-specific context in MongoDB across conversations and sessions.
- **Context-aware conversations** — previous user and assistant messages are supplied to the agent when continuing a conversation.
- **Automatic chat titles** — a dedicated Groq model generates concise, structured titles from the first message using Zod validation.
- **Conversation history** — create new chats, revisit saved conversations, and load messages on demand from the history sidebar.
- **Authentication and session management** — email/password registration, login, account profile, logout, protected routes, and automatic access-token refresh.
- **Responsive interface** — mobile-friendly navigation, an auto-resizing message composer, keyboard shortcuts, system-aware light/dark themes, and GitHub-flavored Markdown for code blocks, tables, and links.
- **Frontend performance** — optimistic user messages, cached conversation messages, deduplicated requests, memoized components, and isolated rendering of the in-flight response to avoid re-rendering the entire thread for every token.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS v4, React Router, Lucide React |
| State management | Redux Toolkit, Redux Thunk, React Redux |
| API and streaming | Axios (authentication), Fetch API, Server-Sent Events |
| Backend | Node.js, Express.js, JavaScript ES modules |
| Database | MongoDB, Mongoose |
| AI orchestration | LangChain `createAgent`, Zod, MCP adapters |
| AI models | Cohere Command A+ (`command-a-plus-05-2026`) via the OpenAI-compatible API; Groq Qwen (`qwen/qwen3.8-27b`) for titles |
| Agent tools | Tavily MCP, custom MongoDB-backed memory tools |
| Authentication | JWT access/refresh tokens, bcrypt, HTTP-only cookies |
| Testing | Node.js test runner, Supertest, MongoDB Memory Server, Vitest, React Testing Library |
| Deployment | Vercel (frontend), Render (backend) |

## Architecture

Downbot is an npm-workspaces monorepo with a feature-based frontend and a layered REST API. The AI agent runs on the server; model credentials and tool configuration never need to be sent to the browser.

```mermaid
flowchart TD
    UI[React UI] --> Hooks[Hooks and Redux Toolkit]
    Hooks --> API[API clients: Axios and Fetch]
    API -->|HTTP requests| Proxy[Same-origin API proxy]
    Proxy --> Express[Express routes and middleware]
    Express --> Controller[Controllers]
    Controller --> DAO[Data access objects]
    DAO --> DB[(MongoDB)]
    Controller -->|New chat| Title[Groq title generation]
    Controller --> Agent[LangChain agent]
    Agent --> Model[Cohere chat model]
    Agent -->|MCP| Tavily[Tavily search tools]
    Agent --> Memory[User memory tools]
    Memory --> DAO
    Controller -->|SSE response| API
```

### Project structure

```text
Downbot/
├── backend/
│   ├── src/
│   │   ├── config/       # Environment validation and database connection
│   │   ├── routes/       # Auth and conversation endpoints
│   │   ├── controller/   # HTTP handlers and agent orchestration
│   │   ├── DAO/          # User, conversation, message and context access
│   │   ├── models/       # Mongoose schemas
│   │   ├── services/ai/  # Chat model, title generation and memory tools
│   │   ├── middleware/   # Authentication, validation and error handling
│   │   ├── validators/   # Request validation rules
│   │   ├── types/        # JSDoc domain and response contracts
│   │   └── utils/        # JWT and API response utilities
│   └── test/            # Backend tests
├── frontend/
│   └── src/
│       ├── app/         # Router and Redux store
│       ├── features/
│       │   ├── auth/    # Authentication and session lifecycle
│       │   └── conversation/ # Chat, history and streaming
│       │       ├── API/   # HTTP and SSE clients
│       │       ├── State/ # Redux slice and selectors
│       │       ├── Hooks/ # Request and state orchestration
│       │       └── UI/    # Pages and components
│       └── styles.css   # Tailwind theme and responsive styling
├── media/               # Project banner
├── package.json         # Workspace scripts
└── vercel.json          # Frontend deployment and API rewrites
```

Both frontend features follow the `API / State / Hooks / UI` structure. Hooks coordinate requests and Redux actions, while UI components consume selectors and render state. On the backend, controllers coordinate DAOs and AI integrations, separating request handling from persistence.

### AI message lifecycle

1. The authenticated client sends a message to the conversation API, optionally including an existing conversation ID.
2. The server generates a title for a new chat, or verifies ownership of an existing chat.
3. Previous messages are loaded from MongoDB and the new user message is saved.
4. The LangChain agent receives the conversation history. It can call Tavily MCP tools for web search and custom tools to retrieve or update persistent user context.
5. The server sends the conversation ID and title, followed by incremental AI message chunks over SSE.
6. The frontend consumes the stream, updates the active reply in Redux, and commits the finished reply to the conversation. The server persists the assistant response in MongoDB.

### Data model

| Collection | Purpose |
| --- | --- |
| Users | Account identity, hashed password and refresh session |
| Conversations | User-owned chat metadata and generated titles |
| Messages | User and assistant message content associated with a conversation |
| Contexts | Persistent user-specific context accessible through memory tools |

## API Overview

All endpoints use the `/api/v1` prefix. Conversation endpoints require a valid bearer access token.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account and establish a session |
| POST | `/auth/login` | Authenticate and establish a session |
| POST | `/auth/refresh` | Rotate the refresh token and obtain a new access token |
| POST | `/auth/logout` | Revoke the refresh session and clear its cookie |
| GET | `/auth/me` | Retrieve the authenticated user's profile |
| POST | `/conversation` | Create or continue a conversation and stream the AI response |
| GET | `/conversation` | Retrieve the current user's conversations |
| GET | `/conversation/messages/:conversationId` | Retrieve messages for an owned conversation |

Example conversation request (omit `conversation` to start a new chat):

```json
{
  "content": "Explain how server-sent events work."
}
```

Example SSE response:

```text
data: {"conversationId":"<conversation-id>","title":"How Server-Sent Events Work"}

data: {"chunk":"Server-Sent Events allow a server to stream updates..."}
```

See the [backend authentication API documentation](./backend/README.md) for detailed auth request and response examples.

## Getting Started

### Prerequisites

- Node.js **22.22+** and npm
- MongoDB (local instance or MongoDB Atlas)
- Groq and Cohere API keys
- A configured Tavily MCP server URL

### 1. Install dependencies

```bash
git clone https://github.com/rishabhTsx/Downbot.git
cd Downbot
npm install
```

### 2. Configure the environment

Copy `backend/.env.example` to `backend/.env` and populate the following variables:

```dotenv
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/downbot
GROQ_API_KEY=your_groq_api_key
COHERE_API_KEY=your_cohere_api_key
TAVILY_URL=your_tavily_mcp_server_url
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
```

Generate two different signing secrets (run twice):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use distinct secrets of at least 32 characters. Never commit `.env` or expose API keys to the frontend.

> The backend example defaults to port `5001`, but the current [Vite proxy](./frontend/vite.config.js) targets `127.0.0.1:3000`. Use `PORT=3000` as shown above, or update the proxy target to match your chosen backend port. The app discovers Tavily MCP tools during startup, so its URL must be configured and reachable.

### 3. Start the application

```bash
npm run dev
```

Open **http://127.0.0.1:5173**. The workspace script starts both the frontend and backend. Use the same hostname throughout testing so session cookies work consistently.

## Authentication and Security

- Passwords are hashed with bcrypt (10 rounds); registration validates password length and complexity.
- Access JWTs expire after 15 minutes. They are held in Redux memory rather than local or session storage.
- Refresh JWTs expire after seven days and are stored in an HTTP-only, `SameSite=Strict` cookie scoped to `/api/v1/auth`, with `Secure` enabled in production.
- Refresh-token rotation uses atomic comparison against the stored token, and concurrent refresh requests within a tab share one promise.
- One active refresh session is supported per account; a new login replaces the previous refresh session. Logout revokes refresh access; issued access tokens remain valid until expiry.
- Protected conversation endpoints verify the authenticated user's ownership before loading or continuing a conversation.
- Failed login and registration requests are rate-limited to 30 attempts per IP per 15 minutes. The current limiter uses in-memory storage.
- Raw HTML is not rendered in AI Markdown responses. Session cleanup also clears frontend conversation state.

## Testing and Build

```bash
npm run lint
npm test
npm run build
```

The repository includes tests for authentication, session rotation, conversation/message persistence, API retry behavior, SSE parsing, protected routes, chat streaming, and Markdown rendering. Backend tests use `mongodb-memory-server`, which may download a MongoDB binary on first run. The auth integration tests import the application, so the current AI/MCP startup configuration may also need to be available when running them.

## Deployment

The frontend is configured for Vercel and the backend for Render. [`vercel.json`](./vercel.json) builds `frontend/dist`, forwards `/api/*` requests to the deployed Express backend, and falls back to `index.html` for client-side routes.

For another deployment environment, serve the frontend over HTTPS, forward `/api/*` without stripping the prefix, and preserve streaming responses. Keep the frontend and API on the same public origin to preserve the cookie-based session flow. Configure `NODE_ENV=production`, the database connection, JWT secrets, and AI provider settings on the backend; run `npm start`. Configure trusted proxies explicitly for production rate limiting.

## Current Scope

The project is currently a text-based AI assistant with web search and persistent memory. The two configured models have distinct roles (chat and title generation); there is no user-facing model switcher. File uploads, explicit RAG document retrieval, OAuth, email verification, password reset, and conversation deletion are not implemented in the current codebase.

## Author

**Rishabh Tripathi** — [Portfolio](https://rishabhtripathiportfolio.vercel.app/) · [GitHub](https://github.com/rishabhTsx) · [LinkedIn](https://www.linkedin.com/in/tripathi-rishabh/)
