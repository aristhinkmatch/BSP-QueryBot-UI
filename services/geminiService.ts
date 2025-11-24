import { GoogleGenAI, LiveServerMessage, Modality, Blob as GenAIBlob } from '@google/genai';
import { BotMessageData, SummaryPart } from '../types';

// Fix: The LiveSession type is not exported from the @google/genai library.
// Define a local interface based on its usage within this file.
interface LiveSession {
  close(): void;
  sendRealtimeInput(input: { media: GenAIBlob }): void;
}

// --- Live Audio (Gemini 2.5 Native Audio) Implementation ---

// Audio Utility Functions
function encode(bytes: Uint8Array): string {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function createBlob(data: Float32Array): GenAIBlob {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// Live Session Manager
type Status = 'listening' | 'idle' | 'connecting' | 'error';

interface LiveSessionCallbacks {
  onStatusUpdate: (status: Status, message?: string) => void;
  onTranscriptUpdate: (transcript: { user: string; bot: string }) => void;
  onTurnComplete: (transcript: { user: string; bot: string }) => void;
  onNewBotMessage: (data: BotMessageData | null) => void;
}

export class LiveSessionManager {
    private ai: GoogleGenAI;
    private sessionPromise: Promise<LiveSession> | null = null;
    private inputAudioContext: AudioContext | null = null;
    private outputAudioContext: AudioContext | null = null;
    private audioWorkletNode: AudioWorkletNode | null = null;
    private mediaStream: MediaStream | null = null;
    private mediaStreamSource: MediaStreamAudioSourceNode | null = null;
    private isStopping: boolean = false;

    private currentInputTranscription = '';
    private currentOutputTranscription = '';
    private nextAudioStartTime = 0;
    private audioPlaybackSources = new Set<AudioBufferSourceNode>();

    constructor(private callbacks: LiveSessionCallbacks) {
        const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
        if (!apiKey || apiKey === 'PLACEHOLDER_API_KEY') {
            console.error('⚠️ Gemini API Key is not configured. Please add VITE_GEMINI_API_KEY to your .env.local file');
        }
        this.ai = new GoogleGenAI({ apiKey: apiKey || 'PLACEHOLDER_API_KEY' });
    }

    async start() {
        if (this.sessionPromise) return;
        this.callbacks.onStatusUpdate('connecting');

        try {
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            
            // Fix: Cast window to `any` to allow for `webkitAudioContext` for older browser compatibility without TypeScript errors.
            this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            
            this.sessionPromise = this.ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: this.handleOpen.bind(this),
                    onmessage: this.handleMessage.bind(this),
                    onerror: this.handleError.bind(this),
                    onclose: this.handleClose.bind(this),
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: 'You are InsightBot, a helpful assistant for your company. Keep your answers concise and friendly.',
                },
            });
            this.callbacks.onStatusUpdate('listening');
        } catch (e) {
            console.error('Failed to start live session:', e);
            this.callbacks.onStatusUpdate('error', 'Could not access microphone.');
            this.stop();
        }
    }

    stop() {
        // Prevent multiple simultaneous stop calls
        if (this.isStopping) {
            return;
        }
        this.isStopping = true;

        // Close WebSocket session
        if (this.sessionPromise) {
            this.sessionPromise.then(session => {
                try {
                    session.close();
                } catch (error) {
                    console.warn('Error closing session:', error);
                }
            }).catch(() => {
                // Ignore errors when closing already closed session
            });
            this.sessionPromise = null;
        }

        // Stop media tracks
        if (this.mediaStream) {
            try {
                this.mediaStream.getTracks().forEach(track => track.stop());
            } catch (error) {
                console.warn('Error stopping media tracks:', error);
            }
            this.mediaStream = null;
        }

        // Disconnect audio nodes
        if (this.audioWorkletNode) {
            try {
                this.audioWorkletNode.disconnect();
            } catch (error) {
                console.warn('Error disconnecting audio worklet:', error);
            }
            this.audioWorkletNode = null;
        }

        if (this.mediaStreamSource) {
            try {
                this.mediaStreamSource.disconnect();
            } catch (error) {
                console.warn('Error disconnecting media stream source:', error);
            }
            this.mediaStreamSource = null;
        }

        // Close audio contexts
        if (this.inputAudioContext && this.inputAudioContext.state !== 'closed') {
            this.inputAudioContext.close().catch(() => {
                // Ignore errors when closing already closed context
            });
            this.inputAudioContext = null;
        }

        if (this.outputAudioContext && this.outputAudioContext.state !== 'closed') {
            this.outputAudioContext.close().catch(() => {
                // Ignore errors when closing already closed context
            });
            this.outputAudioContext = null;
        }

        // Reset state
        this.currentInputTranscription = '';
        this.currentOutputTranscription = '';
        this.nextAudioStartTime = 0;
        this.audioPlaybackSources.clear();

        this.callbacks.onStatusUpdate('idle');
        this.isStopping = false;
    }
    
    private async handleOpen() {
        if (!this.inputAudioContext || !this.mediaStream) return;

        try {
            // Load the AudioWorklet processor
            await this.inputAudioContext.audioWorklet.addModule('/audio-processor.js');

            this.mediaStreamSource = this.inputAudioContext.createMediaStreamSource(this.mediaStream);
            this.audioWorkletNode = new AudioWorkletNode(this.inputAudioContext, 'audio-capture-processor');

            // Handle audio data from the worklet
            this.audioWorkletNode.port.onmessage = (event) => {
                const audioData = event.data.audio;
                if (audioData && this.sessionPromise) {
                    const pcmBlob = createBlob(audioData);
                    this.sessionPromise.then((session) => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                }
            };

            // Connect the audio pipeline
            this.mediaStreamSource.connect(this.audioWorkletNode);
            this.audioWorkletNode.connect(this.inputAudioContext.destination);
        } catch (error) {
            console.error('Failed to initialize AudioWorklet:', error);
            this.callbacks.onStatusUpdate('error', 'Failed to initialize audio processing');
            this.stop();
        }
    }
    
    private async handleMessage(message: LiveServerMessage) {
        if (message.serverContent?.inputTranscription) {
            this.currentInputTranscription += message.serverContent.inputTranscription.text;
        }
        if (message.serverContent?.outputTranscription) {
            this.currentOutputTranscription += message.serverContent.outputTranscription.text;
        }

        this.callbacks.onTranscriptUpdate({
            user: this.currentInputTranscription,
            bot: this.currentOutputTranscription,
        });
        
        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
        if (audioData && this.outputAudioContext) {
            this.nextAudioStartTime = Math.max(this.nextAudioStartTime, this.outputAudioContext.currentTime);
            const audioBuffer = await decodeAudioData(decode(audioData), this.outputAudioContext, 24000, 1);
            const source = this.outputAudioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.outputAudioContext.destination);
            source.addEventListener('ended', () => this.audioPlaybackSources.delete(source));
            source.start(this.nextAudioStartTime);
            this.nextAudioStartTime += audioBuffer.duration;
            this.audioPlaybackSources.add(source);
        }

        if (message.serverContent?.interrupted) {
            for (const source of this.audioPlaybackSources.values()) {
                source.stop();
                this.audioPlaybackSources.delete(source);
            }
            this.nextAudioStartTime = 0;
        }
        
        if (message.serverContent?.turnComplete) {
            this.callbacks.onTurnComplete({
                user: this.currentInputTranscription,
                bot: this.currentOutputTranscription,
            });
            this.currentInputTranscription = '';
            this.currentOutputTranscription = '';
        }
    }

    private handleError(e: ErrorEvent) {
        console.error('Live session error:', e);
        if (!this.isStopping) {
            this.callbacks.onStatusUpdate('error', 'A connection error occurred.');
            this.stop();
        }
    }

    private handleClose(e: CloseEvent) {
        console.log('WebSocket closed:', e.code, e.reason);
        if (!this.isStopping) {
            this.stop();
        }
    }
}

// Backend API integration for voice queries
interface BackendVoiceResponse {
  voice_response: {
    summary: string;
    key_metrics?: Array<{
      title: string;
      value: string;
      change?: string;
      change_type?: 'increase' | 'decrease';
    }>;
    action_items?: string[];
    rag_context?: string[];
    domain_suggestions?: string[];
    related_queries?: string[];
    processing_time_ms: number;
    confidence_score: number;
    tags?: string[];
  };
  original_response: {
    natural_language_query: string;
    generated_sql: string;
    result: string;
    rag_enhanced?: boolean;
  };
  query_id?: number;
}

interface VoiceQueryRequest {
  transcribed_text: string;
  original_audio_duration?: number;
  voice_confidence_score?: number;
  domain_context?: string;
  session_id?: string;
  user_id?: string;
  language?: string;
  transcription_timestamp: string;
}

class BackendApiService {
  private baseUrl: string;
  private apiKey: string | null = null;

  constructor() {
    this.baseUrl = (import.meta as any).env?.VITE_BACKEND_API_URL || '';
    this.apiKey = (import.meta as any).env?.VITE_BACKEND_API_KEY || null;
  }

  async processVoiceQuery(
    transcribedText: string,
    options: {
      sessionId?: string;
      domainContext?: string;
      voiceConfidence?: number;
      audioDuration?: number;
      language?: string;
    } = {}
  ): Promise<BotMessageData> {
    try {
      if (!this.baseUrl) {
        throw new Error('Backend API URL not configured');
      }

      const voiceRequest: VoiceQueryRequest = {
        transcribed_text: transcribedText,
        original_audio_duration: options.audioDuration,
        voice_confidence_score: options.voiceConfidence,
        domain_context: options.domainContext,
        session_id: options.sessionId,
        language: options.language || 'id',
        transcription_timestamp: new Date().toISOString(),
      };

      const response = await fetch(`${this.baseUrl}/voice/query`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey && { 'Authorization': `Bearer ${this.apiKey}` })
        },
        body: JSON.stringify(voiceRequest),
      });

      if (!response.ok) {
        throw new Error(`Backend API error: ${response.status}`);
      }

      const backendResponse: BackendVoiceResponse = await response.json();
      return this.transformBackendResponse(backendResponse);

    } catch (error) {
      console.warn('Backend API unavailable, falling back to mock responses:', error);
      throw error; // Let the caller handle fallback
    }
  }

  private transformBackendResponse(backendResponse: BackendVoiceResponse): BotMessageData {
    const { voice_response } = backendResponse;

    // Create summary parts compatible with existing structure
    const summaryParts: SummaryPart[] = [
      { type: 'text', value: voice_response.summary }
    ];

    // Add key metrics if available
    if (voice_response.key_metrics && voice_response.key_metrics.length > 0) {
      voice_response.key_metrics.forEach(metric => {
        summaryParts.push({
          type: 'metric',
          value: metric.value,
          unit: '',
          change: metric.change_type === 'decrease' ? 'decrease' : 'increase',
          bold: true
        });
      });
    }

    // Determine context type
    let contextType: 'numeric' | 'financial' | 'map' | 'chart' | 'list' | 'none' = 'none';
    let contextData: any = undefined;

    if (voice_response.key_metrics) {
      if (voice_response.key_metrics.length === 1) {
        contextType = 'financial';
        const metric = voice_response.key_metrics[0];
        contextData = {
          kpi: {
            title: metric.title,
            value: metric.value,
            variance: metric.change,
            varianceType: metric.change_type,
            target: 'Target data'
          }
        };
      } else {
        contextType = 'numeric';
        contextData = {
          kpis: voice_response.key_metrics.map(metric => ({
            title: metric.title,
            value: metric.value,
            variance: metric.change,
            varianceType: metric.change_type,
            target: 'Target data'
          }))
        };
      }
    }

    return {
      summaryParts,
      quickActions: [
        ...(voice_response.action_items || []),
        ...(voice_response.domain_suggestions || []).slice(0, 3)
      ],
      contextType,
      contextData,
      dataLineage: {
        source: `Backend API (Query #${backendResponse.query_id || 'N/A'})`,
        lastUpdate: new Date().toLocaleTimeString('id-ID'),
        access: 'Enhanced via Voice Processing'
      },
      aiSuggestions: [
        ...(voice_response.related_queries || []),
        ...(voice_response.domain_suggestions || []).slice(0, 2)
      ],
      anomaly: voice_response.confidence_score < 0.7 ? {
        level: 'warning',
        message: `Confidence score rendah (${Math.round(voice_response.confidence_score * 100)}%). Coba artikulasikan pertanyaan dengan lebih jelas.`
      } : undefined
    };
  }
}

// --- Original Mock Text Service (Enhanced with Backend Integration) ---

const responses: { [key: string]: Omit<BotMessageData, 'recentQueries'> } = {
    default: {
        summaryParts: [
            { type: 'text', value: 'Hasil Tandan Buah Segar (TBS) bulan Mar-24 adalah ' },
            { type: 'metric', value: 1.8, unit: ' ton/ha', bold: true },
            { type: 'text', value: ', yaitu ' },
            { type: 'metric', value: 0.2, unit: ' ton/ha', change: 'decrease' },
            { type: 'text', value: ' di bawah anggaran 2.0 ton/ha.' },
        ],
        quickActions: ['Mengapa rendah?', 'Tampilkan per blok', 'Ekspor ke CSV', 'Jadwalkan notifikasi'],
        contextType: 'financial',
        contextData: {
            kpi: { title: 'Hasil TBS vs. Anggaran', value: '1.8 t/ha', variance: '-0.2 t/ha', varianceType: 'decrease', target: 'Anggaran: 2.0 t/ha' },
        },
        dataLineage: {
            source: 'MILL.PRODUCTION.DAILY_YIELD',
            lastUpdate: '5 menit lalu',
            access: 'Anda melihat semua blok'
        },
        aiSuggestions: ['Rincian berdasarkan umur pohon', 'Bandingkan dengan data curah hujan', 'Apa dampak penggunaan pupuk?'],
    },
    'mengapa rendah?': {
        summaryParts: [
            { type: 'text', value: 'Penurunan 0.2 t/ha disebabkan oleh ' },
            { type: 'text', value: 'Curah hujan lebih rendah (-0.15 t/ha)', bold: true },
            { type: 'text', value: ' dan ' },
            { type: 'text', value: 'kekurangan tenaga kerja (-0.05 t/ha).', bold: true },
        ],
        quickActions: ['Detail curah hujan', 'Detail tenaga kerja', 'Ekspor analisis'],
        contextType: 'numeric',
        contextData: {
             kpis: [
                { title: 'Dampak Curah Hujan', value: '-0.15 t/ha', variance: '-1,500 ton', varianceType: 'decrease', target: 'Penyebab utama' },
                { title: 'Dampak Tenaga Kerja', value: '-0.05 t/ha', variance: '-500 ton', varianceType: 'decrease', target: 'Penyebab kedua' },
            ],
        },
        dataLineage: {
            source: 'FIELD.OPERATIONS.LOG',
            lastUpdate: '2 menit lalu',
            access: 'Anda melihat semua blok'
        },
        aiSuggestions: ['Blok mana yang paling terdampak hujan?', 'Analisis efisiensi tim panen', 'Bandingkan dengan tolok ukur kompetitor'],
    },
};

// Backend service instance
const backendApiService = new BackendApiService();

export const askInsightBot = async (prompt: string, options: {
  isVoiceQuery?: boolean;
  sessionId?: string;
  domainContext?: string;
  voiceConfidence?: number;
  audioDuration?: number;
} = {}): Promise<BotMessageData> => {
  try {
    // If it's a voice query and backend is available, use backend API
    if (options.isVoiceQuery && options.sessionId) {
      try {
        return await backendApiService.processVoiceQuery(prompt, options);
      } catch (error) {
        console.warn('Voice query failed, falling back to mock response');
        // Continue to fallback below
      }
    }

    // Fallback to mock responses for non-voice queries or failed voice queries
    return new Promise(resolve => {
      setTimeout(() => {
        const key = prompt.toLowerCase().trim().replace('?', '');
        const response = responses[key] || responses.default;
        resolve(response as BotMessageData);
      }, 1200);
    });
  } catch (error) {
    console.error('Error in askInsightBot:', error);
    
    // Return error response in expected format
    return {
      summaryParts: [{ type: 'text', value: 'Maaf, terjadi kesalahan saat memproses permintaan Anda.' }],
      quickActions: ['Coba lagi', 'Gunakan pertanyaan yang berbeda'],
      contextType: 'none',
      dataLineage: {
        source: 'Error Handler',
        lastUpdate: new Date().toLocaleTimeString('id-ID'),
        access: 'Error state'
      },
      aiSuggestions: [
        'Periksa koneksi internet',
        'Coba pertanyaan yang lebih sederhana',
        'Ganti ke mode teks'
      ],
      anomaly: {
        level: 'error',
        message: 'Terjadi kesalahan saat memproses permintaan'
      }
    };
  }
};