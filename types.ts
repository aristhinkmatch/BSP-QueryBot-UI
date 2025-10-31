


export enum Sender {
    User,
    Bot,
}

export interface SummaryPart {
    type: 'text' | 'metric';
    value: string | number;
    unit?: string;
    bold?: boolean;
    change?: 'increase' | 'decrease';
}

// Fix: Define ChartContextData here as the single source of truth for types to avoid circular dependencies.
export interface ChartContextData {
}

export type ContextType = 'numeric' | 'financial' | 'map' | 'chart' | 'list' | 'none';

// --- Context Data Types ---
export interface KpiCardData {
    title: string;
    value: string;
    target?: string;
    variance?: string;
    varianceType?: 'increase' | 'decrease';
}

export interface NumericContext {
    kpis: KpiCardData[];
}

export interface FinancialContext {
    kpi: KpiCardData;
}

// --- Top Level Data Structures ---
export interface DataLineage {
    source: string;
    lastUpdate: string;
    access: string;
}

export interface Anomaly {
    level: 'warning' | 'error';
    message: string;
}

export interface BotMessageData {
    summaryParts: SummaryPart[];
    quickActions: string[];
    contextType: ContextType;
    contextData?: NumericContext | FinancialContext | ChartContextData; 
    
    // Information specifically for the context panel
    dataLineage: DataLineage;
    aiSuggestions: string[];
    anomaly?: Anomaly;
}

export interface Message {
    id: number;
    sender: Sender;
    content: string | BotMessageData;
}

export interface LiveTranscript {
    user: string;
    bot: string;
}
