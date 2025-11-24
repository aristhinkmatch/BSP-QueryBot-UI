/**
 * Backend API Service for Voice-First Integration
 * Replaces direct Gemini calls with backend voice query processing
 */

import { BotMessageData, SummaryPart } from '../types';

// Backend API Response Types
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

// Voice Query Request Types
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

interface VoiceQueryContext {
  session_history?: Array<{
    query: string;
    timestamp: string;
    result?: string;
  }>;
  previous_domain?: string;
  user_preferences?: Record<string, any>;
  voice_patterns?: Record<string, any>;
  context_confidence: number;
}

class BackendApiService {
  private baseUrl: string;
  private apiKey: string | null = null;

  constructor() {
    // Get backend API configuration
    this.baseUrl = (import.meta as any).env?.VITE_BACKEND_API_URL || 'http://localhost:8000';
    this.apiKey = (import.meta as any).env?.VITE_BACKEND_API_KEY || null;
    
    // Validate configuration
    if (!this.baseUrl) {
      console.error('❌ Backend API URL not configured. Please set VITE_BACKEND_API_URL');
    }
  }

  /**
   * Initialize the API service with authentication
   */
  async initialize(): Promise<void> {
    try {
      // Test backend connectivity
      const healthResponse = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: this.getHeaders(),
      });

      if (!healthResponse.ok) {
        throw new Error(`Backend health check failed: ${healthResponse.status}`);
      }

      console.log('✅ Backend API service initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize backend API service:', error);
      throw new Error('Backend API service not available');
    }
  }

  /**
   * Process voice-transcribed query through backend
   */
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
      // Create voice query request
      const voiceRequest: VoiceQueryRequest = {
        transcribed_text: transcribedText,
        original_audio_duration: options.audioDuration,
        voice_confidence_score: options.voiceConfidence,
        domain_context: options.domainContext,
        session_id: options.sessionId,
        language: options.language || 'id',
        transcription_timestamp: new Date().toISOString(),
      };

      // Make request to backend
      const response = await fetch(`${this.baseUrl}/voice/query`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(voiceRequest),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const backendResponse: BackendVoiceResponse = await response.json();

      // Transform backend response to frontend format
      return this.transformBackendResponse(backendResponse);

    } catch (error) {
      console.error('❌ Voice query processing failed:', error);
      
      // Return error response in expected format
      return this.createErrorResponse(
        error instanceof Error ? error.message : 'Failed to process voice query'
      );
    }
  }

  /**
   * Enhance existing response with backend context
   */
  async enhanceResponse(
    originalResponse: BotMessageData,
    enhancementOptions: {
      enableRagEnhancement?: boolean;
      includeContextSuggestions?: boolean;
      voiceOptimization?: boolean;
    } = {}
  ): Promise<BotMessageData> {
    try {
      // For now, enhance the existing response
      // In a full implementation, this would call a backend enhancement endpoint
      const enhancedResponse = { ...originalResponse };

      if (enhancementOptions.voiceOptimization) {
        // Add voice-specific optimizations
        enhancedResponse.aiSuggestions = [
          ...(enhancedResponse.aiSuggestions || []),
          '🔊 Ulangi dengan suara lebih jelas',
          '📊 Tampilkan detail dalam bentuk grafik',
          '💬 Jelaskan dengan kata-kata yang lebih sederhana'
        ];
      }

      if (enhancementOptions.includeContextSuggestions) {
        // Add contextual suggestions based on the response
        const contextSuggestions = this.generateContextSuggestions(enhancedResponse);
        enhancedResponse.aiSuggestions = [
          ...(enhancedResponse.aiSuggestions || []),
          ...contextSuggestions
        ];
      }

      return enhancedResponse;
    } catch (error) {
      console.error('❌ Response enhancement failed:', error);
      return originalResponse; // Return original if enhancement fails
    }
  }

  /**
   * Transform backend response to frontend format
   */
  private transformBackendResponse(backendResponse: BackendVoiceResponse): BotMessageData {
    const { voice_response, original_response } = backendResponse;

    // Create summary parts from voice response
    const summaryParts: SummaryPart[] = [
      {
        type: 'text',
        value: voice_response.summary
      }
    ];

    // Add key metrics if available
    if (voice_response.key_metrics && voice_response.key_metrics.length > 0) {
      voice_response.key_metrics.forEach(metric => {
        summaryParts.push({
          type: 'metric',
          value: metric.value,
          unit: '', // Can be enhanced later
          change: metric.change_type === 'decrease' ? 'decrease' : 'increase',
          bold: true
        } as SummaryPart);
      });
    }

    // Transform quick actions
    const quickActions = [
      ...(voice_response.action_items || []),
      ...(voice_response.domain_suggestions || []).slice(0, 3)
    ];

    // Create context data from key metrics
    let contextData;
    if (voice_response.key_metrics && voice_response.key_metrics.length === 1) {
      // Single metric - use financial context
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
    } else if (voice_response.key_metrics && voice_response.key_metrics.length > 1) {
      // Multiple metrics - use numeric context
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

    return {
      summaryParts,
      quickActions,
      contextType: contextData ? (voice_response.key_metrics?.length === 1 ? 'financial' : 'numeric') : 'none',
      contextData,
      dataLineage: {
        source: `Backend API (Voice Query #${backendResponse.query_id || 'N/A'})`,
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

  /**
   * Create error response in expected format
   */
  private createErrorResponse(errorMessage: string): BotMessageData {
    return {
      summaryParts: [
        {
          type: 'text',
          value: `Maaf, terjadi kesalahan: ${errorMessage}`
        }
      ],
      quickActions: [
        'Coba lagi',
        'Gunakan pertanyaan yang berbeda',
        'Hubungi dukungan teknis'
      ],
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
        message: errorMessage
      }
    };
  }

  /**
   * Generate context-specific suggestions
   */
  private generateContextSuggestions(response: BotMessageData): string[] {
    const suggestions: string[] = [];

    // Analyze response content for suggestions
    const content = JSON.stringify(response).toLowerCase();

    if (content.includes('revenue') || content.includes('pendapatan')) {
      suggestions.push('💰 Analisis profit margin', '📊 Breakdown pendapatan per produk');
    }

    if (content.includes('production') || content.includes('produksi')) {
      suggestions.push('🌱 Analisis produktivitas', '📈 Proyeksi hasil panen');
    }

    if (content.includes('trend') || content.includes('tren')) {
      suggestions.push('📊 Visualisasi tren', '🔮 Prediksi periode berikutnya');
    }

    return suggestions.slice(0, 2); // Limit to 2 suggestions
  }

  /**
   * Get request headers with authentication
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add API key if available
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    return headers;
  }

  /**
   * Check backend connectivity
   */
  async checkBackendHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: this.getHeaders(),
      });
      return response.ok;
    } catch (error) {
      console.error('Backend health check failed:', error);
      return false;
    }
  }

  /**
   * Get backend capabilities
   */
  async getBackendCapabilities(): Promise<{
    voiceProcessing: boolean;
    ragEnhancement: boolean;
    realTimeAnalytics: boolean;
    version: string;
  }> {
    try {
      // For now, return known capabilities
      // In a full implementation, this would query the backend
      return {
        voiceProcessing: true,
        ragEnhancement: true,
        realTimeAnalytics: true,
        version: '1.0.0'
      };
    } catch (error) {
      console.error('Failed to get backend capabilities:', error);
      return {
        voiceProcessing: false,
        ragEnhancement: false,
        realTimeAnalytics: false,
        version: 'unknown'
      };
    }
  }
}

// Export singleton instance
export const backendApiService = new BackendApiService();

// Export types for external use
export type { BackendVoiceResponse, VoiceQueryRequest, VoiceQueryContext };