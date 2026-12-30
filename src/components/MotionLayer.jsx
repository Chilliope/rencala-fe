import { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

export default function MotionLayer({ children, className = "" }) {
    const rootRef = useRef(null);

    useEffect(() => {
        const root = rootRef.current;
        if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

        const items = root.querySelectorAll('[data-motion-item]');
        if (!items.length) return undefined;

        const animation = animate(items, {
            opacity: [0, 1],
            y: [16, 0],
            delay: stagger(55),
            duration: 620,
            ease: 'out(3)',
        });

        return () => animation.pause();
    }, []);

    return <div ref={rootRef} className={className}>{children}</div>;
}
