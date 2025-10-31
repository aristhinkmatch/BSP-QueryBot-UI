import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { TrashIcon, SearchIcon, PlusIcon, CloseIcon } from './Icons';

interface ConversationSession {
    id: string;
    title: string;
    domainId: string;
    messages: any[];
    createdAt: number;
    updatedAt: number;
}

interface ConversationHistoryProps {
    currentSessionId: string | null;
    onSessionSelect: (sessionId: string) => void;
    onNewConversation: () => void;
    onClose: () => void;
}

const ConversationHistory: React.FC<ConversationHistoryProps> = ({
    currentSessionId,
    onSessionSelect,
    onNewConversation,
    onClose
}) => {
    const [sessions, setSessions] = useState<ConversationSession[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [filteredSessions, setFilteredSessions] = useState<ConversationSession[]>([]);

    useEffect(() => {
        loadSessions();
    }, []);

    useEffect(() => {
        if (searchQuery.trim()) {
            const results = StorageService.searchSessions(searchQuery);
            setFilteredSessions(results);
        } else {
            setFilteredSessions(sessions);
        }
    }, [searchQuery, sessions]);

    const loadSessions = () => {
        const allSessions = StorageService.getAllSessions();
        setSessions(allSessions);
    };

    const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Hapus percakapan ini?')) {
            StorageService.deleteSession(sessionId);
            loadSessions();
            if (sessionId === currentSessionId) {
                onNewConversation();
            }
        }
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Baru saja';
        if (diffMins < 60) return `${diffMins} menit lalu`;
        if (diffHours < 24) return `${diffHours} jam lalu`;
        if (diffDays < 7) return `${diffDays} hari lalu`;
        return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    };

    const groupSessionsByDate = (sessions: ConversationSession[]) => {
        const groups: { [key: string]: ConversationSession[] } = {
            'Hari Ini': [],
            'Kemarin': [],
            'Minggu Ini': [],
            'Bulan Ini': [],
            'Lebih Lama': []
        };

        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const yesterdayStart = todayStart - 86400000;
        const weekStart = todayStart - (now.getDay() * 86400000);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

        sessions.forEach(session => {
            if (session.updatedAt >= todayStart) {
                groups['Hari Ini'].push(session);
            } else if (session.updatedAt >= yesterdayStart) {
                groups['Kemarin'].push(session);
            } else if (session.updatedAt >= weekStart) {
                groups['Minggu Ini'].push(session);
            } else if (session.updatedAt >= monthStart) {
                groups['Bulan Ini'].push(session);
            } else {
                groups['Lebih Lama'].push(session);
            }
        });

        return Object.entries(groups).filter(([_, sessions]) => sessions.length > 0);
    };

    const groupedSessions = groupSessionsByDate(filteredSessions);

    return (
        <div className="w-[280px] bg-dark-surface border-r border-border-dark h-screen flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-border-subtle-dark">
                <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-text-primary-dark">Riwayat</h2>
                    <button
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-text-tertiary-dark hover:text-text-primary-dark hover:bg-dark-surface-elevated transition-all duration-200"
                        aria-label="Tutup"
                    >
                        <CloseIcon className="h-4 w-4" />
                    </button>
                </div>
                <button
                    onClick={onNewConversation}
                    className="w-full flex items-center justify-center gap-2 bg-accent-primary hover:bg-accent-primary/90 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 shadow-sm hover:shadow-md"
                >
                    <PlusIcon className="h-4 w-4" />
                    Percakapan Baru
                </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-border-subtle-dark">
                <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary-dark" />
                    <input
                        type="text"
                        placeholder="Cari percakapan..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 bg-dark-surface-elevated border border-border-subtle-dark rounded-lg text-sm text-text-primary-dark placeholder-text-tertiary-dark focus:outline-none focus:border-accent-primary transition-colors"
                    />
                </div>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {groupedSessions.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-xs text-text-tertiary-dark">
                            {searchQuery ? 'Tidak ada hasil' : 'Belum ada percakapan'}
                        </p>
                    </div>
                ) : (
                    groupedSessions.map(([groupName, groupSessions]) => (
                        <div key={groupName}>
                            <h3 className="text-[10px] font-semibold text-text-tertiary-dark uppercase tracking-wider mb-2 px-2">
                                {groupName}
                            </h3>
                            <div className="space-y-1">
                                {groupSessions.map((session) => (
                                    <button
                                        key={session.id}
                                        onClick={() => onSessionSelect(session.id)}
                                        className={`group w-full text-left p-3 rounded-lg transition-all duration-200 relative overflow-hidden ${
                                            session.id === currentSessionId
                                                ? 'bg-accent-primary/10 border border-accent-primary/20'
                                                : 'hover:bg-dark-surface-elevated border border-transparent'
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs font-medium text-text-primary-dark truncate mb-1">
                                                    {session.title}
                                                </p>
                                                <p className="text-[10px] text-text-tertiary-dark">
                                                    {formatDate(session.updatedAt)} • {session.messages.length} pesan
                                                </p>
                                            </div>
                                            <button
                                                onClick={(e) => handleDeleteSession(session.id, e)}
                                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-error/10 rounded transition-all duration-200"
                                                title="Hapus"
                                            >
                                                <TrashIcon className="h-3.5 w-3.5 text-error" />
                                            </button>
                                        </div>

                                        {session.id === currentSessionId && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent-primary rounded-r-full"></div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer Stats */}
            <div className="p-4 border-t border-border-subtle-dark bg-dark-surface-secondary/30">
                <div className="flex items-center justify-between text-[10px] text-text-tertiary-dark">
                    <span>Total Percakapan</span>
                    <span className="font-semibold text-text-secondary-dark">{sessions.length}</span>
                </div>
            </div>
        </div>
    );
};

export default ConversationHistory;
