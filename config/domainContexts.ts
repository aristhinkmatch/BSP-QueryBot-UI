// BSP Domain-specific context configurations for Palm Plantation Intelligence

export interface DomainContext {
    id: string;
    name: string;
    icon: string;
    description: string;
    welcomeMessage: string;
    sampleQueries: string[];
    contextPrompt: string; // System prompt for AI
    quickInsights: string[];
    bspDomain: 'produksi' | 'biaya_efisiensi' | 'sdm_lapangan' | 'peta_lahan' | 'irigasi_cuaca' | 'laporan' | 'beranda';
}

export const domainContexts: DomainContext[] = [
    {
        id: 'beranda',
        name: 'Beranda BSP',
        icon: '🏠',
        description: 'Dashboard overview plantations dan intelijen bisnis',
        welcomeMessage: 'Selamat datang di BSP QueryBot AI! Sistem kecerdasan buatan untuk plantations PT Bakrie Sumatera. Tanyakan tentang data produksi, efisiensi, dan performance estates.',
        sampleQueries: [
            'Tampilkan overview performa estates hari ini',
            'Apa insight kunci dari data produksi terkini?',
            'Bandingkan achievement vs budget bulan ini',
            'Alert dan anomali apa yang perlu perhatian?',
            'Rekomendasi strategis untuk improve performance'
        ],
        contextPrompt: 'You are BSP QueryBot AI, specialized for PT Bakrie Sumatera Plantation intelligence. Focus on TBS production, CPO/PK yields, budget achievement, estate performance, and operational insights. Respond in Indonesian and English as appropriate.',
        quickInsights: [
            'Performance Overview',
            'Budget Achievement',
            'Production Alerts',
            'Strategic Insights',
            'Estate Rankings'
        ],
        bspDomain: 'beranda'
    },
    {
        id: 'produksi',
        name: 'Produksi TBS',
        icon: '🌴',
        description: 'Analisis produksi TBS dari home ground & third party',
        welcomeMessage: 'Mode Produksi TBS aktif. Monitor hasil panen dari own plantation vs third party, analisis efisiensi processing, dan optimasi yield.',
        sampleQueries: [
            'Berapa total TBS diterima hari ini dari home ground vs third party?',
            'Efisiensi processing TBS bagaimana dibanding target 75%?',
            'Estate mana yang over/underperform dalam TBS yield?',
            'Trend produksi TBS 3 bulan terakhir dan forecast?',
            'Optimalisasi mix TBS: own vs third party untuk cost efficiency?',
            'Analisis CPO & PK yield per estate dengan benchmark industry'
        ],
        contextPrompt: 'You are analyzing TBS (Tandan Buah Segar) production data for palm oil plantation. Focus on TBS reception from home ground and third-party sources, processing efficiency, FFB to CPO/PK conversion yields, and estate-level performance optimization.',
        quickInsights: [
            'TBS Daily Summary',
            'Source Mix Analysis',
            'Processing Efficiency',
            'Yield Optimization',
            'Estate Performance'
        ],
        bspDomain: 'produksi'
    },
    {
        id: 'biaya_efisiensi',
        name: 'Biaya & Efisiensi',
        icon: '💰',
        description: 'Analisis budget vs actual dan cost optimization',
        welcomeMessage: 'Mode Biaya & Efisiensi aktif. Monitor budget achievement FFB/CPO/PK, variance analysis, dan cost optimization opportunities.',
        sampleQueries: [
            'Budget achievement FFB, CPO, PK bulan ini vs target?',
            'Variance analysis: mana yang over/under budget dan penyebabnya?',
            'Cost per ton TBS processing per estate - mana paling efisien?',
            'ROI analysis untuk masing-masing estate dan improvement opportunities',
            'Forecasting budget untuk 3 bulan ke depan dengan trend analysis',
            'Identifikasi cost saving opportunities tanpa menurunkan quality'
        ],
        contextPrompt: 'You are analyzing budget vs actual performance and cost efficiency for palm oil plantation. Focus on FFB/CPO/PK budget achievement, variance analysis, cost optimization, and financial performance metrics.',
        quickInsights: [
            'Budget Achievement',
            'Variance Analysis',
            'Cost Efficiency',
            'ROI Optimization',
            'Financial Forecast'
        ],
        bspDomain: 'biaya_efisiensi'
    },
    {
        id: 'sdm_lapangan',
        name: 'SDM Lapangan',
        icon: '👷‍♂️',
        description: 'Manajemen productivity dan efisiensi tenaga kerja',
        welcomeMessage: 'Mode SDM Lapangan aktif. Analisis produktivitas pekerja, attendance, efisiensi harvest team, dan workforce optimization.',
        sampleQueries: [
            'Produktivitas harvest team per estate - mana yang paling efisien?',
            'Attendance rate dan absenteism analysis dalam 30 hari terakhir',
            'Worker productivity trends: ada improvement atau decline?',
            'Training needs assessment berdasarkan performance gaps',
            'Optimal workforce allocation untuk maximize TBS yield',
            'Cost per worker dan productivity ratio per estate'
        ],
        contextPrompt: 'You are analyzing field workforce productivity and efficiency. Focus on harvest team performance, worker attendance, productivity metrics, labor costs, and workforce optimization strategies.',
        quickInsights: [
            'Worker Productivity',
            'Attendance Analysis',
            'Team Efficiency',
            'Training Needs',
            'Workforce ROI'
        ],
        bspDomain: 'sdm_lapangan'
    },
    {
        id: 'irigasi_cuaca',
        name: 'Irigasi & Cuaca',
        icon: '🌧️',
        description: 'Manajemen air dan weather impact analysis',
        welcomeMessage: 'Mode Irigasi & Cuaca aktif. Analisis weather impact terhadap TBS yield, water management, dan irrigation optimization.',
        sampleQueries: [
            'Bagaimana weather patterns 30 hari terakhir mempengaruhi TBS yield?',
            'Water stress index per estate dan correlation dengan production',
            'Efektivitas irrigation system - ada yang perlu maintenance?',
            'Rainfall forecasting dan impact terhadap harvest schedule',
            'Blok mana yang paling vulnerable terhadap weather changes?',
            'Optimal irrigation scheduling berdasarkan weather forecast'
        ],
        contextPrompt: 'You are analyzing irrigation and weather data impact on palm oil production. Focus on weather correlation with TBS yields, water management efficiency, irrigation system performance, and weather-based operational recommendations.',
        quickInsights: [
            'Weather Impact',
            'Water Management',
            'Irrigation Efficiency',
            'Rainfall Forecast',
            'Risk Assessment'
        ],
        bspDomain: 'irigasi_cuaca'
    },
    {
        id: 'peta_lahan',
        name: 'Peta Lahan',
        icon: '🗺️',
        description: 'Geographic analysis dan spatial intelligence',
        welcomeMessage: 'Mode Peta Lahan aktif. Analisis geografis, spatial productivity patterns, dan land optimization strategies.',
        sampleQueries: [
            'Spatial productivity mapping - blok mana paling konsisten high-yield?',
            'Geographic clustering analysis berdasarkan performance metrics',
            'Optimal land use planning berdasarkan soil quality vs yield',
            'Expansion opportunities berdasarkan proximity ke high-performing areas',
            'Risk mapping: flood-prone areas dan mitigation strategies',
            'Transportation optimization untuk reduce processing time'
        ],
        contextPrompt: 'You are analyzing geographic and spatial data for plantation optimization. Focus on spatial productivity patterns, land use optimization, geographic clustering, and location-based strategic recommendations.',
        quickInsights: [
            'Spatial Analysis',
            'Performance Mapping',
            'Land Optimization',
            'Risk Zones',
            'Expansion Plans'
        ],
        bspDomain: 'peta_lahan'
    },
    {
        id: 'laporan',
        name: 'Laporan Executive',
        icon: '📋',
        description: 'Generate strategic reports dan executive insights',
        welcomeMessage: 'Mode Laporan Executive aktif. Generate comprehensive reports, executive summaries, dan strategic analysis untuk management decision-making.',
        sampleQueries: [
            'Executive dashboard - KPI summary untuk board meeting',
            'Monthly production report dengan variance analysis dan action items',
            'Quarterly strategic assessment dan recommendations',
            'Annual performance review dengan benchmarking',
            'Crisis management report untuk operational issues',
            'Investment proposal analysis untuk capacity expansion'
        ],
        contextPrompt: 'You are generating executive-level reports and strategic analysis. Focus on comprehensive insights, strategic recommendations, performance benchmarking, and management decision support with clear action items.',
        quickInsights: [
            'Executive Summary',
            'Strategic Analysis',
            'Performance Report',
            'Action Plan',
            'Board Presentation'
        ],
        bspDomain: 'laporan'
    }
];

export const getDomainContext = (domainId: string): DomainContext | undefined => {
    return domainContexts.find(ctx => ctx.id === domainId);
};

export const getDefaultDomain = (): DomainContext => {
    return domainContexts[0]; // Home
};
