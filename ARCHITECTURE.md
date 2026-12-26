# VALORANT Teammate Finder – Architecture

## Tech Stack
- **Frontend:** React.js (Vite) + Tailwind CSS
- **Backend:** Node.js + Express.js (ES Modules)
- **Database:** MongoDB Atlas + Mongoose
- **Authentication:** JWT + bcrypt
- **Real-time:** Socket.IO
- **Deployment:** Vercel (Frontend) + Render (Backend)

## Architecture Pattern
Modular monolithic backend (`Routes -> Controllers -> Services -> Middleware -> Mongoose Models`) with no Redis, Kafka, or microservices initially.

## Repository Layout
- `frontend/` — React + Vite + Tailwind CSS application
- `backend/` — Express + Socket.IO + Mongoose API server

## Backend Modules
1. **Auth** — Signup, login, JWT verification (implemented)
2. **Profile** — Rank, server, agents, roles
3. **Discovery** — Find and filter players
4. **Matchmaking** — Compatibility scoring
5. **Requests** — Send/accept teammate requests
6. **Party** — Create and join parties
7. **Chat** — Real-time messaging
8. **Notifications** — Live alerts

## Database Collections
| Collection | Stores |
| --- | --- |
| `Users` | Account details |
| `PlayerProfiles` | Gaming information |
| `TeammateRequests` | Player requests |
| `Parties` | Party details and members |
| `Conversations` | Chat participants |
| `Messages` | Chat messages |
| `Notifications` | *(Optional)* Persistent alerts across sessions |

## Development Order
1. Authentication
2. Player profile
3. Find teammates
4. Matchmaking algorithm
5. Teammate requests
6. Party system
7. Real-time chat
8. Deployment
