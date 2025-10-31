import React from 'react';

interface InsightCardProps {
    title: string;
    value: string;
    change?: string;
    changeType?: 'increase' | 'decrease';
    description: string;
}

const InsightCard: React.FC<InsightCardProps> = ({ title, value, change, changeType, description }) => {
    const changeClass = changeType === 'increase' ? 'text-success' : 'text-error';
    const changeBgClass = changeType === 'increase' ? 'bg-success/10' : 'bg-error/10';
    const changeSymbol = changeType === 'increase' ? '↗' : '↘';

    return (
        <div className="group relative bg-gradient-to-br from-dark-surface-elevated to-dark-surface p-5 rounded-2xl border border-border-dark hover:border-accent-primary/50 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden">
            {/* Premium Accent Corner */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-accent-primary/10 to-transparent rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            {/* Content */}
            <div className="relative z-10">
                <h3 className="text-xs font-semibold text-text-tertiary-dark uppercase tracking-wider mb-3">{title}</h3>
                <p className="text-3xl font-bold text-text-primary-dark mb-3 tracking-tight">{value}</p>
                <div className="flex items-center gap-2">
                    {change && changeType && (
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${changeBgClass} ${changeClass} text-xs font-semibold`}>
                            <span className="text-base">{changeSymbol}</span>
                            {change}
                        </span>
                    )}
                    <span className="text-xs text-text-secondary-dark font-medium">{description}</span>
                </div>
            </div>

            {/* Bottom Accent Line */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </div>
    );
};

export default InsightCard;