const dotShapes = {
    initials: [
        '.....................',
        '....###.....##...##..',
        '...##.##....##..##...',
        '..##...##...##.##....',
        '..##...##...####.....',
        '..#######...###......',
        '..##...##...####.....',
        '..##...##...##.##....',
        '..##...##...##..##...',
        '..##...##...##...##..',
        '.....................'
    ],
    code: [
        '.....................',
        '............#........',
        '.....##....#..##.....',
        '....##.....#...##....',
        '...##.....#.....##...',
        '..##......#......##..',
        '...##....#......##...',
        '....##...#.....##....',
        '.....##.#.....##.....',
        '........#............',
        '.....................'
    ],
    lock: [
        '........#####........',
        '.......##...##.......',
        '.......##...##.......',
        '.......##...##.......',
        '.....###########.....',
        '.....###########.....',
        '.....#####.#####.....',
        '.....#####.#####.....',
        '.....#####.#####.....',
        '.....###########.....',
        '.....###########.....'
    ],
    server: [
        '....#############....',
        '...#.............#...',
        '...#.#.#...#####.#...',
        '...#.............#...',
        '....#############....',
        '.....................',
        '....#############....',
        '...#.............#...',
        '...#.#.#...#####.#...',
        '...#.............#...',
        '....#############....'
    ]
};

const dotDigits = [
    '.##. #..# #..# #..# #..# #..# .##.',
    '..#. .##. ..#. ..#. ..#. ..#. .###',
    '.##. #..# ...# ..#. .#.. #... ####',
    '###. ...# ...# .##. ...# ...# ###.',
    '#..# #..# #..# #### ...# ...# ...#',
    '#### #... ###. ...# ...# #..# .##.',
    '.##. #... #... ###. #..# #..# .##.',
    '#### ...# ..#. ..#. .#.. .#.. .#..',
    '.##. #..# #..# .##. #..# #..# .##.',
    '.##. #..# #..# .### ...# ...# .##.'
].map((digit) => digit.split(' '));

(() => {
    const grid = document.getElementById('hero-dots');
    const buttons = document.querySelectorAll('.hero-labels button');
    const columns = 21;
    const rows = 15;
    const gap = 17;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = new Date();
    const isNewYear = now.getMonth() === 0 && now.getDate() <= 7;

    const frames = [
        { art: dotShapes.initials, top: 2 },
        { art: dotShapes.code, top: 2, button: buttons[0] },
        { art: dotShapes.lock, top: 2, button: buttons[1] },
        { art: dotShapes.server, top: 2, button: buttons[2] }
    ];
    if (isNewYear) {
        const digits = [...String(now.getFullYear())].map((n) => dotDigits[n]);
        const year = digits[0].map((_, row) => '.' + digits.map((digit) => digit[row]).join('.'));
        frames.unshift({ art: year, top: 4, fireworks: true });
    }

    const dots = [];
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('cx', x * gap + 10);
            dot.setAttribute('cy', y * gap + 10);
            dot.setAttribute('r', 5.2);
            dot.style.transitionDelay = `${(x + y) * 16}ms`;
            grid.append(dot);
            dots.push({ dot, x, y });
        }
    }

    function firework(centerX, centerY, wait = 0) {
        if (still) return;
        dots.forEach(({ dot, x, y }) => {
            const distance = Math.hypot(x - centerX, y - centerY);
            if (distance > 6) return;
            dot.animate([
                { offset: 0.35, fill: 'var(--link-hover)', transform: 'scale(0.95)' }
            ], { duration: 650, delay: wait + distance * 70, easing: 'ease-out' });
        });
    }

    let current = 0;
    let timer;

    function show(index) {
        current = index;
        const frame = frames[index];
        dots.forEach(({ dot, x, y }) => {
            dot.classList.toggle('on', frame.art[y - frame.top]?.[x] === '#');
        });
        buttons.forEach((button) => button.classList.toggle('active', button === frame.button));
        if (frame.fireworks) {
            firework(4, 3, 900);
            firework(16, 4, 1500);
            firework(10, 11, 2100);
        }
    }

    function cycle(wait) {
        clearTimeout(timer);
        if (still) return;
        timer = setTimeout(() => {
            show((current + 1) % frames.length);
            cycle(3200);
        }, wait);
    }

    buttons.forEach((button) => button.addEventListener('click', () => {
        show(frames.findIndex((frame) => frame.button === button));
        cycle(8000);
    }));

    grid.addEventListener('click', (e) => {
        const box = grid.getBoundingClientRect();
        firework((e.clientX - box.left) / box.width * (columns - 1), (e.clientY - box.top) / box.height * (rows - 1));
    });

    show(0);
    cycle(isNewYear ? 4200 : 3200);
})();
