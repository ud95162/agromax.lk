import { useState, useRef, useEffect, useCallback } from 'react';
import { FaWhatsapp } from 'react-icons/fa';

export default function WhatsAppButton() {
    const buttonRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [isInitialized, setIsInitialized] = useState(false);
    const dragOffsetRef = useRef({ x: 0, y: 0 });

    // Initialize position when component mounts
    useEffect(() => {
        const initializePosition = () => {
            const windowHeight = window.innerHeight;
            const windowWidth = window.innerWidth;
            const buttonSize = 56;
            const margin = 20;

            const initialY = Math.max(margin, (windowHeight - buttonSize) / 2);
            const initialX = windowWidth - buttonSize - margin;

            const newPosition = { x: initialX, y: initialY };
            setPosition(newPosition);
            setDragStart(newPosition);
            setIsInitialized(true);
        };

        // Small delay to ensure window dimensions are available
        const timer = setTimeout(initializePosition, 100);

        window.addEventListener('resize', initializePosition);
        return () => {
            clearTimeout(timer);
            window.removeEventListener('resize', initializePosition);
        };
    }, []);

    const handleStart = useCallback((clientX, clientY) => {
        const rect = buttonRef.current?.getBoundingClientRect();
        if (!rect) return;

        // Calculate offset from cursor to button center
        dragOffsetRef.current = {
            x: clientX - rect.left - rect.width / 2,
            y: clientY - rect.top - rect.height / 2
        };

        setDragStart({ ...position });
        setIsDragging(true);
    }, [position]);

    const handleMove = useCallback((clientX, clientY) => {
        if (!isDragging) return;

        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const buttonSize = 56;
        const margin = 20;

        // Calculate new position accounting for drag offset
        let newX = clientX - dragOffsetRef.current.x - buttonSize / 2;
        let newY = clientY - dragOffsetRef.current.y - buttonSize / 2;

        // Keep within bounds
        newX = Math.max(margin, Math.min(windowWidth - buttonSize - margin, newX));
        newY = Math.max(margin, Math.min(windowHeight - buttonSize - margin, newY));

        setPosition({ x: newX, y: newY });
    }, [isDragging]);

    const handleEnd = useCallback((clientX, clientY) => {
        if (!isDragging) return;

        const windowWidth = window.innerWidth;
        const windowHeight = window.innerHeight;
        const buttonSize = 56;
        const margin = 20;

        // Snap to nearest side (left or right)
        const centerX = clientX || position.x + buttonSize / 2;
        const snapToLeft = centerX < windowWidth / 2;

        let finalX = snapToLeft ? margin : windowWidth - buttonSize - margin;
        let finalY = Math.max(margin, Math.min(windowHeight - buttonSize - margin, position.y));

        setPosition({ x: finalX, y: finalY });
        setIsDragging(false);
    }, [isDragging, position]);

    // Mouse events
    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        handleStart(e.clientX, e.clientY);
    }, [handleStart]);

    const handleMouseMove = useCallback((e) => {
        handleMove(e.clientX, e.clientY);
    }, [handleMove]);

    const handleMouseUp = useCallback((e) => {
        handleEnd(e.clientX, e.clientY);
    }, [handleEnd]);

    // Touch events
    const handleTouchStart = useCallback((e) => {
        e.preventDefault();
        const touch = e.touches[0];
        handleStart(touch.clientX, touch.clientY);
    }, [handleStart]);

    const handleTouchMove = useCallback((e) => {
        e.preventDefault();
        const touch = e.touches[0];
        handleMove(touch.clientX, touch.clientY);
    }, [handleMove]);

    const handleTouchEnd = useCallback((e) => {
        e.preventDefault();
        const touch = e.changedTouches[0];
        handleEnd(touch.clientX, touch.clientY);
    }, [handleEnd]);

    // Add/remove global event listeners
    useEffect(() => {
        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove, { passive: false });
            document.addEventListener('mouseup', handleMouseUp);
            document.addEventListener('touchmove', handleTouchMove, { passive: false });
            document.addEventListener('touchend', handleTouchEnd);

            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                document.removeEventListener('touchmove', handleTouchMove);
                document.removeEventListener('touchend', handleTouchEnd);
            };
        }
    }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

    const handleClick = useCallback((e) => {
        // Check if it was actually a drag by comparing positions
        const dragDistance = Math.sqrt(
            Math.pow(position.x - dragStart.x, 2) + Math.pow(position.y - dragStart.y, 2)
        );

        if (dragDistance > 5) {
            // It was a drag, prevent the link from opening
            e.preventDefault();
            e.stopPropagation();
            return false;
        }

        // It was a click - open WhatsApp
        e.preventDefault();
        const phoneNumber = "94771234567"; // Replace with your actual number
        const message = "Hello! I'm interested in your services."; // Optional pre-filled message
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }, [position, dragStart]);

    if (!isInitialized) {
        return null;
    }

    return (
        <div
            ref={buttonRef}
            className={`fixed z-50 w-14 h-14 select-none ${
                isDragging ? 'transition-none scale-110' : 'transition-all duration-300 ease-out hover:scale-105'
            }`}
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
                touchAction: 'none', // Prevent default touch behaviors
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
        >
            <div
                className={`flex items-center justify-center w-full h-full bg-green-500 text-white rounded-full shadow-lg transition-colors duration-200 ${
                    isDragging ? 'cursor-grabbing' : 'cursor-grab hover:bg-green-600'
                }`}
                onClick={handleClick}
                onDragStart={(e) => e.preventDefault()}
                role="button"
                aria-label="Open WhatsApp Chat"
                tabIndex={isDragging ? -1 : 0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        const phoneNumber = "94771234567";
                        const message = "Hello! I'm interested in your services.";
                        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
                        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
                    }
                }}
            >
                <FaWhatsapp size={28} fill="currentColor" />
            </div>
        </div>
    );
}