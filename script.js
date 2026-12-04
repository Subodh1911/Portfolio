/**
 * Portfolio configuration
 * APPS_SCRIPT_URL: the deployed google-apps-script/Code.gs web app (see SETUP.md)
 */
const CONFIG = {
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw7XCZE713Et6fLkRCHpwxZc-V_x4oCzPyJnzNWiRc0vcGmEUa2yugFCHfIC-CzEoZX/exec',
    RECIPIENT_EMAIL: 'subodhgarg2285@gmail.com'
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileNav();
    initScrollSpy();
    initReveal();
    initCounters();
    initHeroDemo();
    initServicePrefill();
    initContactForm();
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
});

/* ---------- Header shadow on scroll ---------- */
function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Mobile nav ---------- */
function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('nav');
    if (!toggle || !nav) return;

    const setOpen = (open) => {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 900) setOpen(false); });
}

/* ---------- Highlight current section in nav ---------- */
function initScrollSpy() {
    const links = [...document.querySelectorAll('.nav-link')];
    const sections = links
        .map(l => document.querySelector(l.getAttribute('href')))
        .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = '#' + entry.target.id;
            links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(s => observer.observe(s));
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('in'));
        return;
    }
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const siblings = [...entry.target.parentElement.children];
            entry.target.style.transitionDelay = `${Math.min(siblings.indexOf(entry.target), 4) * 80}ms`;
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => observer.observe(el));
}

/* ---------- Count-up stats ---------- */
function initCounters() {
    const nums = document.querySelectorAll('[data-count]');
    if (reducedMotion || !nums.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = Number(el.dataset.count);
            const start = performance.now();
            const dur = 1200;
            const tick = (now) => {
                const p = Math.min((now - start) / dur, 1);
                el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
                if (p < 1) requestAnimationFrame(tick);
            };
            el.textContent = '0';
            requestAnimationFrame(tick);
            observer.unobserve(el);
        });
    }, { threshold: 0.6 });
    nums.forEach(n => observer.observe(n));
}

/* ---------- Hero demo: highlight raw → structured field pairs ---------- */
function initHeroDemo() {
    const demo = document.querySelector('.hero-demo');
    const log = document.getElementById('demo-log');
    if (!demo) return;

    const keys = [0, 1, 2, 3];
    const messages = [
        'python scrape.py --pages 1-500',
        '✓ parsed name       → string',
        '✓ parsed price      → float + currency',
        '✓ parsed stock      → boolean',
        '✓ parsed sku        → string',
        '✓ 12,480 rows written to products.csv'
    ];

    if (reducedMotion) {
        if (log) log.textContent = messages[messages.length - 1];
        return;
    }

    let step = 0;
    const clear = () => demo.querySelectorAll('.hl').forEach(el => el.classList.remove('hl'));

    setInterval(() => {
        clear();
        const phase = step % (keys.length + 2);
        if (phase > 0 && phase <= keys.length) {
            demo.querySelectorAll(`[data-k="${keys[phase - 1]}"]`).forEach(el => el.classList.add('hl'));
        }
        if (log) log.textContent = messages[phase];
        step++;
    }, 1400);
}

/* ---------- "Get a quote" buttons preselect a service ---------- */
function initServicePrefill() {
    document.querySelectorAll('[data-service]').forEach(btn => {
        btn.addEventListener('click', () => {
            const value = btn.dataset.service;
            const radio = [...document.querySelectorAll('input[name="projectType"]')]
                .find(r => r.value === value);
            if (radio) radio.checked = true;
        });
    });
}

/* ---------- Contact form → Google Apps Script ---------- */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = document.getElementById('submit-btn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');
        const statusEl = document.getElementById('form-status');

        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim();
        const checked = form.querySelector('input[name="projectType"]:checked');
        const projectType = checked ? checked.value : '';
        const sourceUrl = form.elements.sourceUrl.value.trim();
        const message = form.elements.message.value.trim();

        setStatus(statusEl, '', '');

        if (!name || !email || !message) {
            return setStatus(statusEl, 'Please fill in your name, email and project details.', 'error');
        }
        if (!projectType) {
            return setStatus(statusEl, 'Please choose what you need.', 'error');
        }
        if (!isValidEmail(email)) {
            return setStatus(statusEl, 'Please enter a valid email address.', 'error');
        }
        if (sourceUrl && !isValidUrl(sourceUrl)) {
            return setStatus(statusEl, 'Please enter a full URL (including https://) or leave it blank.', 'error');
        }

        submitBtn.disabled = true;
        btnText.hidden = true;
        btnLoading.hidden = false;

        try {
            const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ name, email, projectType, sourceUrl, message })
            });
            const result = await response.json();
            if (!result.success) throw new Error(result.error || 'Send failed');

            setStatus(statusEl, "Thanks! Message sent — I'll reply within 24 hours.", 'success');
            form.reset();
        } catch (err) {
            console.error('Contact form error:', err);
            setStatus(statusEl, `Couldn't send right now. Please email ${CONFIG.RECIPIENT_EMAIL} directly.`, 'error');
        } finally {
            submitBtn.disabled = false;
            btnText.hidden = false;
            btnLoading.hidden = true;
        }
    });
}

function setStatus(el, message, type) {
    el.textContent = message;
    el.className = `form-status ${type}`.trim();
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}
