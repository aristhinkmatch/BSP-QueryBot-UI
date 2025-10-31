
import React from 'react';
import { 
    HomeIcon, 
    ReportIcon, 
    CogIcon, 
    InsightBotLogoIcon,
    BarChartIcon,
    DatabaseIcon,
    UsersIcon,
    MapIcon,
    ShieldIcon
} from './Icons';

// Fix: Use an interface for props and define NavItem as a React.FC
// for better type inference and to resolve issues with special props like 'key'.
interface NavItemProps {
    icon: React.ReactNode;
    text: string;
    isCollapsed: boolean;
    isActive?: boolean;
    onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, text, isCollapsed, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex items-center rounded-xl transition-all duration-200 relative overflow-hidden w-full ${
            isCollapsed ? 'justify-center px-3 py-2' : 'space-x-3 px-3 py-2'
        } ${
            isActive
                ? 'text-accent-primary bg-dark-surface-elevated'
                : 'text-text-secondary-dark hover:text-text-primary-dark hover:bg-dark-surface-elevated'
        }`}
    >
        <div className={`absolute inset-0 bg-gradient-to-r from-accent-primary/0 via-accent-primary/5 to-accent-primary/0 transition-opacity duration-300 ${
            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}></div>
        <div className={`relative z-10 flex-shrink-0 transition-colors duration-200 ${
            isActive ? 'text-accent-primary' : 'text-text-tertiary-dark group-hover:text-accent-primary'
        }`}>
            {icon}
        </div>
        {!isCollapsed && (
            <span className="relative z-10 font-medium text-xs whitespace-nowrap">
                {text}
            </span>
        )}
        <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-full transition-all duration-200 bg-accent-primary ${
            isActive ? 'h-6' : 'h-0 group-hover:h-6'
        }`}></div>
    </button>
);

interface SidebarProps {
    isCollapsed: boolean;
    activeDomain: string;
    onDomainSelect: (domainId: string) => void;
}

const navItems = [
    { id: 'home', icon: <HomeIcon className="h-5 w-5 flex-shrink-0" />, text: "🏠 Beranda" },
    { id: 'production', icon: <BarChartIcon className="h-5 w-5 flex-shrink-0" />, text: "🌾 Produksi" },
    { id: 'irrigation', icon: <DatabaseIcon className="h-5 w-5 flex-shrink-0" />, text: "💧 Irigasi & Cuaca" },
    { id: 'cost', icon: <ShieldIcon className="h-5 w-5 flex-shrink-0" />, text: "💰 Biaya & Efisiensi" },
    { id: 'hr', icon: <UsersIcon className="h-5 w-5 flex-shrink-0" />, text: "👷 SDM Lapangan" },
    { id: 'map', icon: <MapIcon className="h-5 w-5 flex-shrink-0" />, text: "📍 Peta Lahan" },
    { id: 'reports', icon: <ReportIcon className="h-5 w-5 flex-shrink-0" />, text: "📊 Laporan" }
];


const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, activeDomain, onDomainSelect }) => {
    return (
        <div className={`flex-shrink-0 bg-dark-surface border-r border-border-dark h-screen transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-[260px]'} flex flex-col shadow-xl`}>
            {/* Premium Logo Header */}
            <div className={`h-16 flex items-center border-b border-border-subtle-dark flex-shrink-0 bg-dark-surface-secondary/50 transition-all duration-300 ${
                isCollapsed ? 'justify-center px-3' : 'px-5'
            }`}>
                 <div className={`flex items-center overflow-hidden ${isCollapsed ? 'justify-center' : 'space-x-3'}`}>
                    <div className="relative">
                        <InsightBotLogoIcon className="h-9 w-9 flex-shrink-0" />
                        <div className="absolute -inset-1 bg-accent-primary/20 rounded-lg blur-md -z-10"></div>
                    </div>
                    {!isCollapsed && (
                        <div className="flex flex-col">
                            <span className="font-bold text-base tracking-tight text-text-primary-dark whitespace-nowrap">
                                INSIGHTBOT
                            </span>
                            <span className="text-[10px] text-text-tertiary-dark font-medium tracking-wide uppercase">
                                Enterprise
                            </span>
                        </div>
                    )}
                 </div>
            </div>

            {/* Premium Navigation */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto overflow-x-hidden">
                <div className={`text-xs font-semibold text-text-tertiary-dark uppercase tracking-wider mb-3 px-3 transition-all duration-300 ${isCollapsed ? 'opacity-0' : 'opacity-100'}`}>
                    Navigasi Konteks
                </div>
                {navItems.map((item) => (
                    <NavItem
                        key={item.id}
                        icon={item.icon}
                        text={item.text}
                        isCollapsed={isCollapsed}
                        isActive={activeDomain === item.id}
                        onClick={() => onDomainSelect(item.id)}
                    />
                ))}
            </nav>

            {/* Premium Settings Footer */}
            <div className="p-4 border-t border-border-subtle-dark bg-dark-surface-secondary/30">
                <NavItem
                    icon={<CogIcon className="h-5 w-5 flex-shrink-0" />}
                    text="Pengaturan"
                    isCollapsed={isCollapsed}
                    isActive={false}
                    onClick={() => {}}
                />
            </div>
        </div>
    );
};

export default Sidebar;
