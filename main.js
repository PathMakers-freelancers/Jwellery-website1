// ===================================
// PREMIUM INTERACTION SUITE
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initCursor();
    initMagneticButtons();
    // initTextReveals(); // Disabled text animations as per user request
    initScrollAnimations();
    initThemeManager();
    initAuthTabs();
    initRTLManager();
    initMobileMenu();
    initDashboardCharts();
    initBackgroundEffects();
    initNavHighlight();
});


// ===================================
// CUSTOM CURSOR
// ===================================
const initCursor = () => {
    const cursor = document.createElement('div');
    cursor.className = 'cursor';
    document.body.appendChild(cursor);

    // Track mouse position
    let mouseX = 0;
    let mouseY = 0;
    let cursorX = 0;
    let cursorY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Animation Loop for Smooth Follow
    const animateCursor = () => {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;

        cursorX += dx * 0.1; // Ease factor (0.1 = smooth lag)
        cursorY += dy * 0.1;

        cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
        requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Hover Effects
    const hoverables = document.querySelectorAll('a, button, .grid-item, input, textarea');
    hoverables.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovered'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovered'));
    });
};

// ===================================
// MAGNETIC BUTTONS
// ===================================
const initMagneticButtons = () => {
    const buttons = document.querySelectorAll('.btn-magnetic');

    buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            // Move button slightly towards cursor
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
        });
    });
};

// ===================================
// TEXT REVEAL ANIMATIONS (GSAP-like)
// ===================================
const initTextReveals = () => {
    // Simple split-line simulation
    const splitTexts = document.querySelectorAll('.display-text');

    // Create an observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.transition = 'all 1.2s cubic-bezier(0.19, 1, 0.22, 1)';
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    splitTexts.forEach(text => {
        observer.observe(text);
    });
};

// ===================================
// SCROLL ANIMATIONS
// ===================================
const initScrollAnimations = () => {
    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // Stats Counter Animation
    const stats = document.querySelectorAll('.stat-num');
    const startCount = (el) => {
        const targetAttr = el.getAttribute('data-target');
        if (!targetAttr) return;
        const target = parseInt(targetAttr);
        if (isNaN(target)) return;

        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const timer = setInterval(() => {
            current += step;
            if (current >= target) {
                let finalValue = target;
                if (target > 1000) finalValue = (target / 1000).toFixed(1) + 'k';
                el.innerText = finalValue + '+';
                clearInterval(timer);
            } else {
                el.innerText = Math.floor(current) + '+';
            }
        }, 16);
    };

    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startCount(entry.target);
                statObserver.unobserve(entry.target);
            }
        });
    });

    stats.forEach(el => statObserver.observe(el));
};

// ===================================
// DASHBOARD CHARTS (CHART.JS)
// ===================================

function initDashboardCharts() {
    if (!window.Chart) return;

    const isLight = document.body.classList.contains('light-theme');
    const textColor = isLight ? '#1e293b' : '#94a3b8';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.2)' : 'rgba(255, 255, 255, 0.05)';
    const titleColor = isLight ? '#0f172a' : '#f8fafc';

    const gold = '#d4af37';
    const indigo = '#6366f1';
    const cyan = '#22d3ee';
    const rose = '#f43f5e';
    const emerald = '#10b981';
    const amber = '#f59e0b';

    const chartPalette = [gold, indigo, cyan, emerald, rose, amber];

    const getGradient = (ctx, color, opacityStart = 0.4, opacityEnd = 0.0) => {
        const gradient = ctx.createLinearGradient(0, 0, 0, 400);
        gradient.addColorStop(0, hexToRgba(color, opacityStart));
        gradient.addColorStop(1, hexToRgba(color, opacityEnd));
        return gradient;
    };

    const hexToRgba = (hex, opacity) => {
        let r = 0, g = 0, b = 0;
        if (hex.length == 4) {
            r = "0x" + hex[1] + hex[1];
            g = "0x" + hex[2] + hex[2];
            b = "0x" + hex[3] + hex[3];
        } else if (hex.length == 7) {
            r = "0x" + hex[1] + hex[2];
            g = "0x" + hex[3] + hex[4];
            b = "0x" + hex[5] + hex[6];
        }
        return `rgba(${+r}, ${+g}, ${+b}, ${opacity})`;
    };

    const createOrUpdateChart = (id, type, label, labels, data, customOptions = {}) => {
        try {
            const canvas = document.getElementById(id);
            if (!canvas) return;
            const ctx = canvas.getContext('2d');

            const existingChart = Chart.getChart(canvas);
            if (existingChart) existingChart.destroy();

            const isArea = type === 'line' && customOptions.fill !== false;
            const primaryColor = customOptions.color || gold;

            new Chart(ctx, {
                type: type,
                data: {
                    labels: labels,
                    datasets: [{
                        label: label,
                        data: data,
                        backgroundColor: isArea ? getGradient(ctx, primaryColor) : (customOptions.palette || chartPalette),
                        borderColor: primaryColor,
                        borderWidth: type === 'line' ? 3 : 1,
                        pointBackgroundColor: primaryColor,
                        pointBorderColor: '#fff',
                        tension: 0.4,
                        fill: isArea
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: customOptions.legend !== false,
                            position: 'bottom',
                            labels: {
                                boxWidth: 8,
                                usePointStyle: true,
                                color: textColor,
                                font: { family: "'Inter', sans-serif", size: 10 }
                            }
                        },
                        title: {
                            display: true,
                            text: label.toUpperCase(),
                            color: titleColor,
                            font: { family: "'Inter', sans-serif", size: 11, weight: '700', letterSpacing: 1 },
                            padding: { bottom: 15 }
                        },
                        tooltip: {
                            backgroundColor: 'rgba(3, 7, 18, 0.9)',
                            titleColor: gold,
                            bodyColor: '#fff',
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.1)'
                        }
                    },
                    scales: (type.includes('pie') || type.includes('doughnut') || type.includes('polarArea')) ? {} :
                        ((type === 'radar') ? {
                            r: {
                                grid: { color: gridColor, lineWidth: 1 },
                                angleLines: { color: gridColor },
                                pointLabels: { color: textColor, font: { size: 12, weight: '600' } },
                                ticks: { display: false, backdropColor: 'transparent' }
                            }
                        } : {
                            y: {
                                beginAtZero: true,
                                grid: { color: gridColor, drawBorder: false },
                                ticks: { color: textColor, font: { size: 11, weight: '500' } }
                            },
                            x: {
                                grid: { display: false },
                                ticks: { color: textColor, font: { size: 11, weight: '500' } }
                            }
                        })
                }
            });
        } catch (e) { console.error("Chart Error:", id, e); }
    };

    // --- USER DASHBOARD CHARTS (1-15) ---
    createOrUpdateChart('userChart1', 'line', 'Portfolio Growth', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], [120, 150, 180, 240, 210, 310]);
    createOrUpdateChart('userChart2', 'bar', 'Artisan Engagement', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], [8, 12, 10, 15, 9], { color: indigo });
    createOrUpdateChart('userChart3', 'doughnut', 'Asset Allocation', ['Gold', 'Diamonds', 'Emeralds'], [40, 35, 25]);
    createOrUpdateChart('userChart4', 'radar', 'Cognitive Sync', ['Artistry', 'Rarity', 'Value', 'History', 'Craft'], [80, 70, 90, 60, 85], { color: cyan });
    createOrUpdateChart('userChart5', 'polarArea', 'Regional Interest', ['London', 'NYC', 'Tokyo', 'Paris'], [30, 45, 25, 20], { palette: [gold, cyan, rose, emerald] });
    createOrUpdateChart('userChart6', 'line', 'Sublunar Sync', ['0h', '4h', '8h', '12h', '16h', '20h'], [98, 97, 99, 98, 96, 99], { color: emerald });
    createOrUpdateChart('userChart7', 'bar', 'Inquiry Volume', ['Q1', 'Q2', 'Q3', 'Q4'], [1500, 2200, 1900, 3100], { color: amber });
    createOrUpdateChart('userChart8', 'line', 'Market Sympathy', ['Day 1', 'Day 2', 'Day 3', 'Day 4'], [1.2, 1.4, 1.3, 1.6], { color: rose });
    createOrUpdateChart('userChart9', 'doughnut', 'Collection Status', ['Drafting', 'Curation', 'Verified'], [15, 35, 50], { palette: [rose, amber, emerald] });
    createOrUpdateChart('userChart10', 'radar', 'Investment Risk', ['Market', 'Liquidity', 'Volatility', 'Gem Rarity'], [30, 20, 45, 15], { color: gold });
    createOrUpdateChart('userChart11', 'line', 'Price index (24h)', ['00:00', '06:00', '12:00', '18:00'], [100, 102, 101, 104], { color: cyan });
    createOrUpdateChart('userChart12', 'bar', 'Social Mentions', ['Week 1', 'Week 2', 'Week 3', 'Week 4'], [450, 890, 1200, 950], { color: indigo });
    createOrUpdateChart('userChart13', 'line', 'Heartbeat Oscillation', ['1s', '2s', '3s', '4s', '5s'], [60, 62, 59, 61, 60], { color: rose });
    createOrUpdateChart('userChart14', 'pie', 'Metal Preference', ['18k Gold', 'Platinum', 'Rose Gold'], [55, 35, 10]);
    createOrUpdateChart('userChart15', 'line', 'Orbital Phase Sync', ['A', 'B', 'C', 'D'], [92, 94, 91, 95], { color: emerald });

    // --- ADMIN DASHBOARD CHARTS (1-15) ---
    createOrUpdateChart('adminChart1', 'line', 'Net Global Revenue', ['2021', '2022', '2023', '2024'], [5.2, 7.8, 9.4, 14.1], { suffix: 'M' });
    createOrUpdateChart('adminChart2', 'bar', 'Artisan Capacity', ['London', 'NYC', 'Tokyo', 'Paris'], [85, 92, 78, 88], { color: indigo });
    createOrUpdateChart('adminChart3', 'pie', 'Market Share', ['USA', 'EU', 'Asia', 'Other'], [45, 25, 20, 10]);
    createOrUpdateChart('adminChart4', 'radar', 'Department Health', ['Sales', 'Art', 'Sourcing', 'Support'], [90, 85, 95, 80], { color: cyan });
    createOrUpdateChart('adminChart5', 'line', 'System Load', ['00h', '04h', '08h', '12h', '16h', '20h'], [15, 12, 45, 80, 55, 30], { color: rose });
    createOrUpdateChart('adminChart6', 'bar', 'Quarterly Growth', ['Q1', 'Q2', 'Q3', 'Q4'], [15, 25, 40, 55], { color: emerald });
    createOrUpdateChart('adminChart7', 'doughnut', 'Client Conversion', ['New', 'Repeat', 'VIP'], [30, 50, 20]);
    createOrUpdateChart('adminChart8', 'line', 'Kinetic Stability', ['T-5', 'T-4', 'T-3', 'T-2', 'T-1'], [1.01, 1.02, 1.01, 1.03, 1.02], { color: gold });
    createOrUpdateChart('adminChart9', 'radar', 'Server Health', ['Latency', 'I/O', 'CPU', 'RAM'], [95, 80, 70, 85], { color: amber });
    createOrUpdateChart('adminChart10', 'line', 'Stock Levels', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], [500, 480, 510, 490, 520], { color: cyan });
    createOrUpdateChart('adminChart11', 'bar', 'Ticket Resolution', ['Art', 'Billing', 'Legal'], [95, 120, 45], { color: rose });
    createOrUpdateChart('adminChart12', 'line', 'Retention Rate', ['2021', '2022', '2023', '2024'], [88, 92, 91, 95], { color: emerald });
    createOrUpdateChart('adminChart13', 'polarArea', 'Budget Overflow', ['Marketing', 'R&D', 'OpEx'], [15, 10, 5], { palette: [rose, amber, cyan] });
    createOrUpdateChart('adminChart14', 'line', 'Latency Heatmap', ['Node A', 'Node B', 'Node C'], [25, 45, 30], { color: indigo });
    createOrUpdateChart('adminChart15', 'doughnut', 'Staff Distribution', ['Tech', 'Design', 'Sales'], [40, 40, 20]);
}

// ===================================
// THEME MANAGER (DARK / LIGHT)
// ===================================
function initThemeManager() {
    const themeBtns = document.querySelectorAll('#themeToggle, #themeToggleMobile');
    const body = document.body;

    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
    }

    themeBtns.forEach(btn => {
        if (!btn) return;

        btn.addEventListener('click', () => {
            body.classList.toggle('light-theme');
            const isLight = body.classList.contains('light-theme');
            localStorage.setItem('theme', isLight ? 'light' : 'dark');

            // Re-init charts if on dashboard
            if (typeof initDashboardCharts === 'function') {
                setTimeout(initDashboardCharts, 50);
            }

            // Optional: Update button icon (if you have specific icons for light/dark)
            // This implementation assumes the icon is fixed or handled via CSS
        });
    });
}

// ===================================
// AUTH TABS
// ===================================
const initAuthTabs = () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabBtns = document.querySelectorAll('.auth-tab-btn');

    if (!loginForm || !registerForm) return;

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            tabBtns.forEach(b => b.classList.remove('active'));
            // Add to clicked
            btn.classList.add('active');

            const target = btn.getAttribute('data-target');
            if (target === 'login') {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
            }
        });
    });
};

// ===================================
// RTL MANAGER
// ===================================
const initRTLManager = () => {
    const rtlBtns = document.querySelectorAll('#rtlToggle, #rtlToggleMobile');
    const html = document.documentElement;

    // Check saved
    const savedDir = localStorage.getItem('dir') || 'ltr';
    html.setAttribute('dir', savedDir);

    rtlBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', () => {
                const currentDir = html.getAttribute('dir');
                const newDir = currentDir === 'ltr' ? 'rtl' : 'ltr';
                html.setAttribute('dir', newDir);
                localStorage.setItem('dir', newDir);
            });
        }
    });
};

// ===================================
// MOBILE MENU
// ===================================
const initMobileMenu = () => {
    const toggle = document.querySelector('.mobile-toggle');
    const menu = document.querySelector('.mobile-menu');
    const links = document.querySelectorAll('.mobile-nav-link:not(.mobile-dropdown-header)');
    const subLinks = document.querySelectorAll('.mobile-sub-link');
    const dropdownHeaders = document.querySelectorAll('.mobile-dropdown-header');

    if (!toggle || !menu) return;

    const toggleMenu = () => {
        menu.classList.toggle('active');
        document.body.classList.toggle('menu-open');

        if (menu.classList.contains('active')) {
            toggle.innerHTML = '✕';
        } else {
            toggle.innerHTML = '☰';
            // Reset dropdowns when menu closes
            document.querySelectorAll('.mobile-dropdown').forEach(d => d.classList.remove('active'));
        }
    };

    toggle.addEventListener('click', toggleMenu);

    // Toggle Dropdowns
    dropdownHeaders.forEach(header => {
        header.addEventListener('click', (e) => {
            e.preventDefault();
            const parent = header.parentElement;
            parent.classList.toggle('active');
        });
    });

    // Close menu when a flat link or sub-link is clicked
    [...links, ...subLinks].forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('active');
            document.body.classList.remove('menu-open');
            toggle.innerHTML = '☰';
        });
    });
};
// ===================================
// BACKGROUND INTERACTIVITY
// ===================================
const initBackgroundEffects = () => {
    const grid = document.querySelector('.orbital-grid');
    if (!grid) return;

    let mouseX = 0;
    let mouseY = 0;
    let gridX = 0;
    let gridY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - window.innerWidth / 2) / 30; // Move range
        mouseY = (e.clientY - window.innerHeight / 2) / 30;
    });

    const animateGrid = () => {
        const dx = mouseX - gridX;
        const dy = mouseY - gridY;

        gridX += dx * 0.05; // Smoothing
        gridY += dy * 0.05;

        grid.style.transform = `translate(${gridX}px, ${gridY}px) scale(1.05)`;
        requestAnimationFrame(animateGrid);
    };

    animateGrid();
};

// ===================================
// NAVIGATION HIGHLIGHTER
// ===================================
const initNavHighlight = () => {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link, .dropdown-item, .mobile-nav-link, .mobile-sub-link');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (!href) return;

        const linkPath = href.split('/').pop();

        if (currentPath === linkPath) {
            link.classList.add('active');

            // Highlight parent link if in dropdown
            const dropdown = link.closest('.dropdown-menu');
            if (dropdown) {
                const parentLink = dropdown.parentElement.querySelector('.nav-link');
                if (parentLink) parentLink.classList.add('active');
            }

            // Highlight parent in mobile dropdown
            const mobileContent = link.closest('.mobile-dropdown-content');
            if (mobileContent) {
                const parentHeader = mobileContent.parentElement.querySelector('.mobile-dropdown-header');
                if (parentHeader) parentHeader.classList.add('active');
            }
        }
    });
};
