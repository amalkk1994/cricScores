# 🏏 CricScores - Live Cricket Scores Application

A full-stack web application that replicates the core functionality of Cricbuzz for tracking live cricket scores. Built with React.js and Express.js.

![Cricket Scores App](https://via.placeholder.com/800x400?text=CricScores+Preview)

## ✨ Features

### Core Features
- **Live Cricket Scores** - Real-time updates with polling (configurable interval)
- **Match List View** - Team names, match status (Live/Upcoming/Finished), current score, overs
- **Match Details Page** - Ball-by-ball commentary, batting/bowling scorecards, partnership details
- **Recent Overs Visualization** - Visual display of recent deliveries
- **Series & Tournament Listing** - IPL, World Cup, bilateral series, and more

### UI/UX Features
- 🌙 **Dark/Light Mode** - Toggle between themes with persistence
- 📱 **Mobile-First Design** - Fully responsive layout
- 💎 **Premium Aesthetics** - Glassmorphism, gradients, smooth animations
- ⚡ **Real-time Updates** - Auto-refreshes live match data

## 🛠️ Tech Stack

### Frontend
- **React.js** - Functional components with hooks
- **React Router** - Client-side navigation
- **Tailwind CSS** - Utility-first styling
- **Vite** - Fast development and build tool

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment configuration

## 📁 Project Structure

```
cricScoresBeta/
├── client/                     # React Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   │   ├── Header.jsx
│   │   │   ├── MatchCard.jsx
│   │   │   ├── MatchStatus.jsx
│   │   │   ├── TeamInfo.jsx
│   │   │   ├── Commentary.jsx
│   │   │   ├── ScoreBoard.jsx
│   │   │   ├── RecentOvers.jsx
│   │   │   ├── Loading.jsx
│   │   │   └── Error.jsx
│   │   ├── pages/              # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── MatchDetails.jsx
│   │   │   └── Series.jsx
│   │   ├── hooks/              # Custom React hooks
│   │   │   ├── useMatches.js
│   │   │   ├── useMatchDetails.js
│   │   │   └── useSeries.js
│   │   ├── services/           # API layer
│   │   │   └── api.js
│   │   ├── context/            # React context
│   │   │   └── ThemeContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                     # Express Backend
│   ├── data/
│   │   └── matches.json        # Mock cricket data
│   ├── routes/
│   │   ├── matchRoutes.js
│   │   └── seriesRoutes.js
│   ├── controllers/
│   │   ├── matchController.js
│   │   └── seriesController.js
│   ├── server.js
│   ├── .env
│   └── package.json
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+

### Installation

1. **Clone the repository**
   ```bash
   cd cricScoresBeta
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

1. **Start the Backend Server** (Terminal 1)
   ```bash
   cd server
   npm start
   ```
   Server runs at `http://localhost:5000`

2. **Start the Frontend Dev Server** (Terminal 2)
   ```bash
   cd client
   npm run dev
   ```
   App opens at `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/matches` | Get all matches (supports `?status=live\|upcoming\|finished`) |
| GET | `/api/matches/:id` | Get match details by ID |
| GET | `/api/series` | Get all series (supports `?status=ongoing\|upcoming\|completed`) |
| GET | `/api/series/:id` | Get series details with matches |
| GET | `/api/health` | Health check endpoint |

### Example Response

```json
{
  "success": true,
  "count": 6,
  "data": [
    {
      "id": "1",
      "status": "live",
      "matchType": "T20",
      "teams": {
        "home": { "name": "Mumbai Indians", "shortName": "MI" },
        "away": { "name": "Chennai Super Kings", "shortName": "CSK" }
      },
      "innings": [
        { "battingTeam": "csk", "runs": 187, "wickets": 5, "overs": 20.0 },
        { "battingTeam": "mi", "runs": 142, "wickets": 4, "overs": 15.3 }
      ]
    }
  ],
  "timestamp": "2026-01-26T21:45:43+05:30"
}
```

## 🎨 Design System

### Colors
- **Primary**: `#0d7377` (Teal)
- **Secondary**: `#14919b`
- **Accent**: `#32e0c4`
- **Background Dark**: `#0f0f1a`
- **Card Background**: `#1a1a2e`

### Typography
- **Font Family**: Inter (Google Fonts)
- **Weights**: 400, 500, 600, 700

## 🔧 Configuration

### Environment Variables

**Backend** (`server/.env`):
```env
PORT=5000
NODE_ENV=development
```

### Polling Intervals
- Match list: 30 seconds
- Match details: 10 seconds

Configure in hooks:
```javascript
// useMatches.js
useMatches(status, pollInterval = 30000)

// useMatchDetails.js
useMatchDetails(matchId, pollInterval = 10000)
```

## 📱 Responsive Breakpoints

| Breakpoint | Width | Usage |
|------------|-------|-------|
| Mobile | < 768px | Single column layout |
| Tablet | 768px - 1024px | Two column grid |
| Desktop | > 1024px | Three column grid |

## 🧪 Testing

### Test Backend API
```bash
# Health check
curl http://localhost:5000/api/health

# Get all matches
curl http://localhost:5000/api/matches

# Get live matches only
curl http://localhost:5000/api/matches?status=live

# Get match details
curl http://localhost:5000/api/matches/1

# Get all series
curl http://localhost:5000/api/series
```

## 🔮 Future Enhancements

- [ ] WebSocket integration for true real-time updates
- [ ] User authentication
- [ ] Favorite teams/matches feature
- [ ] Push notifications simulation
- [ ] MongoDB integration for data persistence
- [ ] Third-party cricket API integration

## 📄 License

MIT License - feel free to use this project for learning and personal projects.

---

Built with ❤️ for cricket fans
