// Game State
const gameState = {
    cookies: 0,
    cookiesClicked: 0,
    cookiesPerSecond: 0,
    cookiesPerClick: 1,
    buildings: {},
    grandmaMultiplier: 1.0
};

// Building/Upgrade Definitions
const ITEMS = [
    {
        id: 'cursor',
        name: 'Cursor',
        emoji: '🖱️',
        baseCost: 15,
        baseEffect: 0.1,
        description: 'A humble cursor',
        type: 'building'
    },
    {
        id: 'grandma',
        name: 'Grandma',
        emoji: '👵',
        baseCost: 100,
        baseEffect: 1,
        description: 'A nice grandma to bake cookies',
        type: 'building'
    },
    {
        id: 'farm',
        name: 'Farm',
        emoji: '🚜',
        baseCost: 1100,
        baseEffect: 8,
        description: 'Grow butter and sugar',
        type: 'building'
    },
    {
        id: 'bank',
        name: 'Bank',
        emoji: '🏦',
        baseCost: 12000,
        baseEffect: 47,
        description: 'Manage more cookies',
        type: 'building'
    },
    {
        id: 'wizard',
        name: 'Wizard Tower',
        emoji: '🧙',
        baseCost: 130000,
        baseEffect: 260,
        description: 'Brew magical cookies',
        type: 'building'
    },
    {
        id: 'portal',
        name: 'Portal',
        emoji: '🌀',
        baseCost: 1400000,
        baseEffect: 1400,
        description: 'Open portals to the cookie dimension',
        type: 'building'
    },
    {
        id: 'timemachine',
        name: 'Time Machine',
        emoji: '⏰',
        baseCost: 20000000,
        baseEffect: 7800,
        description: 'Bake cookies across time',
        type: 'building'
    },
    {
        id: 'prism',
        name: 'Prism',
        emoji: '🔮',
        baseCost: 330000000,
        baseEffect: 44000,
        description: 'Refract the essence of cookies',
        type: 'building'
    },
    {
        id: 'chancemaker',
        name: 'Chancemaker',
        emoji: '🎰',
        baseCost: 5100000000,
        baseEffect: 260000,
        description: 'Create golden cookies',
        type: 'building'
    },
    {
        id: 'fractal',
        name: 'Fractal Engine',
        emoji: '🔄',
        baseCost: 75000000000,
        baseEffect: 1600000,
        description: 'Bend reality for infinite cookies',
        type: 'building'
    },
    {
        id: 'javascript',
        name: 'Javascript Console',
        emoji: '💻',
        baseCost: 1000000000000,
        baseEffect: 10000000,
        description: 'Code your way to cookie domination',
        type: 'building'
    },
    {
        id: 'idleverse',
        name: 'Idleverse',
        emoji: '🌌',
        baseCost: 14000000000000,
        baseEffect: 65000000,
        description: 'Harness infinite universes',
        type: 'building'
    }
];

// Initialize game
function initGame() {
    // Load saved game
    loadGame();

    // Initialize building counts
    ITEMS.forEach(item => {
        if (!gameState.buildings[item.id]) {
            gameState.buildings[item.id] = 0;
        }
    });

    // Setup event listeners
    setupCookieClicker();
    renderShop();
    updateCursors();
    updateDisplay();

    // Auto-save every 5 seconds
    setInterval(saveGame, 5000);

    // Update CPS every 100ms
    setInterval(updateCPS, 100);
}

// Cookie clicker
function setupCookieClicker() {
    const cookie = document.getElementById('cookie');
    const clickFeedback = document.getElementById('clickFeedback');

    cookie.addEventListener('click', (e) => {
        const gain = gameState.cookiesPerClick;
        gameState.cookies += gain;
        gameState.cookiesClicked += gain;

        // Visual feedback
        const rect = cookie.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const floatElement = document.createElement('div');
        floatElement.className = 'cookie-float';
        floatElement.textContent = `+${Math.floor(gain)}`;
        floatElement.style.left = x + 'px';
        floatElement.style.top = y + 'px';
        clickFeedback.appendChild(floatElement);

        setTimeout(() => floatElement.remove(), 1000);

        updateDisplay();
    });
}

// Calculate total cookies per second
function calculateCPS() {
    let cps = 0;
    ITEMS.forEach(item => {
        const owned = gameState.buildings[item.id] || 0;
        cps += owned * item.baseEffect;
    });
    // Grandma multiplier: each grandma gives 2% bonus to all CPS
    const grandmas = gameState.buildings['grandma'] || 0;
    gameState.grandmaMultiplier = 1 + (grandmas * 0.02);
    cps *= gameState.grandmaMultiplier;
    return cps;
}

// Update CPS display and passive income
function updateCPS() {
    gameState.cookiesPerSecond = calculateCPS();
    const passiveIncome = gameState.cookiesPerSecond / 10;
    gameState.cookies += passiveIncome;
    updateDisplay();
}

// Render shop items
function renderShop() {
    const container = document.getElementById('itemsContainer');
    container.innerHTML = '';

    ITEMS.forEach(item => {
        const owned = gameState.buildings[item.id] || 0;
        const cost = calculateCost(item.id);
        const canAfford = gameState.cookies >= cost;

        const itemElement = document.createElement('div');
        itemElement.className = `shop-item ${canAfford ? 'affordable' : 'not-affordable'}`;

        const effect = item.baseEffect * Math.pow(1.15, owned);

        itemElement.innerHTML = `
            <div class="item-info">
                <p class="item-name">${item.name}</p>
                <p class="item-effect">${item.description}</p>
                <p class="item-owned">Owned: ${owned}</p>
            </div>
            <div class="item-details">
                <div class="item-cost">$${formatNumber(cost)}</div>
                <div class="item-emoji">${item.emoji}</div>
            </div>
        `;

        itemElement.addEventListener('click', () => {
            buyItem(item.id);
        });

        container.appendChild(itemElement);
    });
}

// Calculate cost for an item
function calculateCost(itemId) {
    const item = ITEMS.find(i => i.id === itemId);
    const owned = gameState.buildings[itemId] || 0;
    return Math.floor(item.baseCost * Math.pow(1.15, owned));
}

// Buy an item
function buyItem(itemId) {
    const cost = calculateCost(itemId);

    if (gameState.cookies >= cost) {
        gameState.cookies -= cost;
        gameState.buildings[itemId] = (gameState.buildings[itemId] || 0) + 1;
        if (itemId === 'cursor') {
            updateCursors();
        }
        updateDisplay();
        renderShop();
    }
}

// Update visual cursors
function updateCursors() {
    const container = document.getElementById('cursorsContainer');
    const cursors = gameState.buildings['cursor'] || 0;
    
    // Clear existing cursors
    container.innerHTML = '';
    
    // Create new cursors
    for (let i = 0; i < cursors; i++) {
        const cursor = document.createElement('div');
        cursor.className = 'cursor';
        cursor.textContent = '🖱️';
        
        // Position cursor randomly around the cookie area
        const angle = (i / Math.max(cursors, 1)) * 2 * Math.PI; // Distribute evenly around circle
        const radius = 150 + Math.random() * 50; // Random distance from center
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        cursor.style.left = `calc(50% + ${x}px)`;
        cursor.style.top = `calc(50% + ${y}px)`;
        cursor.style.setProperty('--translate-x', `-${x}px`);
        cursor.style.setProperty('--translate-y', `-${y}px`);
        cursor.style.animationDelay = `${i * 0.5}s`;
        
        container.appendChild(cursor);
    }
}

// Format numbers with K, M, B notation
function formatNumber(num) {
    if (num >= 1000000000) {
        return (num / 1000000000).toFixed(2) + 'B';
    }
    if (num >= 1000000) {
        return (num / 1000000).toFixed(2) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(2) + 'K';
    }
    return Math.floor(num).toString();
}

// Update display
function updateDisplay() {
    updateCPC();
    document.getElementById('cookieCount').textContent = formatNumber(gameState.cookies);
    document.getElementById('cpsValue').textContent = formatNumber(gameState.cookiesPerSecond) + '/s';
    document.getElementById('cpc').textContent = gameState.cookiesPerClick.toFixed(1);
    document.getElementById('totalClicked').textContent = formatNumber(gameState.cookiesClicked);
    document.getElementById('grandmaMultiplier').textContent = gameState.grandmaMultiplier.toFixed(2) + 'x';
}

// Save game to localStorage
function saveGame() {
    localStorage.setItem('cookieClickerGame', JSON.stringify(gameState));
}

// Load game from localStorage
function loadGame() {
    const saved = localStorage.getItem('cookieClickerGame');
    if (saved) {
        const loaded = JSON.parse(saved);
        gameState.cookies = loaded.cookies || 0;
        gameState.cookiesClicked = loaded.cookiesClicked || 0;
        gameState.buildings = loaded.buildings || {};
    }
}

// Start the game
window.addEventListener('DOMContentLoaded', initGame);
