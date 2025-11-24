/**
 * Palm Plantation Domain-Specific Types
 * Enhanced type definitions for BSP QueryBot UI
 */

export enum Sender {
    User,
    Bot,
}

export enum ProductionDomain {
    TBS_RECEIVE = 'tbs_receive',
    TBS_HOME_GROUND = 'tbs_home_ground', 
    TBS_THIRD_PARTY = 'tbs_third_party',
    FFB_PROCESS = 'ffb_process',
    CPO_PRODUCE = 'cpo_produce',
    PK_PRODUCE = 'pk_produce'
}

export enum BudgetDomain {
    FFB_BUDGET = 'ffb_budget',
    CPO_BUDGET = 'cpo_budget', 
    PK_BUDGET = 'pk_budget'
}

export enum EfficiencyMetrics {
    TBS_EFFICIENCY = 'tbs_efficiency',
    CPO_YIELD = 'cpo_yield',
    PK_YIELD = 'pk_yield',
    BUDGET_ACHIEVEMENT_FFB = 'budget_achievement_ffb',
    BUDGET_ACHIEVEMENT_CPO = 'budget_achievement_cpo',
    BUDGET_ACHIEVEMENT_PK = 'budget_achievement_pk'
}

export interface SummaryPart {
    type: 'text' | 'metric' | 'efficiency' | 'budget_variance' | 'production_kpi';
    value: string | number;
    unit?: string;
    bold?: boolean;
    change?: 'increase' | 'decrease';
    domain?: ProductionDomain | BudgetDomain | EfficiencyMetrics;
    target?: number;
    variance?: number;
    status?: 'normal' | 'warning' | 'critical';
}

export interface ChartContextData {
    // Palm plantation specific chart data
    productionChart?: {
        type: 'line' | 'bar' | 'area';
        data: {
            labels: string[];
            datasets: {
                label: string;
                data: number[];
                color: string;
            }[];
        };
        title: string;
    };
    efficiencyChart?: {
        type: 'gauge' | 'progress';
        metrics: {
            name: string;
            value: number;
            target: number;
            status: 'normal' | 'warning' | 'critical';
        }[];
    };
    budgetChart?: {
        type: 'comparison';
        actual: number;
        budget: number;
        variance: number;
        product: 'FFB' | 'CPO' | 'PK';
    };
}

export type ContextType = 'numeric' | 'financial' | 'production' | 'efficiency' | 'map' | 'chart' | 'list' | 'none';

// --- Context Data Types ---
export interface KpiCardData {
    title: string;
    value: string;
    target?: string;
    variance?: string;
    varianceType?: 'increase' | 'decrease';
    unit?: string;
    status?: 'normal' | 'warning' | 'critical';
    trend?: 'up' | 'down' | 'stable';
    domain?: ProductionDomain | BudgetDomain;
}

export interface NumericContext {
    kpis: KpiCardData[];
    period?: {
        start: string;
        end: string;
    };
    comparison?: {
        previous_period: string;
        change_percentage: number;
    };
}

export interface FinancialContext {
    kpi: KpiCardData;
    breakdown?: {
        category: string;
        amount: number;
        percentage: number;
    }[];
    variance_analysis?: {
        budget: number;
        actual: number;
        variance: number;
        variance_percentage: number;
    };
}

export interface ProductionContext {
    tbs_metrics: {
        received: number;
        home_ground: number;
        third_party: number;
        efficiency: number;
    };
    processing_metrics: {
        ffb_process: number;
        cpo_produce: number;
        pk_produce: number;
        cpo_yield: number;
        pk_yield: number;
    };
    estate_breakdown?: {
        estate_code: string;
        estate_name: string;
        performance: KpiCardData[];
    }[];
}

export interface EfficiencyContext {
    efficiency_scores: {
        tbs_efficiency: number;
        cpo_yield: number;
        pk_yield: number;
        overall_performance: number;
    };
    benchmark_comparison?: {
        industry_average: number;
        best_practice: number;
        current_position: 'below' | 'average' | 'above';
    };
    improvement_opportunities?: {
        area: string;
        potential_gain: number;
        difficulty: 'easy' | 'medium' | 'hard';
    }[];
}

// --- Top Level Data Structures ---
export interface DataLineage {
    source: string;
    lastUpdate: string;
    access: string;
    data_quality?: 'excellent' | 'good' | 'fair' | 'poor';
    record_count?: number;
}

export interface Anomaly {
    level: 'info' | 'warning' | 'error' | 'critical';
    message: string;
    domain?: ProductionDomain | BudgetDomain;
    metric_value?: number;
    expected_range?: [number, number];
    action_required?: boolean;
}

export interface BotMessageData {
    summaryParts: SummaryPart[];
    quickActions: string[];
    contextType: ContextType;
    contextData?: NumericContext | FinancialContext | ProductionContext | EfficiencyContext | ChartContextData; 
    
    // Information specifically for the context panel
    dataLineage: DataLineage;
    aiSuggestions: string[];
    anomaly?: Anomaly;
    
    // Palm plantation specific enhancements
    production_insights?: {
        best_performing_estate?: string;
        efficiency_trend?: 'improving' | 'stable' | 'declining';
        source_optimization?: {
            recommendation: string;
            potential_savings: number;
        };
    };
    
    budget_insights?: {
        variance_analysis?: {
            product: 'FFB' | 'CPO' | 'PK';
            status: 'under_budget' | 'on_budget' | 'over_budget';
            magnitude: number;
        }[];
        financial_health_score?: number;
    };
}

export interface Message {
    id: number;
    sender: Sender;
    content: string | BotMessageData;
    timestamp?: string;
    domain_context?: string;
}

// Voice and Audio Types
export interface LiveTranscript {
    user: string;
    bot: string;
    language?: 'id' | 'en';
    confidence?: number;
}

// Domain-specific suggestion types
export interface DomainSuggestion {
    id: string;
    text: string;
    category: 'production' | 'budget' | 'efficiency' | 'operational' | 'strategic';
    priority: 'high' | 'medium' | 'low';
    description?: string;
}

// Estate and Location Types
export interface EstateInfo {
    id: string;
    code: string;
    name: string;
    location?: {
        latitude: number;
        longitude: number;
        region: string;
    };
    performance_metrics?: {
        tbs_efficiency: number;
        budget_achievement: number;
        overall_score: number;
    };
}

// Alert and Notification Types
export interface SystemAlert {
    id: string;
    type: 'production' | 'budget' | 'system' | 'maintenance';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    message: string;
    timestamp: string;
    acknowledged: boolean;
    action_required: boolean;
}

// Dashboard Widget Types
export interface DashboardWidget {
    id: string;
    type: 'kpi' | 'chart' | 'table' | 'alert' | 'map';
    title: string;
    domain: string;
    position: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    config: any;
    data?: any;
}