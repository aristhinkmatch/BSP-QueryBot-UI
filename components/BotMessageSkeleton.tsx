import React from 'react';

const BotMessageSkeleton: React.FC = () => {
    return (
        <div className="flex justify-start animate-pulse">
            <div className="max-w-3xl w-full mr-10">
                <div className="bg-dark-surface p-4 rounded-lg shadow-md border border-border-dark">
                    <div className="h-4 bg-dark-surface-secondary rounded w-full mb-4"></div>
                    <div className="h-4 bg-dark-surface-secondary rounded w-2/3 mb-6"></div>
                    
                    <div className="flex flex-wrap gap-2 pt-2">
                        <div className="h-10 bg-dark-surface-secondary rounded-lg w-32"></div>
                        <div className="h-10 bg-dark-surface-secondary rounded-lg w-40"></div>
                        <div className="h-10 bg-dark-surface-secondary rounded-lg w-28"></div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-border-dark">
                        <div className="h-3 bg-dark-surface-secondary rounded w-1/2"></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BotMessageSkeleton;