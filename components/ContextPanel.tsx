import React from 'react';
import { Anomaly, BotMessageData, DataLineage, FinancialContext, KpiCardData, NumericContext, ContextType } from '../types';
import { DomainContext } from '../config/domainContexts';
import InsightCard from './InsightCard';
import { MapIcon, PdfIcon, ExcelIcon, EmailIcon } from './Icons';

// --- Sub-components for the Context Panel ---

const AnomalyAlert: React.FC<{ anomaly: Anomaly }> = ({ anomaly }) => {
    const isWarning = anomaly.level === 'warning';
    const bgColor = isWarning ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-red-100 dark:bg-red-900/30';
    const textColor = isWarning ? 'text-yellow-800 dark:text-yellow-200' : 'text-red-800 dark:text-red-200';
    const icon = isWarning ? '⚠️' : '❗️';

    return (
        <div className={`p-3 rounded-lg ${bgColor} ${textColor} text-sm font-medium`}>
            <span className="mr-2">{icon}</span>
            {anomaly.message}
        </div>
    );
};

const DataContext: React.FC<{ contextType: ContextType; contextData?: any }> = ({ contextType, contextData }) => {
    switch (contextType) {
        case 'numeric':
            const numericData = contextData as NumericContext;
            return (
                <div className="space-y-3">
                    {numericData.kpis.map(kpi => <InsightCard key={kpi.title} title={kpi.title} value={kpi.value} change={kpi.variance} changeType={kpi.varianceType} description={kpi.target || ''} />)}
                </div>
            );
        case 'financial':
            const financialData = contextData as FinancialContext;
            return <InsightCard title={financialData.kpi.title} value={financialData.kpi.value} change={financialData.kpi.variance} changeType={financialData.kpi.varianceType} description={financialData.kpi.target || ''} />;
        case 'map':
            return (
                <div className="bg-surface-light dark:bg-dark-surface p-4 rounded-lg border border-border-light dark:border-border-dark">
                    <h3 className="font-semibold mb-2 text-text-primary dark:text-text-primary-dark">Peta Lahan: Blok C</h3>
                    <div className="h-48 flex items-center justify-center text-text-secondary dark:text-text-secondary-dark bg-gray-100 dark:bg-gray-800 rounded">
                        <MapIcon className="h-12 w-12" />
                        <span className="ml-2">Placeholder Peta</span>
                    </div>
                </div>
            );
        default:
            return null;
    }
};

const AiSuggestions: React.FC<{ suggestions: string[]; onClick: (prompt: string) => void }> = ({ suggestions, onClick }) => (
    <div>
        <h3 className="text-xs font-bold text-text-tertiary-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="text-accent-primary">→</span> Langkah Berikutnya
        </h3>
        <div className="flex flex-col space-y-2">
            {suggestions.map(prompt => (
                <button
                    key={prompt}
                    onClick={() => onClick(prompt)}
                    className="group text-left text-sm p-3.5 rounded-xl bg-dark-surface-elevated hover:bg-accent-primary hover:text-white border border-border-subtle-dark hover:border-accent-primary transition-all duration-200 font-medium shadow-sm hover:shadow-md hover:scale-[1.02] relative overflow-hidden"
                >
                    <span className="relative z-10">{prompt}</span>
                    <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/0 via-accent-primary/10 to-accent-primary/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
            ))}
        </div>
    </div>
);

const DataLineageInfo: React.FC<{ lineage: DataLineage }> = ({ lineage }) => (
    <div className="bg-gradient-to-br from-dark-surface-elevated to-dark-surface p-4 rounded-xl text-xs space-y-3 border border-border-dark shadow-md">
        <div className="flex items-center gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-accent-primary/10 flex items-center justify-center text-accent-primary">
                📁
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-text-tertiary-dark font-medium mb-0.5">Sumber Data</p>
                <p className="text-text-primary-dark font-mono text-xs truncate">{lineage.source}</p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center text-success">
                ⏱️
            </div>
            <div className="flex-1">
                <p className="text-text-tertiary-dark font-medium mb-0.5">Pembaruan Terakhir</p>
                <p className="text-text-secondary-dark">{lineage.lastUpdate}</p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-info/10 flex items-center justify-center text-info">
                🔒
            </div>
            <div className="flex-1">
                <p className="text-text-tertiary-dark font-medium mb-0.5">Akses</p>
                <p className="text-text-secondary-dark">{lineage.access}</p>
            </div>
        </div>
    </div>
);

const RecentQueries: React.FC<{ onClick: (prompt: string) => void }> = ({ onClick }) => {
    const queries = ['Tren panen 3 bulan terakhir', 'Curah hujan vs produksi', 'Biaya tenaga kerja per blok'];
    return (
        <div>
            <h3 className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark mb-2">🗂️ Kueri Terkini</h3>
            <div className="flex flex-col space-y-2">
                 {queries.map(q => <button key={q} onClick={() => onClick(q)} className="text-left text-xs p-2 rounded-md bg-surface-light dark:bg-dark-surface hover:bg-gray-200 dark:hover:bg-gray-700/50 border border-border-light dark:border-border-dark transition-colors truncate">{q}</button>)}
            </div>
        </div>
    );
};

const QuickActionsPanel: React.FC = () => (
    <div>
        <h3 className="text-xs font-bold text-text-tertiary-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="text-accent-gold">📤</span> Ekspor Data
        </h3>
        <div className="grid grid-cols-3 gap-3">
            <button className="group flex flex-col items-center justify-center p-4 bg-dark-surface-elevated rounded-xl hover:bg-error/10 hover:border-error border border-border-dark transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105">
                <PdfIcon className="w-7 h-7 mb-2 text-text-tertiary-dark group-hover:text-error transition-colors" />
                <span className="text-xs font-medium text-text-tertiary-dark group-hover:text-error">PDF</span>
            </button>
            <button className="group flex flex-col items-center justify-center p-4 bg-dark-surface-elevated rounded-xl hover:bg-success/10 hover:border-success border border-border-dark transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105">
                <ExcelIcon className="w-7 h-7 mb-2 text-text-tertiary-dark group-hover:text-success transition-colors" />
                <span className="text-xs font-medium text-text-tertiary-dark group-hover:text-success">Excel</span>
            </button>
            <button className="group flex flex-col items-center justify-center p-4 bg-dark-surface-elevated rounded-xl hover:bg-accent-primary/10 hover:border-accent-primary border border-border-dark transition-all duration-200 shadow-sm hover:shadow-md hover:scale-105">
                <EmailIcon className="w-7 h-7 mb-2 text-text-tertiary-dark group-hover:text-accent-primary transition-colors" />
                <span className="text-xs font-medium text-text-tertiary-dark group-hover:text-accent-primary">Email</span>
            </button>
        </div>
    </div>
);


// --- Main Context Panel Component ---

interface ContextPanelProps {
    context: BotMessageData | null;
    onSuggestionClick: (prompt: string) => void;
    activeDomain: DomainContext;
}

const ContextPanel: React.FC<ContextPanelProps> = ({ context, onSuggestionClick, activeDomain }) => {

    const renderFullContext = (context: BotMessageData) => (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex-1 space-y-6">
                {context.anomaly && <AnomalyAlert anomaly={context.anomaly} />}
                <DataContext contextType={context.contextType} contextData={context.contextData} />
                <AiSuggestions suggestions={context.aiSuggestions} onClick={onSuggestionClick} />
                <QuickActionsPanel />
                <RecentQueries onClick={onSuggestionClick} />
            </div>
            <DataLineageInfo lineage={context.dataLineage} />
        </div>
    );

    const renderDomainQueries = () => (
        <div className="flex flex-col h-full space-y-6">
            <div className="flex-1 space-y-6">
                {/* Domain Sample Queries - Vertical List Style */}
                <div>
                    <h3 className="text-xs font-bold text-text-tertiary-dark uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="text-accent-primary">💡</span> Pertanyaan Populer
                    </h3>
                    <div className="space-y-2">
                        {activeDomain.sampleQueries.map((query, index) => (
                            <button
                                key={index}
                                onClick={() => onSuggestionClick(query)}
                                className="group w-full text-left text-xs p-3 rounded-lg bg-gradient-to-r from-dark-surface-elevated to-dark-surface hover:from-accent-primary/10 hover:to-accent-primary/5 border border-border-subtle-dark hover:border-accent-primary transition-all duration-200 font-medium shadow-sm hover:shadow-md relative overflow-hidden"
                            >
                                <div className="flex items-start gap-2">
                                    <span className="text-accent-primary mt-0.5 text-sm">→</span>
                                    <span className="flex-1 text-text-secondary-dark group-hover:text-text-primary-dark transition-colors">{query}</span>
                                </div>
                                <div className="absolute right-0 top-0 bottom-0 w-1 bg-accent-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Quick Insights */}
                <div>
                    <h3 className="text-xs font-bold text-text-tertiary-dark uppercase tracking-wider mb-3 flex items-center gap-2">
                        <span className="text-accent-gold">⚡</span> Quick Insights
                    </h3>
                    <div className="grid grid-cols-2 gap-2">
                        {activeDomain.quickInsights.map((insight, index) => (
                            <div
                                key={index}
                                className="p-3 rounded-lg bg-dark-surface-elevated border border-border-subtle-dark text-center"
                            >
                                <span className="text-xs font-medium text-text-secondary-dark">{insight}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <QuickActionsPanel />
            </div>
        </div>
    );

    return (
        <aside className="w-[400px] bg-dark-surface-secondary/50 backdrop-blur-sm border-l border-border-dark p-6 hidden lg:flex flex-col overflow-y-auto animate-slide-in-right shadow-xl">
            {context ? renderFullContext(context) : renderDomainQueries()}
        </aside>
    );
};

export default ContextPanel;