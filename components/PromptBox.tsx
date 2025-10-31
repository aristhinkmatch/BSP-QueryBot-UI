import React, { useState, useRef, useEffect } from 'react';
import { MicrophoneIcon, SendIcon, StopIcon } from './Icons';

interface PromptBoxProps {
    onSubmit: (prompt: string) => void;
    isLoading: boolean;
    isListening: boolean;
    onToggleListening: () => void;
    sampleQueries?: string[];
}

const SuggestionChip = ({ text, onClick }: { text: string, onClick: (text: string) => void }) => (
    <button
        onClick={() => onClick(text)}
        className="group/suggest text-[11px] px-2.5 py-1 border border-border-dark rounded-xl bg-dark-surface hover:bg-accent-primary hover:border-accent-primary text-text-secondary-dark hover:text-white transition-all duration-200 font-medium shadow-sm hover:shadow-md hover:scale-105"
    >
        <span className="relative z-10">{text}</span>
    </button>
);

const PromptBox: React.FC<PromptBoxProps> = ({ onSubmit, isLoading, isListening, onToggleListening, sampleQueries = [] }) => {
    const [prompt, setPrompt] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [prompt]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() && !isLoading) {
            onSubmit(prompt);
            setPrompt('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const placeholderText = isListening ? "Mendengarkan..." : "Tanyakan sesuatu tentang data Anda...";

    // Take first 3 queries for compact display above input
    const displayQueries = sampleQueries.slice(0, 3);

    return (
        <div className="max-w-4xl mx-auto">
            {/* Premium Suggestion Chips - Domain Specific */}
            {displayQueries.length > 0 && (
                <div className="hidden sm:flex justify-center flex-wrap gap-2.5 mb-4">
                    {displayQueries.map((query, index) => (
                        <SuggestionChip key={index} text={query} onClick={onSubmit} />
                    ))}
                </div>
            )}

            {/* Premium Input Container */}
            <form onSubmit={handleSubmit} className="relative group/form">
                <div className="flex items-end bg-gradient-to-br from-dark-surface-elevated to-dark-surface p-3 rounded-2xl border border-border-dark focus-within:border-accent-primary shadow-lg focus-within:shadow-glow transition-all duration-300">
                    {/* Animated Border Gradient */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-primary opacity-0 group-focus-within/form:opacity-20 blur-xl transition-opacity duration-500"></div>

                    <textarea
                        ref={textareaRef}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="flex-1 bg-transparent px-3 py-2.5 resize-none focus:outline-none text-base max-h-40 text-text-primary-dark placeholder:text-text-tertiary-dark relative z-10"
                        rows={1}
                        disabled={isLoading || isListening}
                        placeholder={placeholderText}
                    />

                    {/* Premium Voice Button */}
                    <button
                        type="button"
                        onClick={onToggleListening}
                        className={`relative p-3 rounded-xl self-end ml-2 transition-all duration-300 group/mic overflow-hidden ${
                            isListening
                                ? 'bg-error text-white shadow-lg shadow-error/30 animate-pulse-mic'
                                : 'bg-dark-surface-secondary hover:bg-dark-surface-elevated text-text-secondary-dark hover:text-accent-primary'
                        }`}
                        aria-label={isListening ? "Stop listening" : "Start voice input"}
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/0 via-accent-primary/20 to-accent-primary/0 opacity-0 group-hover/mic:opacity-100 transition-opacity"></div>
                        {isListening ? (
                            <StopIcon className="relative z-10 h-5 w-5" />
                        ) : (
                            <MicrophoneIcon className="relative z-10 h-5 w-5 group-hover/mic:scale-110 transition-transform" />
                        )}
                    </button>

                    {/* Premium Send Button */}
                    <button
                        type="submit"
                        className="relative p-3 rounded-xl bg-gradient-to-r from-accent-primary to-accent-primary-hover text-white disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed transition-all duration-300 self-end ml-2 shadow-lg hover:shadow-xl disabled:shadow-none group/send overflow-hidden disabled:opacity-50"
                        disabled={!prompt.trim() || isLoading || isListening}
                        aria-label="Send message"
                    >
                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/send:opacity-100 transition-opacity"></div>
                        <SendIcon className="relative z-10 h-5 w-5 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5 transition-transform" />
                    </button>
                </div>

                {/* Character Counter (optional) */}
                {prompt.length > 100 && (
                    <div className="absolute -bottom-6 right-2 text-xs text-text-tertiary-dark">
                        {prompt.length} karakter
                    </div>
                )}
            </form>
        </div>
    );
};

export default PromptBox;