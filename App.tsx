import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatView from './components/ChatView';
import ContextPanel from './components/ContextPanel';
import ConversationHistory from './components/ConversationHistory';
import { BotMessageData, Message, Sender, LiveTranscript } from './types';
import { LiveSessionManager } from './services/geminiService';
import { getDomainContext, getDefaultDomain, DomainContext } from './config/domainContexts';
import { StorageService } from './services/storageService';


const App: React.FC = () => {
    const [theme, setTheme] = useState('dark');
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [currentContext, setCurrentContext] = useState<BotMessageData | null>(null);
    const [newMessagePrompt, setNewMessagePrompt] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [activeDomain, setActiveDomain] = useState<DomainContext>(getDefaultDomain());
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [showHistory, setShowHistory] = useState(false);

    // State for Live Audio
    const [isListening, setIsListening] = useState(false);
    const [liveTranscript, setLiveTranscript] = useState<LiveTranscript | null>(null);
    const liveSessionManagerRef = useRef<LiveSessionManager | null>(null);

    // Load saved session on mount
    useEffect(() => {
        document.documentElement.classList.add('dark');

        // Restore previous session if exists
        const savedSession = StorageService.loadCurrentSession();
        if (savedSession) {
            setMessages(savedSession.messages);
            setCurrentSessionId(savedSession.id);
            const domain = getDomainContext(savedSession.domainId);
            if (domain) {
                setActiveDomain(domain);
            }
        }

        liveSessionManagerRef.current = new LiveSessionManager({
            onStatusUpdate: (status) => {
                setIsListening(status === 'listening');
                 if (status === 'idle' || status === 'error') {
                    setLiveTranscript(null);
                }
            },
            onTranscriptUpdate: (transcript) => {
                setLiveTranscript(transcript);
            },
            onTurnComplete: (transcript) => {
                let newMessages: Message[] = [];
                if (transcript.user.trim()) {
                    const userMessage: Message = { id: Date.now(), sender: Sender.User, content: transcript.user };
                    newMessages.push(userMessage);
                }
                if (transcript.bot.trim()) {
                    const botMessage: Message = { id: Date.now() + 1, sender: Sender.Bot, content: transcript.bot };
                     newMessages.push(botMessage);
                }
                setMessages(prev => [...prev, ...newMessages]);
                setLiveTranscript(null);
            },
            onNewBotMessage: (data) => {
                if (data) setCurrentContext(data);
            }
        });

        return () => {
            liveSessionManagerRef.current?.stop();
        };

    }, []);

    // Auto-save messages whenever they change
    useEffect(() => {
        if (messages.length > 0) {
            StorageService.saveCurrentSession(messages, activeDomain);
        }
    }, [messages, activeDomain]);

    const toggleTheme = () => {
        setTheme(prevTheme => {
            const newTheme = prevTheme === 'light' ? 'dark' : 'light';
            document.documentElement.classList.toggle('dark', newTheme === 'dark');
            return newTheme;
        });
    };
    
    const handleSuggestionClick = (prompt: string) => {
        setNewMessagePrompt(prompt);
    };

    const handleToggleListening = () => {
        if (isListening) {
            liveSessionManagerRef.current?.stop();
        } else {
            liveSessionManagerRef.current?.start();
        }
    };

    const handleDomainSelect = (domainId: string) => {
        const domain = getDomainContext(domainId);
        if (domain) {
            setActiveDomain(domain);
            // Add welcome message to chat
            const welcomeMessage: Message = {
                id: Date.now(),
                sender: Sender.Bot,
                content: domain.welcomeMessage
            };
            setMessages(prev => [...prev, welcomeMessage]);
        }
    };

    const handleSessionSelect = (sessionId: string) => {
        const session = StorageService.loadSession(sessionId);
        if (session) {
            setMessages(session.messages);
            setCurrentSessionId(session.id);
            const domain = getDomainContext(session.domainId);
            if (domain) {
                setActiveDomain(domain);
            }
            setShowHistory(false);
        }
    };

    const handleNewConversation = () => {
        StorageService.startNewSession();
        setMessages([]);
        setCurrentSessionId(null);
        setCurrentContext(null);
        setActiveDomain(getDefaultDomain());
        setShowHistory(false);
    };

    return (
        <div className={`flex h-screen bg-bg-light dark:bg-dark-bg-main text-text-primary dark:text-text-primary-dark font-sans`}>
            <Sidebar
                isCollapsed={isSidebarCollapsed}
                activeDomain={activeDomain.id}
                onDomainSelect={handleDomainSelect}
            />

            {/* Conversation History Sidebar */}
            {showHistory && (
                <ConversationHistory
                    currentSessionId={currentSessionId}
                    onSessionSelect={handleSessionSelect}
                    onNewConversation={handleNewConversation}
                    onClose={() => setShowHistory(false)}
                />
            )}
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header
                    onToggleTheme={toggleTheme}
                    currentTheme={theme}
                    onToggleSidebar={() => setIsSidebarCollapsed(prev => !prev)}
                    activeDomain={activeDomain}
                    onToggleHistory={() => setShowHistory(prev => !prev)}
                    showHistory={showHistory}
                />
                <main className="flex-1 flex overflow-hidden">
                    <ChatView
                        onNewBotMessage={setCurrentContext}
                        newPrompt={newMessagePrompt}
                        onPromptSent={() => setNewMessagePrompt(null)}
                        messages={messages}
                        setMessages={setMessages}
                        liveTranscript={liveTranscript}
                        isListening={isListening}
                        onToggleListening={handleToggleListening}
                        activeDomain={activeDomain}
                    />
                    <ContextPanel
                        context={currentContext}
                        onSuggestionClick={handleSuggestionClick}
                        activeDomain={activeDomain}
                    />
                </main>
            </div>
        </div>
    );
};

export default App;