
import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender, BotMessageData, LiveTranscript } from '../types';
import { askInsightBot } from '../services/geminiService';
import { DomainContext } from '../config/domainContexts';
import MessageBubble from './MessageBubble';
import PromptBox from './PromptBox';
import BotMessageSkeleton from './BotMessageSkeleton';

interface ChatViewProps {
    onNewBotMessage: (data: BotMessageData | null) => void;
    newPrompt: string | null;
    onPromptSent: () => void;
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    liveTranscript: LiveTranscript | null;
    isListening: boolean;
    onToggleListening: () => void;
    activeDomain: DomainContext;
}

const LiveTranscriptBubble: React.FC<{ transcript: LiveTranscript }> = ({ transcript }) => {
    return (
        <>
            {transcript.user && (
                <div className="flex w-full justify-end animate-fade-in">
                    <div className="max-w-3xl w-full ml-10">
                        <div className="bg-user-bubble text-user-bubble-text p-3 rounded-lg shadow-sm opacity-75">
                            {transcript.user}
                        </div>
                    </div>
                </div>
            )}
            {transcript.bot && (
                 <div className="flex w-full justify-start mt-2 animate-fade-in">
                    <div className="max-w-3xl w-full mr-10">
                        <div className="bg-dark-surface p-4 rounded-lg shadow-md border border-border-dark opacity-75">
                            <p>{transcript.bot}</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};


const ChatView: React.FC<ChatViewProps> = ({
    onNewBotMessage,
    newPrompt,
    onPromptSent,
    messages,
    setMessages,
    liveTranscript,
    isListening,
    onToggleListening,
    activeDomain
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading, liveTranscript]);

    useEffect(() => {
        if (newPrompt) {
            handleSendMessage(newPrompt);
            onPromptSent();
        }
    }, [newPrompt]);
    
    const handleSendMessage = async (prompt: string) => {
        if (!prompt.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now(),
            sender: Sender.User,
            content: prompt,
        };
        
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        onNewBotMessage(null); // Clear context while loading

        try {
            // For voice queries, pass additional options for backend integration
            const isVoiceQuery = liveTranscript?.user && liveTranscript.user.trim() === prompt.trim();
            const botResponseData: BotMessageData = await askInsightBot(prompt, {
                isVoiceQuery,
                sessionId: 'session_' + Date.now(), // TODO: Use actual session ID
                domainContext: activeDomain.id,
                voiceConfidence: isVoiceQuery ? 0.9 : undefined // TODO: Use actual confidence score
            });
            const botMessage: Message = {
                id: Date.now() + 1,
                sender: Sender.Bot,
                content: botResponseData,
            };
            setMessages(prev => [...prev, botMessage]);
            onNewBotMessage(botResponseData);
        } catch (error) {
            console.error("Error fetching bot response:", error);
            const errorData: BotMessageData = {
                 summaryParts: [{ type: 'text', value: 'Sorry, an error occurred. Please try again.' }],
                 quickActions: [],
                 contextType: 'none',
                 dataLineage: { source: 'System', lastUpdate: new Date().toLocaleTimeString(), access: 'Error' },
                 aiSuggestions: [],
            };
            const errorMessage: Message = {
                 id: Date.now() + 1,
                 sender: Sender.Bot,
                 content: errorData
            };
            setMessages(prev => [...prev, errorMessage]);
            onNewBotMessage(errorData);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="flex-1 flex flex-col bg-dark-bg-main relative">
            {/* Premium Subtle Background Pattern */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)',
                    backgroundSize: '32px 32px'
                }}></div>
            </div>

            {/* Sample Queries Banner (shown when empty) */}
            {messages.length === 0 && !isLoading && (
                <div className="border-b border-border-dark bg-dark-surface-elevated/50 backdrop-blur-sm p-4 relative z-10">
                    <div className="max-w-4xl mx-auto">
                        <p className="text-xs text-text-tertiary-dark mb-3 font-medium">Coba pertanyaan berikut:</p>
                        <div className="flex flex-wrap gap-2">
                            {activeDomain.sampleQueries.map((query, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSendMessage(query)}
                                    className="text-xs px-3 py-1.5 rounded-lg bg-dark-surface-secondary hover:bg-accent-primary hover:text-white text-text-secondary-dark border border-border-subtle-dark hover:border-accent-primary transition-all duration-200 font-medium shadow-sm hover:shadow-md hover:scale-105"
                                >
                                    {query}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Messages Container */}
            <div className="flex-1 p-8 space-y-8 overflow-y-auto relative z-10">
                {messages.map(msg => (
                    <MessageBubble
                        key={msg.id}
                        message={msg}
                        onQuickActionClick={handleSendMessage}
                    />
                ))}
                {isLoading && <BotMessageSkeleton />}
                {liveTranscript && <LiveTranscriptBubble transcript={liveTranscript} />}
                <div ref={scrollRef} />
            </div>

            {/* Premium Input Footer */}
            <div className="p-6 border-t border-border-dark bg-dark-surface/50 backdrop-blur-lg relative z-10 shadow-xl">
                <PromptBox
                    onSubmit={handleSendMessage}
                    isLoading={isLoading}
                    isListening={isListening}
                    onToggleListening={onToggleListening}
                    sampleQueries={activeDomain.sampleQueries}
                />
            </div>
        </div>
    );
};

export default ChatView;
