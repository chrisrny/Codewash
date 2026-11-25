export const globalStylesPart2 = `
                5px 5px 15px #3cb371,
                -5px -5px 15px #2e8b57,
                10px -10px 20px rgba(80, 200, 120, 0.6),
                -10px 10px 20px rgba(60, 179, 113, 0.6);
            filter: brightness(1) hue-rotate(0deg);
        }
        25% { 
            box-shadow: 
                0 0 25px #3cb371,
                -5px 10px 15px #50C878,
                10px -5px 15px #2e8b57,
                -10px -10px 20px rgba(60, 179, 113, 0.6),
                10px 10px 20px rgba(80, 200, 120, 0.6);
            filter: brightness(1.1) hue-rotate(5deg);
        }
        50% { 
            box-shadow: 
                0 0 30px #2e8b57,
                -10px -5px 15px #3cb371,
                5px 10px 15px #50C878,
                10px 10px 20px rgba(46, 139, 87, 0.6),
                -10px -10px 20px rgba(80, 200, 120, 0.6);
            filter: brightness(1.2) hue-rotate(-5deg);
        }
        75% { 
            box-shadow: 
                0 0 25px #50C878,
                10px -5px 15px #2e8b57,
                -5px 5px 15px #3cb371,
                -10px 10px 20px rgba(80, 200, 120, 0.6),
                10px -10px 20px rgba(46, 139, 87, 0.6);
            filter: brightness(1.1) hue-rotate(5deg);
        }
        100% { 
            box-shadow: 
                0 0 20px #50C878,
                5px 5px 15px #3cb371,
                -5px -5px 15px #2e8b57,
                10px -10px 20px rgba(80, 200, 120, 0.6),
                -10px 10px 20px rgba(60, 179, 113, 0.6);
            filter: brightness(1) hue-rotate(0deg);
        }
    }
    .border-effect-lifestream {
        animation: border-lifestream 3s ease-in-out infinite;
        border-color: #50C878;
    }
    
    /* Chevron Ebb and Flow Animation - Enhanced for curved carousel */
    @keyframes chevron-float {
        0%, 100% { transform: translateX(0) translateY(0); opacity: 0.8; }
        50% { transform: translateX(-4px) translateY(-2px); opacity: 1; }
    }
    @keyframes chevron-float-right {
        0%, 100% { transform: translateX(0) translateY(0); opacity: 0.8; }
        50% { transform: translateX(4px) translateY(-2px); opacity: 1; }
    }
    .animate-chevron-left {
        animation: chevron-float 2s ease-in-out infinite;
    }
    .animate-chevron-right {
        animation: chevron-float-right 2s ease-in-out infinite;
    }
    
    /* Spinning Aura Animation for Battle Mob Display */
    @keyframes spin-aura {
        0% { transform: rotate(0deg) scale(1); }
        100% { transform: rotate(360deg) scale(1); }
    }
    .animate-spin-aura {
        animation: spin-aura 4s linear infinite;
    }
    
    /* Breathing/Pulsing Animation for Organic Auras */
    @keyframes aura-breathe {
        0%, 100% { 
            transform: scale(1);
            opacity: 0.6;
        }
        50% { 
            transform: scale(1.1);
            opacity: 0.8;
        }
    }
    
    /* Frozen Aura Color-Cycling Animation */
    @keyframes aura-frost-cycle {
        0%, 100% {
            box-shadow: 
                0 0 40px rgba(135, 206, 235, 0.9),
                0 0 80px rgba(0, 255, 255, 0.6),
                0 0 120px rgba(173, 216, 230, 0.4),
                inset 0 0 40px rgba(255, 255, 255, 0.3);
        }
        25% {
            box-shadow: 
                0 0 50px rgba(0, 255, 255, 1),
                0 0 90px rgba(176, 224, 230, 0.7),
                0 0 130px rgba(135, 206, 235, 0.5),
                inset 0 0 45px rgba(255, 255, 255, 0.4);
        }
        50% {
            box-shadow: 
                0 0 45px rgba(173, 216, 230, 0.95),
                0 0 85px rgba(255, 255, 255, 0.65),
                0 0 125px rgba(0, 255, 255, 0.45),
                inset 0 0 50px rgba(176, 224, 230, 0.35);
        }
        75% {
            box-shadow: 
                0 0 55px rgba(176, 224, 230, 1),
                0 0 95px rgba(135, 206, 235, 0.75),
                0 0 135px rgba(255, 255, 255, 0.5),
                inset 0 0 40px rgba(0, 255, 255, 0.3);
        }
    }
    
    /* Volatile/Plasma Aura Electric Zapping Animation */
    @keyframes aura-plasma-cycle {
        0%, 100% {
            box-shadow: 
                0 0 30px rgba(0, 255, 255, 0.9),
                0 0 60px rgba(0, 255, 255, 0.7),
                0 0 90px rgba(255, 255, 255, 0.5),
                3px 3px 10px rgba(255, 255, 255, 0.8);
        }
        10%, 30%, 50%, 70%, 90% {
            box-shadow: 
                0 0 50px rgba(255, 255, 0, 1),
                0 0 100px rgba(0, 255, 255, 0.8),
                0 0 150px rgba(255, 255, 255, 0.6),
                5px 5px 15px rgba(255, 255, 255, 1);
        }
        20%, 40%, 60%, 80% {
            box-shadow: 
                0 0 40px rgba(255, 255, 255, 1),
                0 0 80px rgba(255, 255, 0, 0.9),
                0 0 120px rgba(0, 255, 255, 0.7),
                -3px -3px 12px rgba(255, 255, 0, 0.9);
        }
    }
    
    /* Flaming/Lava Aura Fire Animation */
    @keyframes aura-lava-cycle {
        0%, 100% {
            box-shadow: 
                0 0 50px rgba(255, 69, 0, 1),
                0 0 100px rgba(255, 140, 0, 0.8),
                0 0 150px rgba(255, 215, 0, 0.6);
        }
        20% {
            box-shadow: 
                0 0 60px rgba(255, 140, 0, 1),
                0 0 110px rgba(255, 0, 0, 0.85),
                0 0 160px rgba(255, 69, 0, 0.65);
        }
        40% {
            box-shadow: 
                0 0 55px rgba(255, 215, 0, 1),
                0 0 105px rgba(255, 140, 0, 0.9),
                0 0 155px rgba(255, 69, 0, 0.7);
        }
        60% {
            box-shadow: 
                0 0 65px rgba(255, 0, 0, 1),
                0 0 115px rgba(255, 69, 0, 0.9),
                0 0 165px rgba(255, 215, 0, 0.7);
        }
        80% {
            box-shadow: 
                0 0 58px rgba(255, 140, 0, 1),
                0 0 108px rgba(255, 215, 0, 0.85),
                0 0 158px rgba(255, 0, 0, 0.65);
        }
    }
    
    /* Overgrown/Nature Aura Green Animation */
    @keyframes aura-nature-cycle {
        0%, 100% {
            box-shadow: 
                0 0 45px rgba(80, 200, 120, 0.9),
                0 0 85px rgba(60, 179, 113, 0.7),
                0 0 125px rgba(144, 238, 144, 0.5),
                inset 0 0 35px rgba(144, 238, 144, 0.3);
        }
        25% {
            box-shadow: 
                0 0 50px rgba(60, 179, 113, 1),
                0 0 90px rgba(46, 139, 87, 0.75),
                0 0 130px rgba(80, 200, 120, 0.55),
                inset 0 0 40px rgba(60, 179, 113, 0.35);
        }
        50% {
            box-shadow: 
                0 0 55px rgba(144, 238, 144, 1),
                0 0 95px rgba(80, 200, 120, 0.8),
                0 0 135px rgba(60, 179, 113, 0.6),
                inset 0 0 45px rgba(80, 200, 120, 0.4);
        }
        75% {
            box-shadow: 
                0 0 48px rgba(46, 139, 87, 0.95),
                0 0 88px rgba(34, 139, 34, 0.7),
                0 0 128px rgba(144, 238, 144, 0.52),
                inset 0 0 38px rgba(46, 139, 87, 0.32);
        }
    }
    
    /* Shifting/Gradient Aura Rainbow-like Shifting */
    @keyframes aura-gradient-cycle {
        0%, 100% {
            box-shadow: 
                0 0 45px rgba(255, 107, 107, 0.8),
                0 0 85px rgba(78, 205, 196, 0.6),
                0 0 125px rgba(69, 183, 209, 0.4);
        }
        16% {
            box-shadow: 
                0 0 50px rgba(78, 205, 196, 0.85),
                0 0 90px rgba(69, 183, 209, 0.65),
                0 0 130px rgba(150, 206, 180, 0.45);
        }
        33% {
            box-shadow: 
                0 0 48px rgba(69, 183, 209, 0.9),
                0 0 88px rgba(150, 206, 180, 0.7),
                0 0 128px rgba(255, 107, 107, 0.5);
        }
        50% {
            box-shadow: 
                0 0 52px rgba(150, 206, 180, 0.85),
                0 0 92px rgba(255, 107, 107, 0.65),
                0 0 132px rgba(78, 205, 196, 0.45);
        }
        66% {
            box-shadow: 
                0 0 47px rgba(255, 107, 107, 0.8),
                0 0 87px rgba(150, 206, 180, 0.6),
                0 0 127px rgba(69, 183, 209, 0.4);
        }
        83% {
            box-shadow: 
                0 0 49px rgba(69, 183, 209, 0.88),
                0 0 89px rgba(255, 107, 107, 0.68),
                0 0 129px rgba(78, 205, 196, 0.48);
        }
    }
    
    /* Pulsing for Spiky Auras (no scale, just opacity) */
    @keyframes aura-pulse-spiky {
        0%, 100% { 
            opacity: 0.7;
        }
        50% { 
            opacity: 0.9;
        }
    }
    
    /* Base Aura Styles - Organic Shapes */
    .aura-rainbow,
    .aura-shadow,
    .aura-lava,
    .aura-gradient,
    .aura-sparkle,
    .aura-nature {
        position: relative;
        border-radius: 47% 53% 45% 55% / 52% 48% 52% 48%; /* Organic shape */
        filter: blur(3px);
    }
    
    /* Spiky Auras - Frost and Plasma */
    .aura-frost,
    .aura-plasma {
        position: relative;
        clip-path: polygon(
            50% 0%, 55% 10%, 65% 5%, 70% 15%, 80% 10%, 85% 20%, 95% 15%, 100% 25%,
            95% 35%, 100% 45%, 95% 55%, 100% 65%, 95% 75%, 100% 85%, 90% 90%, 85% 100%,
            75% 95%, 70% 100%, 60% 95%, 50% 100%, 40% 95%, 30% 100%, 25% 95%, 15% 100%,
            10% 90%, 0% 85%, 5% 75%, 0% 65%, 5% 55%, 0% 45%, 5% 35%, 0% 25%,
            5% 15%, 15% 10%, 20% 20%, 30% 5%, 35% 15%, 45% 10%
        ); /* Jagged, spiky shape */
        filter: blur(2px);
    }
    
    /* Organic aura layers with pseudo-elements */
    .aura-rainbow::before,
    .aura-shadow::before,
    .aura-lava::before,
    .aura-gradient::before,
    .aura-sparkle::before,
    .aura-nature::before {
        content: '';
        position: absolute;
        top: -15%;
        left: -15%;
        width: 130%;
        height: 130%;
        border-radius: 45% 55% 52% 48% / 48% 52% 48% 52%; /* Different organic shape */
        animation: aura-breathe 3s ease-in-out infinite;
        filter: blur(8px);
    }
    
    .aura-rainbow::after,
    .aura-shadow::after,
    .aura-lava::after,
    .aura-gradient::after,
    .aura-sparkle::after,
    .aura-nature::after {
        content: '';
        position: absolute;
        top: -8%;
        left: -8%;
        width: 116%;
        height: 116%;
        border-radius: 52% 48% 47% 53% / 55% 45% 55% 45%; /* Another organic shape */
        animation: aura-breathe 2.5s ease-in-out infinite 0.5s;
        filter: blur(5px);
    }
    
    /* Spiky aura layers - different clip-paths for variation */
    .aura-frost::before,
    .aura-plasma::before {
        content: '';
`;
