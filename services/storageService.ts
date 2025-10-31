import { Message } from '../types';
import { DomainContext } from '../config/domainContexts';

interface ConversationSession {
    id: string;
    title: string;
    domainId: string;
    messages: Message[];
    createdAt: number;
    updatedAt: number;
}

const STORAGE_KEYS = {
    CURRENT_SESSION: 'insightbot_current_session',
    SESSIONS_LIST: 'insightbot_sessions',
    USER_PREFERENCES: 'insightbot_preferences',
};

export class StorageService {
    /**
     * Save current conversation session
     */
    static saveCurrentSession(messages: Message[], activeDomain: DomainContext): void {
        try {
            const sessionId = this.getCurrentSessionId() || this.generateSessionId();
            const session: ConversationSession = {
                id: sessionId,
                title: this.generateSessionTitle(messages, activeDomain),
                domainId: activeDomain.id,
                messages,
                createdAt: this.getSessionCreatedAt(sessionId),
                updatedAt: Date.now(),
            };
            localStorage.setItem(STORAGE_KEYS.CURRENT_SESSION, JSON.stringify(session));
            this.updateSessionsList(session);
        } catch (error) {
            console.error('Failed to save session:', error);
        }
    }

    /**
     * Load current conversation session
     */
    static loadCurrentSession(): ConversationSession | null {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.CURRENT_SESSION);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to load session:', error);
            return null;
        }
    }

    /**
     * Get all conversation sessions
     */
    static getAllSessions(): ConversationSession[] {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.SESSIONS_LIST);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Failed to load sessions list:', error);
            return [];
        }
    }

    /**
     * Load specific session by ID
     */
    static loadSession(sessionId: string): ConversationSession | null {
        const sessions = this.getAllSessions();
        return sessions.find(s => s.id === sessionId) || null;
    }

    /**
     * Delete a session
     */
    static deleteSession(sessionId: string): void {
        try {
            const sessions = this.getAllSessions().filter(s => s.id !== sessionId);
            localStorage.setItem(STORAGE_KEYS.SESSIONS_LIST, JSON.stringify(sessions));

            // If deleting current session, clear it
            const current = this.loadCurrentSession();
            if (current?.id === sessionId) {
                localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
            }
        } catch (error) {
            console.error('Failed to delete session:', error);
        }
    }

    /**
     * Start new conversation session
     */
    static startNewSession(): void {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_SESSION);
    }

    /**
     * Save user preferences
     */
    static savePreferences(preferences: Record<string, any>): void {
        try {
            localStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(preferences));
        } catch (error) {
            console.error('Failed to save preferences:', error);
        }
    }

    /**
     * Load user preferences
     */
    static loadPreferences(): Record<string, any> {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Failed to load preferences:', error);
            return {};
        }
    }

    /**
     * Clear all stored data (useful for logout/reset)
     */
    static clearAll(): void {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }

    // Helper methods

    private static updateSessionsList(session: ConversationSession): void {
        const sessions = this.getAllSessions();
        const existingIndex = sessions.findIndex(s => s.id === session.id);

        if (existingIndex >= 0) {
            sessions[existingIndex] = session;
        } else {
            sessions.unshift(session); // Add new session at the beginning
        }

        // Keep only last 50 sessions
        const trimmedSessions = sessions.slice(0, 50);
        localStorage.setItem(STORAGE_KEYS.SESSIONS_LIST, JSON.stringify(trimmedSessions));
    }

    private static getCurrentSessionId(): string | null {
        const session = this.loadCurrentSession();
        return session?.id || null;
    }

    private static getSessionCreatedAt(sessionId: string): number {
        const session = this.loadSession(sessionId);
        return session?.createdAt || Date.now();
    }

    private static generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    private static generateSessionTitle(messages: Message[], activeDomain: DomainContext): string {
        if (messages.length === 0) {
            return `${activeDomain.name} - Percakapan Baru`;
        }

        // Find first user message for title
        const firstUserMessage = messages.find(m => m.sender === 'user');
        if (firstUserMessage && typeof firstUserMessage.content === 'string') {
            const title = firstUserMessage.content.substring(0, 50);
            return title.length < firstUserMessage.content.length ? `${title}...` : title;
        }

        return `${activeDomain.name} - ${new Date().toLocaleDateString('id-ID')}`;
    }

    /**
     * Search sessions by query
     */
    static searchSessions(query: string): ConversationSession[] {
        const sessions = this.getAllSessions();
        const lowerQuery = query.toLowerCase();

        return sessions.filter(session => {
            // Search in title
            if (session.title.toLowerCase().includes(lowerQuery)) {
                return true;
            }

            // Search in messages
            return session.messages.some(msg => {
                if (typeof msg.content === 'string') {
                    return msg.content.toLowerCase().includes(lowerQuery);
                }
                return false;
            });
        });
    }

    /**
     * Get sessions by domain
     */
    static getSessionsByDomain(domainId: string): ConversationSession[] {
        return this.getAllSessions().filter(s => s.domainId === domainId);
    }

    /**
     * Export session to JSON
     */
    static exportSession(sessionId: string): string | null {
        const session = this.loadSession(sessionId);
        if (!session) return null;

        return JSON.stringify(session, null, 2);
    }
}
