import React from 'react';
import { BotMessageData, SummaryPart } from '../types';
import AnimatedNumber from './AnimatedNumber';

interface BotMessageProps {
    data: BotMessageData | string;
    onQuickActionClick: (prompt: string) => void;
}

const renderSummaryPart = (part: SummaryPart, index: number) => {
    const changeClass = part.change === 'increase' ? 'text-success' : 'text-error';
    const changeSymbol = part.change === 'increase' ? '▲' : '▼';

    if (part.type === 'metric') {
        return (
            <span key={index} className={`font-semibold ${part.bold ? 'font-bold' : ''} ${part.change ? changeClass : ''}`}>
                {part.change && <span className={`mr-1`}>{changeSymbol}</span>}
                <AnimatedNumber value={part.value as number} decimals={part.unit?.includes('%') || part.unit?.includes('ppt') ? 1 : 0} />
                {part.unit}
            </span>
        );
    }
    return <span key={index} className={part.bold ? 'font-bold' : ''}>{part.value}</span>;
};

const BotMessage: React.FC<BotMessageProps> = ({ data, onQuickActionClick }) => {
    if (typeof data === 'string' || !('summaryParts' in data)) {
        return (
            <div className="bg-dark-surface-elevated p-4 rounded-2xl shadow-lg border border-border-dark">
                <p className="text-sm text-text-primary-dark">{typeof data === 'string' ? data : JSON.stringify(data)}</p>
            </div>
        );
    }

    const { summaryParts, quickActions, dataLineage } = data;

    return (
        <div className="bg-gradient-to-br from-dark-surface-elevated to-dark-surface p-5 rounded-2xl shadow-premium border border-border-dark space-y-4 relative overflow-hidden group hover:shadow-premium-lg transition-all duration-300">
            {/* Premium Accent Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent-primary via-accent-secondary to-accent-primary opacity-80"></div>

            {/* Subtle Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

            {/* Content */}
            <div className="text-sm leading-relaxed whitespace-pre-wrap relative z-10 text-text-primary-dark">
                {summaryParts.map(renderSummaryPart)}
            </div>

            {/* Premium Quick Actions */}
            {quickActions.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 relative z-10">
                    {quickActions.map(chip => (
                        <button
                            key={chip}
                            onClick={() => onQuickActionClick(chip)}
                            className="group/chip bg-dark-surface-secondary hover:bg-accent-primary text-text-primary-dark hover:text-white text-xs px-3 py-2 rounded-xl font-medium transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105 border border-border-subtle-dark hover:border-accent-primary relative overflow-hidden"
                        >
                            <span className="relative z-10">{chip}</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/0 via-accent-primary/20 to-accent-primary/0 opacity-0 group-hover/chip:opacity-100 transition-opacity"></div>
                        </button>
                    ))}
                </div>
            )}

            {/* Premium Footer */}
            <div className="pt-4 border-t border-border-subtle-dark relative z-10">
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2 text-[10px] text-text-tertiary-dark">
                        <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse"></div>
                        <span className="font-medium">Sumber:</span>
                        <span className="text-text-secondary-dark font-mono">{dataLineage.source}</span>
                    </div>
                    <div className="h-3 w-px bg-border-subtle-dark"></div>
                    <div className="text-[10px] text-text-tertiary-dark">
                        <span className="font-medium">Diperbarui:</span>{' '}
                        <span className="text-text-secondary-dark">{dataLineage.lastUpdate}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BotMessage;