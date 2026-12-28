// Smooth scrolling for internal links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (id === '#') {
            e.preventDefault();
            return;
        }
        const target = document.querySelector(id);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
            setNavOpen(false);
        }
    });
});

// Theme toggle
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') ||
            (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try {
            localStorage.setItem('theme', next);
        } catch (e) {
            // ignore (e.g. privacy mode)
        }
    });
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    let stored = null;
    try {
        stored = localStorage.getItem('theme');
    } catch (err) {
        // ignore
    }
    if (!stored) {
        document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    }
});

// Mobile nav toggle
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');
const navBackdrop = document.getElementById('nav-backdrop');

function setNavOpen(isOpen) {
    if (mainNav) mainNav.classList.toggle('open', isOpen);
    if (navBackdrop) navBackdrop.classList.toggle('open', isOpen);
    if (navToggle) navToggle.setAttribute('aria-expanded', String(isOpen));
}

if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
        setNavOpen(!mainNav.classList.contains('open'));
    });
}

if (navBackdrop) {
    navBackdrop.addEventListener('click', () => setNavOpen(false));
}

// "More projects" dialog
const moreProjects = document.getElementById('more-projects');
const moreProjectsBtn = document.getElementById('more-projects-btn');

if (moreProjects && moreProjectsBtn) {
    moreProjectsBtn.addEventListener('click', () => moreProjects.showModal());
    moreProjects.addEventListener('click', (e) => {
        // Clicks on the backdrop land on the dialog itself, outside .dialog-inner
        if (e.target === moreProjects || e.target.closest('[data-close]')) {
            moreProjects.close();
        }
    });
}

// Scrollspy: highlight the nav link for the section in view
const navLinkMap = new Map();
document.querySelectorAll('.nav-link[data-nav]').forEach(link => {
    navLinkMap.set(link.getAttribute('data-nav'), link);
});

const trackedSections = [...navLinkMap.keys()]
    .map(id => document.getElementById(id))
    .filter(Boolean);

if (trackedSections.length) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinkMap.forEach(link => link.classList.remove('active'));
                const activeLink = navLinkMap.get(entry.target.id);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });

    trackedSections.forEach(section => observer.observe(section));
}

document.addEventListener('click', (e) => {
    const el = e.target.closest('a[href], #more-projects-btn');
    if (!el || el.dataset.umamiEvent || !window.umami) return;

    const isEmail = el.protocol === 'mailto:';
    const isOutside = /^https?:$/.test(el.protocol) && el.host !== location.host;
    if (!isEmail && !isOutside && el.id !== 'more-projects-btn') return;

    const label = (el.getAttribute('aria-label') || el.textContent).trim().replace(/\s+/g, ' ');
    window.umami.track(`click: ${label}`.slice(0, 50));
});

document.querySelectorAll('.copyright').forEach((el) => {
    el.textContent = el.textContent.replace(/\d{4}/, new Date().getFullYear());
});
