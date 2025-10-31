# Voice & Audio Transcription Setup Guide

## Overview

InsightBot uses **Gemini 2.5 Flash Native Audio API** for real-time voice interaction with live transcription and audio responses.

## Current Service: Gemini 2.5 Native Audio

**Service**: Google Gemini 2.5 Flash (Native Audio Preview)
**Features**:
- Real-time voice input with live transcription
- Natural voice output from AI
- Bidirectional audio streaming
- Input and output transcription display

## Setup Instructions

### 1. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Get API Key" or "Create API Key"
4. Copy your API key

### 2. Configure Environment Variable

Open `.env.local` in the project root and replace the placeholder:

```bash
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

**Important**:
- The variable MUST be prefixed with `VITE_` for Vite to expose it to the browser
- Never commit your actual API key to version control
- Add `.env.local` to `.gitignore`

### 3. Restart Development Server

After adding your API key:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

The server will automatically reload with the new environment variable.

## How It Works

### Audio Pipeline

1. **Input (Microphone)**:
   - User grants microphone permission
   - AudioContext captures audio at 16kHz sample rate
   - AudioWorklet processes audio in real-time (replaces deprecated ScriptProcessorNode)
   - Audio is encoded to PCM format
   - Sent to Gemini API via WebSocket

2. **Processing**:
   - Gemini API receives audio stream
   - Performs real-time transcription of user input
   - Generates AI response
   - Returns both transcription and audio response

3. **Output (Speaker)**:
   - Receives audio response from Gemini
   - Decodes PCM audio at 24kHz
   - Plays through AudioContext
   - Displays transcription on screen

### Technology Stack

- **Web Audio API**: Modern browser audio processing
- **AudioWorklet**: High-performance audio processing in separate thread
- **Gemini 2.5 Native Audio**: Google's multimodal AI with audio capabilities
- **WebSocket**: Real-time bidirectional communication

## Features

✅ **Real-time Transcription**: See what you're saying as you speak
✅ **Live Audio Response**: Hear AI responses naturally
✅ **Bidirectional Display**: Both user and bot transcripts shown
✅ **Turn-Based Conversation**: Automatic turn detection
✅ **Audio Interruption Handling**: Stop AI mid-sentence if needed

## Troubleshooting

### 1. "API Key not configured" error

**Problem**: Console shows warning about missing API key
**Solution**: Add your Gemini API key to `.env.local` as shown above

### 2. Microphone permission denied

**Problem**: Browser blocks microphone access
**Solution**:
- Click the microphone icon in browser address bar
- Allow microphone access for this site
- Refresh the page

### 3. No audio output

**Problem**: Can't hear AI responses
**Solution**:
- Check system volume
- Check browser audio permissions
- Verify speakers/headphones are connected
- Check browser console for errors

### 4. AudioWorklet not loading

**Problem**: "Failed to initialize AudioWorklet" error
**Solution**:
- Ensure `/public/audio-processor.js` exists
- Check browser console for detailed error
- Try clearing browser cache
- Ensure you're using a modern browser (Chrome 66+, Firefox 76+)

### 5. Transcription not appearing

**Problem**: Voice input works but no text appears
**Solution**:
- Check if API key is valid
- Verify internet connection
- Check browser console for API errors
- Ensure you're speaking clearly and loudly enough

## Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| AudioWorklet | ✅ 66+ | ✅ 76+ | ✅ 14.1+ | ✅ 79+ |
| Web Audio API | ✅ | ✅ | ✅ | ✅ |
| getUserMedia | ✅ | ✅ | ✅ | ✅ |

## Architecture Updates

### Migration from ScriptProcessorNode to AudioWorklet

**Old (Deprecated)**:
```typescript
this.scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
this.scriptProcessor.onaudioprocess = (event) => {
  // Process audio on main thread
};
```

**New (Modern)**:
```typescript
await this.inputAudioContext.audioWorklet.addModule('/audio-processor.js');
this.audioWorkletNode = new AudioWorkletNode(this.inputAudioContext, 'audio-capture-processor');
this.audioWorkletNode.port.onmessage = (event) => {
  // Process audio on separate thread
};
```

**Benefits**:
- ✅ Better performance (separate audio thread)
- ✅ No deprecation warnings
- ✅ Lower latency
- ✅ Doesn't block main thread

## API Usage

The voice system is automatically integrated into the UI:

1. Click the **microphone button** in the chat input area
2. Allow microphone access when prompted
3. Speak your question
4. See live transcription appear
5. Hear AI response and see its transcription
6. Click again to stop listening

## Cost Considerations

Gemini API pricing (as of 2024):
- Free tier: 60 requests per minute
- Audio input: Charged per audio duration
- Check [Google AI Studio pricing](https://ai.google.dev/pricing) for current rates

## Security Notes

- API keys are client-side accessible (necessary for browser API)
- Use domain restrictions on your API key in Google Cloud Console
- Consider implementing a backend proxy for production
- Never expose production API keys in client code

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify API key is correctly set
3. Test microphone with other apps
4. Review [Gemini API documentation](https://ai.google.dev/docs)
