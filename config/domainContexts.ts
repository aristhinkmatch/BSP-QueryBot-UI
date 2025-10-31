// Domain-specific context configurations for InsightBot

export interface DomainContext {
    id: string;
    name: string;
    icon: string;
    description: string;
    welcomeMessage: string;
    sampleQueries: string[];
    contextPrompt: string; // System prompt for AI
    quickInsights: string[];
}

export const domainContexts: DomainContext[] = [
    {
        id: 'home',
        name: 'Beranda',
        icon: '🏠',
        description: 'Dashboard overview dan insights umum',
        welcomeMessage: 'Selamat datang di InsightBot! Tanyakan apa saja tentang data bisnis Anda.',
        sampleQueries: [
            'Tampilkan overview performa bulan ini',
            'Apa insight utama dari data terkini?',
            'Bandingkan performa dengan bulan lalu',
            'Highlight pencapaian terbaik minggu ini'
        ],
        contextPrompt: 'You are InsightBot, a business intelligence assistant. Provide comprehensive insights about overall business performance.',
        quickInsights: [
            'Performa Overall',
            'Tren Terkini',
            'Anomali Terdeteksi',
            'Rekomendasi Aksi'
        ]
    },
    {
        id: 'production',
        name: 'Produksi',
        icon: '🌾',
        description: 'Analisis hasil TBS dan produktivitas',
        welcomeMessage: 'Mode Produksi aktif. Tanyakan tentang hasil panen, produktivitas, dan analisis yield.',
        sampleQueries: [
            'Berapa hasil TBS bulan ini vs anggaran?',
            'Tampilkan produktivitas per blok',
            'Analisis tren panen 6 bulan terakhir',
            'Blok mana yang underperform?',
            'Prediksi hasil panen bulan depan'
        ],
        contextPrompt: 'You are analyzing production data for a palm oil plantation. Focus on TBS yield, productivity metrics, harvest trends, and block-level performance.',
        quickInsights: [
            'Hasil TBS Terkini',
            'Top Performing Blocks',
            'Yield vs Target',
            'Tren Produktivitas'
        ]
    },
    {
        id: 'irrigation',
        name: 'Irigasi & Cuaca',
        icon: '💧',
        description: 'Manajemen air dan analisis cuaca',
        welcomeMessage: 'Mode Irigasi & Cuaca aktif. Analisis data curah hujan, irigasi, dan dampaknya.',
        sampleQueries: [
            'Bagaimana curah hujan mempengaruhi yield?',
            'Tampilkan pola irigasi optimal',
            'Prediksi cuaca minggu depan',
            'Blok mana yang butuh irigasi tambahan?',
            'Analisis water stress index'
        ],
        contextPrompt: 'You are analyzing irrigation and weather data. Focus on rainfall patterns, irrigation efficiency, water management, and weather impact on crops.',
        quickInsights: [
            'Status Curah Hujan',
            'Efisiensi Irigasi',
            'Prediksi Cuaca',
            'Rekomendasi Water Mgmt'
        ]
    },
    {
        id: 'cost',
        name: 'Biaya & Efisiensi',
        icon: '💰',
        description: 'Analisis biaya operasional dan efisiensi',
        welcomeMessage: 'Mode Biaya & Efisiensi aktif. Analisis pengeluaran, ROI, dan optimasi biaya.',
        sampleQueries: [
            'Breakdown biaya operasional bulan ini',
            'ROI per blok bagaimana?',
            'Identifikasi area pemborosan biaya',
            'Bandingkan cost efficiency vs kompetitor',
            'Rekomendasi optimasi budget'
        ],
        contextPrompt: 'You are analyzing cost and efficiency data. Focus on operational costs, ROI, budget optimization, cost per unit, and efficiency metrics.',
        quickInsights: [
            'Total Biaya Operasional',
            'ROI per Area',
            'Efisiensi vs Target',
            'Peluang Penghematan'
        ]
    },
    {
        id: 'hr',
        name: 'SDM Lapangan',
        icon: '👷',
        description: 'Manajemen tenaga kerja dan produktivitas',
        welcomeMessage: 'Mode SDM Lapangan aktif. Analisis produktivitas pekerja, kehadiran, dan manajemen tim.',
        sampleQueries: [
            'Produktivitas tim panen minggu ini',
            'Analisis absensi dan kehadiran',
            'Tim mana yang paling efisien?',
            'Kebutuhan tenaga kerja tambahan',
            'Training needs analysis'
        ],
        contextPrompt: 'You are analyzing human resources data for field workers. Focus on worker productivity, attendance, team efficiency, labor costs, and workforce optimization.',
        quickInsights: [
            'Produktivitas Pekerja',
            'Tingkat Kehadiran',
            'Efisiensi Tim',
            'Kebutuhan Training'
        ]
    },
    {
        id: 'map',
        name: 'Peta Lahan',
        icon: '📍',
        description: 'Visualisasi geografis dan analisis spasial',
        welcomeMessage: 'Mode Peta Lahan aktif. Analisis data geografis, layout blok, dan distribusi spasial.',
        sampleQueries: [
            'Tampilkan peta produktivitas per blok',
            'Visualisasi distribusi umur pohon',
            'Blok mana yang berdekatan dengan area bermasalah?',
            'Analisis topografi vs yield',
            'Rekomendasi ekspansi area'
        ],
        contextPrompt: 'You are analyzing geographic and spatial data. Focus on land mapping, block layouts, spatial distributions, topography, and location-based insights.',
        quickInsights: [
            'Overview Peta Blok',
            'Hotspot Produktivitas',
            'Area Bermasalah',
            'Analisis Spasial'
        ]
    },
    {
        id: 'reports',
        name: 'Laporan',
        icon: '📊',
        description: 'Generate dan ekspor laporan komprehensif',
        welcomeMessage: 'Mode Laporan aktif. Generate laporan custom, ekspor data, dan create dashboards.',
        sampleQueries: [
            'Buat laporan bulanan lengkap',
            'Generate executive summary Q1',
            'Ekspor data produksi ke Excel',
            'Buat dashboard real-time',
            'Laporan perbandingan YoY'
        ],
        contextPrompt: 'You are helping generate comprehensive reports. Focus on data compilation, report formatting, insights summary, and export recommendations.',
        quickInsights: [
            'Template Laporan',
            'Quick Export',
            'Scheduled Reports',
            'Custom Dashboard'
        ]
    }
];

export const getDomainContext = (domainId: string): DomainContext | undefined => {
    return domainContexts.find(ctx => ctx.id === domainId);
};

export const getDefaultDomain = (): DomainContext => {
    return domainContexts[0]; // Home
};
