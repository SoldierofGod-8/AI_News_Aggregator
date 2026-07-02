# THE PULSE — AI News Aggregator

AI-curated news briefings powered by NewsAPI, Firebase, and Groq (Llama).

## Tech Stack

| Layer       | Tech                              |
| ----------- | --------------------------------- |
| Framework   | React Native 0.81 + Expo SDK 54   |
| Routing     | Expo Router (file-based)          |
| Styling     | NativeWind v4 (TailwindCSS)       |
| Auth / DB   | Firebase Auth + Firestore         |
| News API    | NewsAPI.org                       |
| AI Summary  | Groq (Llama 3.1 8B)              |
| Animation   | react-native-reanimated 4.1      |

## Prerequisites

Before you begin, you **must** have API keys for the following services:

| Service                                                      | Required | Cost         |
| ------------------------------------------------------------ | -------- | ------------ |
| [NewsAPI](https://newsapi.org/register)                      | Yes      | Free tier    |
| [Firebase](https://console.firebase.google.com)              | Yes      | Free tier    |
| [Groq](https://console.groq.com/login)                       | Yes      | Free tier    |

## Setup

### 1. Clone & install

```bash
npm install
```

### 2. Configure environment

Copy the example env file and fill in your API keys:

```bash
cp .env.example .env
```

Required variables in `.env`:

| Variable                             | Description                         |
| ------------------------------------ | ----------------------------------- |
| `EXPO_PUBLIC_NEWS_API_KEY`           | NewsAPI.org API key                 |
| `EXPO_PUBLIC_FIREBASE_API_KEY`       | Firebase Web API key                |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`   | `your-project.firebaseapp.com`      |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID`    | Firebase project ID                 |
| `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`| `your-project.appspot.com`          |
| `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase sender ID            |
| `EXPO_PUBLIC_FIREBASE_APP_ID`        | Firebase Web App ID                 |
| `EXPO_PUBLIC_GROQ_API_KEY`           | Groq API key (`gsk_...`)            |
| `EXPO_PUBLIC_GROQ_MODEL`             | Groq model (default: `llama-3.1-8b-instant`) |

### 3. Firebase setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a project (or use existing)
3. **Authentication** → Get Started → Enable **Email/Password** sign-in
4. **Firestore Database** → Create database (start in test mode)
5. Add a **Web App** to your project
6. Copy the config values into `.env`

### 4. Start the dev server

```bash
npx expo start
```

## Running on iOS

### Option A: Expo Go (quickest — limited)

1. Install [Expo Go](https://apps.apple.com/app/expo-go/id982107779) on your iPhone
2. Scan the QR code from `npx expo start`

**Expo Go caveats** (Expo SDK 54):
- `react-native-reanimated` uses the JS executor fallback (some animations may be less smooth)
- `expo-image` may not display all remote images reliably
- No custom native modules — all features must be from Expo's compatible API set
- Firebase Auth with email/password works; Google Sign-In needs a development build

### Option B: Development build (recommended for iOS)

```bash
npx expo run:ios
```

This compiles a full native app with all native modules. Requires:
- A Mac with Xcode 16+
- An Apple Developer account (free or paid)
- The iOS bundle identifier: `com.ainewsaggregator.app`

### iOS config reference (app.json)

| Field                     | Value                       |
| ------------------------- | --------------------------- |
| `ios.bundleIdentifier`    | `com.ainewsaggregator.app`  |
| `ios.supportsTablet`      | `true`                      |
| `ios.infoPlist.NSAppTransportSecurity` | Allows arbitrary loads for NewsAPI images |

**To change the bundle identifier**, update `app.json` → `expo.ios.bundleIdentifier` and regenerate.

## Running on Android

```bash
npx expo run:android
```

Or scan the QR code with Expo Go (Android).

## Project structure

```
app/
├── _layout.tsx            # Root layout (auth gate)
├── globals.css            # Tailwind/NativeWind entry
├── (tabs)/
│   ├── _layout.tsx        # Tab navigator (Home, Discover, Insights, Saved, Profile)
│   ├── index.tsx          # Home feed with category filters
│   ├── discover.tsx       # Search / explore
│   ├── insights.tsx       # Analytics dashboard
│   ├── saved.tsx          # Bookmarked articles
│   └── profile.tsx        # User profile & settings
├── auth/
│   ├── login.tsx          # Email/password login
│   └── register.tsx       # Account creation
├── components/
│   ├── Screen.tsx         # Dark gradient wrapper
│   ├── Header.tsx         # "THE PULSE" branding
│   ├── NewsCard.tsx       # Article card
│   ├── SearchBar.tsx      # Search input
│   ├── TopicPill.tsx      # Category filter pill
│   ├── ReelCard.tsx       # Vertical reel card
│   ├── InsightCard.tsx    # Analytics stat card
│   ├── StatCard.tsx       # Numeric stat display
│   ├── SectionTitle.tsx   # Section headings
│   └── EmptyState.tsx     # Empty state placeholder
├── services/
│   ├── newsApi.ts         # NewsAPI client (top-headlines + everything)
│   ├── aiSummaries.ts     # Groq summarization client
│   ├── aiSummaryCache.ts  # Firestore cache for summaries
│   ├── bookmark.ts        # Bookmark CRUD + real-time listener
│   ├── insights.ts        # Real-time insight aggregation
│   └── personalization.ts # Interest/signal tracking
├── data/
│   └── news.ts            # Dummy fallback data
├── constants/
│   └── theme.ts           # Theme tokens
├── article-reader.tsx     # WebView article reader
├── story-details.tsx      # Story detail + AI summary
├── onboarding.tsx         # Onboarding flow
├── interests.tsx          # Interest selection
├── insights.tsx           # Insights page
├── about.tsx              # About screen
├── support.tsx            # Support/contact
└── privacy.tsx            # Privacy policy
lib/
└── firebase.ts            # Firebase init (reads EXPO_PUBLIC_* env vars)
```

## Troubleshooting

| Problem                          | Fix                                                         |
| -------------------------------- | ----------------------------------------------------------- |
| `Missing EXPO_PUBLIC_*` error    | Create `.env` from `.env.example` with valid keys           |
| Firebase login fails             | Enable Email/Password in Firebase Auth console              |
| NewsAPI 426 error                | Free tier is restricted to localhost; use a NewsAPI key     |
| Groq summarization fails         | Check your Groq API key and model name in `.env`            |
| Expo Go crashes on launch        | Run `npx expo start --clear` to clear metro cache           |
| NativeWind styles not applying   | Ensure `./app/globals.css` is imported in `_layout.tsx`     |
