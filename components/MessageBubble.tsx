import React from 'react';
import { Message, Sender } from '../types';
import BotMessage from './BotMessage';

interface MessageBubbleProps {
    message: Message;
    onQuickActionClick: (prompt: string) => void;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onQuickActionClick }) => {
    const isUser = message.sender === Sender.User;

    return (
        <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-slide-in group`}>
            <div className={`max-w-4xl w-full ${isUser ? 'ml-12' : 'mr-12'}`}>
                {isUser ? (
                    <div className="relative">
                        <div className="bg-gradient-to-br from-user-bubble to-accent-primary/20 text-user-bubble-text px-4 py-3 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 border border-accent-primary/20">
                            <p className="text-sm leading-relaxed">{typeof message.content === 'string' && message.content}</p>
                        </div>
                        {/* User message timestamp (optional) */}
                        <div className="absolute -bottom-5 right-2 text-xs text-text-tertiary-dark opacity-0 group-hover:opacity-100 transition-opacity">
                            Just now
                        </div>
                    </div>
                ) : (
                    <BotMessage
                        data={message.content}
                        onQuickActionClick={onQuickActionClick}
                    />
                )}
            </div>
        </div>
    );
};

export default MessageBubble;