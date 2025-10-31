import React from 'react';
import { SunIcon, MoonIcon, HamburgerMenuIcon } from './Icons';
import { DomainContext } from '../config/domainContexts';

// Clock/History Icon
const ClockIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

interface HeaderProps {
    onToggleTheme: () => void;
    currentTheme: string;
    onToggleSidebar: () => void;
    activeDomain: DomainContext;
    onToggleHistory: () => void;
    showHistory: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleTheme, currentTheme, onToggleSidebar, activeDomain, onToggleHistory, showHistory }) => {
    return (
        <header className="flex-shrink-0 bg-dark-surface/95 backdrop-blur-lg h-16 flex items-center justify-between px-6 border-b border-border-dark shadow-sm">
            {/* Left Section: Hamburger + History + Domain Context */}
            <div className="flex items-center space-x-4">
                <button
                    onClick={onToggleSidebar}
                    className="p-2.5 rounded-xl text-text-secondary-dark hover:text-text-primary-dark hover:bg-dark-surface-elevated transition-all duration-200 group"
                    aria-label="Toggle sidebar"
                >
                    <HamburgerMenuIcon className="h-5 w-5 group-hover:scale-105 transition-transform"/>
                </button>

                {/* History Toggle Button */}
                <button
                    onClick={onToggleHistory}
                    className={`p-2.5 rounded-xl transition-all duration-200 group ${
                        showHistory
                            ? 'bg-accent-primary/10 text-accent-primary'
                            : 'text-text-secondary-dark hover:text-text-primary-dark hover:bg-dark-surface-elevated'
                    }`}
                    aria-label="Toggle conversation history"
                    title="Riwayat Percakapan"
                >
                    <ClockIcon className="h-5 w-5 group-hover:scale-105 transition-transform"/>
                </button>

                {/* Domain Context Display */}
                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-dark-surface-elevated/50 border border-border-subtle-dark">
                    <span className="text-xl">{activeDomain.icon}</span>
                    <div className="hidden sm:block">
                        <h2 className="text-sm font-semibold text-text-primary-dark">{activeDomain.name}</h2>
                        <p className="text-[10px] text-text-tertiary-dark">{activeDomain.description}</p>
                    </div>
                </div>
            </div>

            {/* Right Section: Actions */}
            <div className="flex items-center gap-3">
                {/* User Profile */}
                <div className="relative flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-dark-surface-elevated transition-all duration-200 cursor-pointer group">
                    <div className="flex flex-col items-end hidden sm:flex">
                        <span className="text-sm font-semibold text-text-primary-dark group-hover:text-accent-primary transition-colors">Admin</span>
                        <span className="text-xs text-text-tertiary-dark">Administrator</span>
                    </div>
                    <div className="relative">
                        <img
                            className="h-9 w-9 rounded-full ring-2 ring-accent-primary/30 ring-offset-2 ring-offset-dark-surface group-hover:ring-accent-primary/60 transition-all"
                            src="https://i.pravatar.cc/100?u=admin"
                            alt="User avatar"
                        />
                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-success rounded-full border-2 border-dark-surface"></div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-8 w-px bg-border-dark"></div>

                {/* Theme Toggle */}
                <button
                    onClick={onToggleTheme}
                    className="p-2.5 rounded-xl text-text-secondary-dark hover:text-text-primary-dark hover:bg-dark-surface-elevated transition-all duration-200 group relative overflow-hidden"
                    aria-label="Toggle theme"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-accent-primary/0 via-accent-primary/10 to-accent-primary/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    {currentTheme === 'dark' ? (
                        <SunIcon className="h-5 w-5 relative z-10 group-hover:rotate-45 transition-transform duration-300" />
                    ) : (
                        <MoonIcon className="h-5 w-5 relative z-10 group-hover:-rotate-12 transition-transform duration-300" />
                    )}
                </button>
            </div>
        </header>
    );
};

export default Header;