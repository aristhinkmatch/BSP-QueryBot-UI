
import React from 'react';
import { BotIcon, DatabaseIcon, PlusIcon, UsersIcon } from './Icons';

interface EmptyStateProps {
    onPromptClick: (prompt: string) => void;
}

const ActionCard = ({ icon, title, description, onClick }: { icon: React.ReactNode, title: string, description: string, onClick: () => void }) => (
    <button
        onClick={onClick}
        className="group relative bg-gradient-to-br from-dark-surface-elevated to-dark-surface p-6 rounded-2xl shadow-md border border-border-dark text-left hover:border-accent-primary hover:shadow-xl transition-all duration-300 w-full flex items-start space-x-4 overflow-hidden hover:scale-[1.02]"
    >
        {/* Premium Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

        <div className="relative z-10 flex-shrink-0 w-12 h-12 rounded-xl bg-accent-primary/10 group-hover:bg-accent-primary flex items-center justify-center text-accent-primary group-hover:text-white transition-all duration-300 group-hover:scale-110 shadow-sm">
            {icon}
        </div>
        <div className="relative z-10 flex-1">
            <h3 className="font-semibold text-text-primary-dark mb-1.5 group-hover:text-accent-primary transition-colors">{title}</h3>
            <p className="text-sm text-text-secondary-dark leading-relaxed">{description}</p>
        </div>

        {/* Hover Arrow */}
        <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transform translate-x-2 group-hover:translate-x-0 transition-all duration-300 text-accent-primary">
            →
        </div>
    </button>
);

const EmptyState: React.FC<EmptyStateProps> = ({ onPromptClick }) => {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-fade-in">
            {/* Premium Hero Section */}
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-accent-primary to-accent-secondary opacity-20 blur-3xl"></div>
                <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-accent-primary/20 to-accent-secondary/20 flex items-center justify-center shadow-2xl">
                    <BotIcon className="h-14 w-14 text-accent-primary" />
                </div>
            </div>

            {/* Premium Typography */}
            <div className="max-w-2xl mb-12">
                <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-text-primary-dark to-text-secondary-dark bg-clip-text text-transparent">
                    Selamat Datang di InsightBot
                </h1>
                <p className="text-lg text-text-secondary-dark leading-relaxed mb-2">
                    Platform Intelligence Terpadu untuk Keputusan Bisnis
                </p>
                <p className="text-text-tertiary-dark">
                    Akses insights mendalam dari data Anda hanya dengan bertanya dalam bahasa natural
                </p>
            </div>

            {/* Premium Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-8">
                <ActionCard
                    icon={<DatabaseIcon className="h-6 w-6" />}
                    title="Hubungkan Database"
                    description="Integrasikan sumber data Anda dengan panduan setup 3 langkah yang mudah."
                    onClick={() => console.log('Connect DB clicked')}
                />
                <ActionCard
                    icon={<UsersIcon className="h-6 w-6" />}
                    title="Kolaborasi Tim"
                    description="Undang anggota tim dan bagikan insights secara real-time."
                    onClick={() => console.log('Invite clicked')}
                />
                <ActionCard
                    icon={<PlusIcon className="h-6 w-6" />}
                    title="Mulai Eksplorasi"
                    description="Coba pertanyaan yang dikurasi untuk memahami kemampuan InsightBot."
                    onClick={() => onPromptClick("berapa hasil TBS bulan lalu vs anggaran?")}
                />
            </div>

            {/* Premium CTA Section */}
            <div className="flex flex-col sm:flex-row gap-4 items-center">
                <button
                    onClick={() => onPromptClick("Tampilkan dashboard overview perusahaan")}
                    className="group px-8 py-4 rounded-xl bg-gradient-to-r from-accent-primary to-accent-primary-hover text-white font-semibold shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 relative overflow-hidden"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        Mulai Sekarang
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </span>
                    <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </button>
                <button
                    className="px-8 py-4 rounded-xl bg-dark-surface-elevated hover:bg-dark-surface-secondary text-text-primary-dark font-semibold border border-border-dark hover:border-accent-primary transition-all duration-300 hover:scale-105"
                >
                    Pelajari Lebih Lanjut
                </button>
            </div>
        </div>
    );
};

export default EmptyState;
