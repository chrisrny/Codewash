export const globalStylesPart4 = `
        box-shadow: 
            0 0 40px rgba(75, 0, 130, 0.9),
            0 0 80px rgba(47, 24, 71, 0.7),
            inset 0 0 30px rgba(0, 0, 0, 0.8);
    }
    
    .mob-with-aura-container[data-aura="lava"]::before {
        background: radial-gradient(ellipse at center,
            rgba(255, 69, 0, 0.6) 0%,
            rgba(255, 140, 0, 0.5) 40%,
            rgba(255, 215, 0, 0.4) 70%,
            transparent 100%
        );
        border-radius: 47% 53% 45% 55% / 52% 48% 52% 48%;
        filter: blur(3px);
        animation: spin-aura 4s linear infinite, aura-lava-cycle 2s ease-in-out infinite;
    }
    
    .mob-with-aura-container[data-aura="gradient"]::before {
        background: radial-gradient(ellipse at center,
            rgba(255, 107, 107, 0.5) 0%,
            rgba(78, 205, 196, 0.4) 33%,
            rgba(69, 183, 209, 0.4) 66%,
            transparent 100%
        );
        border-radius: 47% 53% 45% 55% / 52% 48% 52% 48%;
        filter: blur(3px);
        animation: spin-aura 4s linear infinite, aura-gradient-cycle 4s ease-in-out infinite;
    }
    
    .mob-with-aura-container[data-aura="sparkle"]::before {
        background: radial-gradient(ellipse at center,
            rgba(255, 215, 0, 0.5) 0%,
            rgba(255, 223, 128, 0.3) 50%,
            transparent 100%
        );
        border-radius: 47% 53% 45% 55% / 52% 48% 52% 48%;
        filter: blur(3px);
        box-shadow: 
            0 0 30px rgba(255, 215, 0, 0.9),
            0 0 60px rgba(255, 215, 0, 0.6),
            5px 5px 15px rgba(255, 255, 255, 0.8),
            -5px -5px 15px rgba(255, 255, 255, 0.8),
            10px -10px 15px rgba(255, 215, 0, 0.6),
            -10px 10px 15px rgba(255, 215, 0, 0.6);
    }
    
    .mob-with-aura-container[data-aura="plasma"]::before {
        background: radial-gradient(ellipse at center,
            rgba(0, 255, 255, 0.6) 0%,
            rgba(255, 255, 0, 0.5) 50%,
            transparent 100%
        );
        clip-path: polygon(
            50% 0%, 55% 10%, 65% 5%, 70% 15%, 80% 10%, 85% 20%, 95% 15%, 100% 25%,
            95% 35%, 100% 45%, 95% 55%, 100% 65%, 95% 75%, 100% 85%, 90% 90%, 85% 100%,
            75% 95%, 70% 100%, 60% 95%, 50% 100%, 40% 95%, 30% 100%, 25% 95%, 15% 100%,
            10% 90%, 0% 85%, 5% 75%, 0% 65%, 5% 55%, 0% 45%, 5% 35%, 0% 25%,
            5% 15%, 15% 10%, 20% 20%, 30% 5%, 35% 15%, 45% 10%
        );
        filter: blur(2px);
        animation: spin-aura 4s linear infinite, aura-plasma-cycle 1.5s ease-in-out infinite;
    }
    
    .mob-with-aura-container[data-aura="nature"]::before {
        background: radial-gradient(ellipse at center,
            rgba(80, 200, 120, 0.6) 0%,
            rgba(60, 179, 113, 0.5) 50%,
            rgba(34, 139, 34, 0.4) 80%,
            transparent 100%
        );
        border-radius: 47% 53% 45% 55% / 52% 48% 52% 48%;
        filter: blur(3px);
        animation: spin-aura 4s linear infinite, aura-nature-cycle 3.5s ease-in-out infinite;
    }
    
    /* Mob image styling within the container */
    .mob-with-aura-container .mob-image {
        position: relative;
        z-index: 1;
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
    }
    
    /* New Achievement-Unlocked Border Effects */
    
    /* Live Wire - Electric sparks shooting out */
    @keyframes border-livewire {
        0%, 100% { 
            box-shadow: 
                0 0 15px #ffff00,
                3px 3px 8px rgba(255, 255, 0, 0.9),
                -3px -3px 8px rgba(255, 255, 0, 0.9),
                8px -8px 4px rgba(255, 255, 255, 0.8),
                -8px 8px 4px rgba(255, 255, 255, 0.8);
            filter: brightness(1.2);
        }
        10% {
            box-shadow: 
                0 0 25px #ffff00,
                -5px 5px 12px rgba(255, 255, 0, 0.9),
                5px -5px 12px rgba(255, 255, 0, 0.9),
                12px 12px 6px rgba(255, 255, 255, 0.9),
                -12px -12px 6px rgba(255, 255, 255, 0.9);
            filter: brightness(1.5);
        }
        20% {
            box-shadow: 
                0 0 15px #ffff00,
                5px -5px 8px rgba(255, 255, 0, 0.9),
                -5px 5px 8px rgba(255, 255, 0, 0.9),
                -8px 8px 4px rgba(255, 255, 255, 0.8),
                8px -8px 4px rgba(255, 255, 255, 0.8);
            filter: brightness(1.2);
        }
        35%, 65% {
            box-shadow: 
                0 0 20px #ffff00,
                0 10px 10px rgba(255, 255, 0, 0.9),
                0 -10px 10px rgba(255, 255, 0, 0.9);
            filter: brightness(1.3);
        }
    }
    .border-effect-livewire {
        animation: border-livewire 1.2s linear infinite;
        border-color: #ffff00;
    }
    
    /* Void/Cosmic - Stars and galaxies */
    @keyframes border-void {
        0%, 100% { 
            box-shadow: 
                0 0 20px #4b0082,
                0 0 40px #8b00ff,
                inset 0 0 15px rgba(138, 43, 226, 0.4),
                5px 5px 3px rgba(255, 255, 255, 0.8),
                -8px -8px 3px rgba(255, 255, 255, 0.6),
                10px -10px 3px rgba(255, 255, 255, 0.4);
            filter: brightness(1);
        }
        33% { 
            box-shadow: 
                0 0 25px #8b00ff,
                0 0 45px #4b0082,
                inset 0 0 20px rgba(75, 0, 130, 0.5),
                -5px 8px 3px rgba(255, 255, 255, 0.8),
                10px -5px 3px rgba(255, 255, 255, 0.6),
                -10px -10px 3px rgba(255, 255, 255, 0.4);
            filter: brightness(1.1);
        }
        66% { 
            box-shadow: 
                0 0 30px #4b0082,
                0 0 50px #8b00ff,
                inset 0 0 18px rgba(138, 43, 226, 0.45),
                8px -8px 3px rgba(255, 255, 255, 0.8),
                -5px 5px 3px rgba(255, 255, 255, 0.6),
                10px 10px 3px rgba(255, 255, 255, 0.4);
            filter: brightness(1.15);
        }
    }
    .border-effect-void {
        animation: border-void 4s ease-in-out infinite;
        border-color: #8b00ff;
    }
    
    /* Toxic/Acid - Dripping corrosive effect */
    @keyframes border-toxic {
        0%, 100% { 
            box-shadow: 
                0 0 20px #39ff14,
                0 5px 25px #7fff00,
                0 -2px 15px #32cd32,
                inset 0 3px 10px rgba(57, 255, 20, 0.3);
            filter: brightness(1) saturate(1.2);
        }
        25% { 
            box-shadow: 
                0 0 25px #7fff00,
                0 8px 30px #39ff14,
                0 0 15px #32cd32,
                inset 0 5px 15px rgba(127, 255, 0, 0.4);
            filter: brightness(1.1) saturate(1.3);
        }
        50% { 
            box-shadow: 
                0 0 30px #32cd32,
                0 10px 35px #7fff00,
                0 2px 20px #39ff14,
                inset 0 8px 20px rgba(50, 205, 50, 0.5);
            filter: brightness(1.2) saturate(1.4);
        }
        75% { 
            box-shadow: 
                0 0 25px #39ff14,
                0 6px 28px #32cd32,
                0 -2px 18px #7fff00,
                inset 0 4px 12px rgba(57, 255, 20, 0.35);
            filter: brightness(1.05) saturate(1.25);
        }
    }
    .border-effect-toxic {
        animation: border-toxic 2.5s ease-in-out infinite;
        border-color: #39ff14;
    }
    
    /* Holographic/Glitch - Digital cyberpunk feel */
    @keyframes border-holo {
        0%, 100% { 
            box-shadow: 
                0 0 20px #00ffff,
                2px 0 15px #ff00ff,
                -2px 0 15px #ffff00;
            filter: brightness(1);
            transform: translateX(0);
        }
        10% {
            box-shadow: 
                0 0 25px #ff00ff,
                3px 0 20px #00ffff,
                -3px 0 20px #ffff00;
            filter: brightness(1.3);
            transform: translateX(2px);
        }
        20% {
            box-shadow: 
                0 0 20px #ffff00,
                -2px 0 15px #ff00ff,
                2px 0 15px #00ffff;
            filter: brightness(1);
            transform: translateX(-2px);
        }
        30% {
            box-shadow: 
                0 0 22px #00ffff,
                1px 0 18px #ff00ff,
                -1px 0 18px #ffff00;
            filter: brightness(1.1);
            transform: translateX(0);
        }
        35%, 95% {
            box-shadow: 
                0 0 20px #00ffff,
                2px 0 15px #ff00ff,
                -2px 0 15px #ffff00;
            filter: brightness(1);
            transform: translateX(0);
        }
        96% {
            box-shadow: 
                0 0 30px #ff00ff,
                4px 0 25px #ffff00,
                -4px 0 25px #00ffff;
            filter: brightness(1.5);
            transform: translateX(3px);
        }
        98% {
            box-shadow: 
                0 0 20px #00ffff,
                -2px 0 15px #ff00ff,
                2px 0 15px #ffff00;
            filter: brightness(1);
            transform: translateX(-1px);
        }
    }
    .border-effect-holo {
        animation: border-holo 3s linear infinite;
        border-color: #00ffff;
    }
    
    /* Crystalline - Prismatic crystal formations */
    @keyframes border-crystal {
        0%, 100% { 
            box-shadow: 
                0 0 20px #b9f2ff,
                5px 5px 15px rgba(138, 43, 226, 0.6),
                -5px -5px 15px rgba(255, 105, 180, 0.6),
                10px -10px 10px rgba(0, 255, 255, 0.5),
                -10px 10px 10px rgba(255, 215, 0, 0.5);
            filter: brightness(1) hue-rotate(0deg);
        }
        20% { 
            box-shadow: 
                0 0 25px #b9f2ff,
                -5px 8px 15px rgba(255, 105, 180, 0.6),
                8px -5px 15px rgba(138, 43, 226, 0.6),
                -10px -10px 10px rgba(255, 215, 0, 0.5),
                10px 10px 10px rgba(0, 255, 255, 0.5);
            filter: brightness(1.1) hue-rotate(15deg);
        }
        40% { 
            box-shadow: 
                0 0 30px #b9f2ff,
                8px -8px 15px rgba(0, 255, 255, 0.6),
                -8px 8px 15px rgba(255, 215, 0, 0.6),
                5px 10px 10px rgba(138, 43, 226, 0.5),
                -5px -10px 10px rgba(255, 105, 180, 0.5);
            filter: brightness(1.2) hue-rotate(30deg);
        }
        60% { 
            box-shadow: 
                0 0 25px #b9f2ff,
                -8px -5px 15px rgba(255, 215, 0, 0.6),
                5px 8px 15px rgba(0, 255, 255, 0.6),
                -10px 5px 10px rgba(255, 105, 180, 0.5),
                10px -5px 10px rgba(138, 43, 226, 0.5);
            filter: brightness(1.1) hue-rotate(45deg);
        }
        80% { 
            box-shadow: 
                0 0 22px #b9f2ff,
                5px -8px 15px rgba(255, 105, 180, 0.6),
                -5px 5px 15px rgba(138, 43, 226, 0.6),
                8px 8px 10px rgba(255, 215, 0, 0.5),
                -8px -8px 10px rgba(0, 255, 255, 0.5);
            filter: brightness(1.05) hue-rotate(20deg);
        }
    }
    .border-effect-crystal {
        animation: border-crystal 5s ease-in-out infinite;
        border-color: #b9f2ff;
    }
`;
