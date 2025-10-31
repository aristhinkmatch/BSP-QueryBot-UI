import React, { useState, useEffect, useRef } from 'react';

interface AnimatedNumberProps {
    value: number;
    decimals?: number;
    className?: string;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, decimals = 1, className }) => {
    const [displayValue, setDisplayValue] = useState(0);
    const prevValueRef = useRef(0);
    const animationFrameRef = useRef<number | null>(null);

    useEffect(() => {
        const startValue = prevValueRef.current;
        const endValue = value;
        prevValueRef.current = value;
        
        const duration = 800;
        let startTime: number | null = null;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            
            // Ease out function
            const easedProgress = 1 - Math.pow(1 - progress, 3);

            const currentValue = startValue + (endValue - startValue) * easedProgress;
            setDisplayValue(currentValue);

            if (progress < 1) {
                animationFrameRef.current = requestAnimationFrame(animate);
            } else {
                 setDisplayValue(endValue); // Ensure it ends on the exact value
            }
        };

        animationFrameRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [value]);

    const hasDecimal = value % 1 !== 0 || decimals > 0;
    const fixedDecimals = hasDecimal ? decimals : 0;
    
    return <span className={className}>{displayValue.toFixed(fixedDecimals)}</span>;
};

export default AnimatedNumber;