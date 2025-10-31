# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

InsightBot is a business intelligence chat interface powered by Google's Gemini 2.5 Flash Native Audio. It provides real-time voice interactions and rich data visualizations for querying business data. Built with React 19, TypeScript, and Vite.

## Development Commands

**Setup:**
```bash
npm install
```

**Environment Configuration:**
Create `.env.local` with:
```
GEMINI_API_KEY=your_api_key_here
```

**Run Development Server:**
```bash
npm run dev
```
Runs on `http://0.0.0.0:3000`

**Build for Production:**
```bash
npm run build
```

**Preview Production Build:**
```bash
npm run preview
```

## Architecture

### Core State Management

The app uses React hooks for state management with key state living in `App.tsx`:
- **Message State**: `messages` array containing user/bot message history
- **Live Audio State**: `isListening`, `liveTranscript` for real-time voice interactions
- **Context State**: `currentContext` holds structured data from bot responses (KPIs, charts, data lineage)
- **LiveSessionManager**: Singleton ref managing Gemini Live API connection lifecycle

### Data Flow

1. **Voice Input Path**: User speaks → `LiveSessionManager` captures audio → sends PCM data to Gemini → receives audio + transcripts → updates `liveTranscript` state → on turn complete, adds to `messages`

2. **Text Input Path**: User types → `ChatView.handleSendMessage()` → calls `askInsightBot()` (mock service) → receives `BotMessageData` → adds to `messages` and updates `currentContext`

3. **Context Propagation**: Bot responses (`BotMessageData`) flow from `ChatView` → `App.setCurrentContext` → `ContextPanel` for rich visualizations (KPIs, suggestions, data lineage)

### Audio Architecture (`services/geminiService.ts`)

The `LiveSessionManager` class handles real-time voice interactions:
- **Input Audio**: Captures microphone via `MediaStream` → processes through `ScriptProcessorNode` (16kHz) → converts to PCM → sends to Gemini Live API
- **Output Audio**: Receives PCM audio from Gemini → decodes to `AudioBuffer` (24kHz) → queues playback via `AudioBufferSourceNode` to prevent overlap
- **Transcription**: Bidirectional transcription (`inputTranscription`, `outputTranscription`) for accessibility and history
- **State Management**: Callback-based architecture for status updates, transcript updates, turn completion, and bot message data

**Important Audio Details:**
- Uses both `AudioContext` and `webkitAudioContext` for cross-browser compatibility
- Input: 16kHz PCM, Output: 24kHz PCM
- `nextAudioStartTime` tracks queued audio to prevent overlap
- Handles interruptions by stopping all queued audio sources

### Component Structure

**Layout Components:**
- `App.tsx`: Root component, manages global state and audio session lifecycle
- `Sidebar.tsx`: Collapsible navigation panel
- `Header.tsx`: Top bar with theme toggle and sidebar controls
- `ChatView.tsx`: Main chat area, handles message rendering and input
- `ContextPanel.tsx`: Right panel showing KPIs, data lineage, AI suggestions

**Message Components:**
- `MessageBubble.tsx`: Wrapper distinguishing user vs bot messages
- `BotMessage.tsx`: Renders structured bot responses with `summaryParts`, quick action chips, and footer metadata
- `BotMessageSkeleton.tsx`: Loading state for pending bot responses
- `PromptBox.tsx`: Text input with voice recording toggle button

**Data Visualization:**
- `InsightCard.tsx`: Displays individual KPI cards with values, targets, and variance indicators
- `MiniDashboard.tsx`: Grid layout for multiple KPI cards
- `AnimatedNumber.tsx`: Smooth number animations for metric updates

### Type System (`types.ts`)

**Key Types:**
- `Message`: Union type with `sender: Sender.User | Sender.Bot` and `content: string | BotMessageData`
- `BotMessageData`: Structured bot response containing:
  - `summaryParts`: Array of text/metric segments for inline rendering
  - `quickActions`: Suggested follow-up prompts
  - `contextType`: Determines ContextPanel visualization mode
  - `contextData`: Type-specific data (numeric KPIs, financial data, charts)
  - `dataLineage`: Source, update time, access permissions
  - `aiSuggestions`: AI-generated follow-up questions
- `LiveTranscript`: Real-time user/bot transcription during voice sessions

**Important Type Patterns:**
- `SummaryPart` supports inline metrics with formatting (`bold`, `change` direction, `unit`)
- `contextType` drives conditional rendering in `ContextPanel`
- Avoid circular dependencies between `ChartContextData` and other context types

### Environment Variables

The app uses Vite's environment variable system:
- **Source**: `.env.local` (gitignored)
- **Access**: `process.env.API_KEY` in code (aliased from `GEMINI_API_KEY`)
- **Build-time Injection**: `vite.config.ts` defines both `process.env.API_KEY` and `process.env.GEMINI_API_KEY` for compatibility

### Styling Approach

Tailwind CSS with custom dark mode design system:
- **Dark Mode**: Always enabled via `document.documentElement.classList.add('dark')`
- **Custom Colors**: `dark-bg-main`, `dark-surface`, `accent-cyan`, etc. (defined in Tailwind config)
- **Responsive**: Mobile-first breakpoints, collapsible sidebar
- **Animations**: Fade-in animations for messages, glow effects on bot responses

## API Integration

**Current Implementation:**
- Mock service (`askInsightBot`) with hardcoded responses for demo purposes
- Live audio uses real Gemini 2.5 Flash Native Audio API
- System instruction: "You are InsightBot, a helpful assistant for your company. Keep your answers concise and friendly."

**To Integrate Real API:**
Replace `askInsightBot()` in `services/geminiService.ts` with actual backend calls. Maintain the `BotMessageData` return structure.

## AI Studio Integration

This app was generated from AI Studio (https://ai.studio/apps/drive/1CJ8K7zci2YDudiNsJTot21e6cF2zHO2K) and requires `microphone` permissions (specified in `metadata.json`).
