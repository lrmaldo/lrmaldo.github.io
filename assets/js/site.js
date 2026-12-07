/* Leonardo Maldonado · CV — motion graphics sin dependencias */
(() => {
    'use strict';

    const root = document.documentElement;
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

    /* ---------- Texto dividido en letras (nombre del hero) ---------- */
    let c = 0;
    $$('[data-split]').forEach(el => {
        const text = el.textContent;
        el.textContent = '';
        el.setAttribute('aria-hidden', 'true');
        for (const ch of text) {
            const s = document.createElement('span');
            s.className = 'char';
            s.style.setProperty('--c', c++);
            s.textContent = ch;
            el.appendChild(s);
        }
    });

    const start = () => requestAnimationFrame(() => root.classList.add('is-loaded'));
    if (document.fonts && document.fonts.ready) {
        Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(start);
    } else start();

    /* ---------- Header y menú ---------- */
    const topbar = $('#topbar');
    const nav = $('#nav');
    const menuBtn = $('#menu-btn');
    const setMenu = open => {
        nav.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        document.body.classList.toggle('menu-open', open);
    };
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));

    const navLinks = $$('.nav > a[href^="#"]');
    const sectionObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => sectionObs.observe(s));

    /* ---------- Revelado al hacer scroll ---------- */
    const revealObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('is-in'); revealObs.unobserve(e.target); }
        });
    }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach(el => revealObs.observe(el));

    /* ---------- Contadores ---------- */
    const countObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            countObs.unobserve(e.target);
            const el = e.target, to = +el.dataset.count, fmt = el.hasAttribute('data-format');
            const show = v => { el.textContent = fmt ? Math.round(v).toLocaleString('en-US') : Math.round(v); };
            if (reduced) return show(to);
            const t0 = performance.now(), dur = 1800;
            const tick = now => {
                const p = clamp((now - t0) / dur, 0, 1);
                show(to * (1 - Math.pow(2, -10 * p)));
                if (p < 1) requestAnimationFrame(tick); else show(to);
            };
            requestAnimationFrame(tick);
        });
    }, { threshold: .6 });
    $$('[data-count]').forEach(el => countObs.observe(el));

    /* ---------- Terminal ---------- */
    const term = $('#term');
    const script = [
        ['cmd', 'whoami'],
        ['out', '<span class="v">leo</span> · full stack · isp · ia'],
        ['cmd', 'display service summary'],
        ['out', 'clientes online ....... <span class="v">5,000+</span> <span class="ok">[ok]</span>'],
        ['out', 'experiencia ........... <span class="v">6 años</span>'],
        ['out', 'stack ... <span class="v">laravel · react-native · routeros</span>'],
        ['cmd', 'ping tu-proyecto'],
        ['out', '<span class="ok">64 bytes: listo para conectar</span>'],
    ];
    if (term) {
        const prompt = '<span class="p">$</span> ';
        if (reduced) {
            term.innerHTML = script.map(([t, s]) => (t === 'cmd' ? prompt + s : s)).join('\n');
        } else {
            let html = '', i = 0;
            const cursor = '<span class="cur"></span>';
            const render = extra => { term.innerHTML = html + extra + cursor; };
            const next = () => {
                if (i >= script.length) return render('');
                const [type, text] = script[i++];
                if (type === 'out') {
                    html += text + '\n';
                    render('');
                    setTimeout(next, 260);
                } else {
                    let k = 0;
                    const typeChar = () => {
                        k++;
                        render(prompt + text.slice(0, k));
                        if (k < text.length) setTimeout(typeChar, 38 + Math.random() * 60);
                        else { html += prompt + text + '\n'; setTimeout(next, 380); }
                    };
                    setTimeout(typeChar, 450);
                }
            };
            render('');
            setTimeout(next, 1400);
        }
    }

    /* ---------- Fibra de la línea de tiempo ---------- */
    const timeline = $('#timeline');
    const jobs = $$('.job', timeline);
    let tlTicking = false;
    const updateTimeline = () => {
        tlTicking = false;
        const r = timeline.getBoundingClientRect();
        const vh = innerHeight;
        const p = clamp((vh * .62 - r.top) / r.height, 0, 1);
        timeline.style.setProperty('--p', p.toFixed(4));
        timeline.style.setProperty('--o', p > 0 && p < 1 ? 1 : 0);
        const y = p * r.height;
        jobs.forEach(j => j.classList.toggle('is-lit', j.offsetTop + 40 <= y));
    };

    const onScroll = () => {
        topbar.classList.toggle('is-scrolled', scrollY > 30);
        if (!tlTicking) { tlTicking = true; requestAnimationFrame(updateTimeline); }
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();

    /* ---------- Patch panel: LEDs encendiendo en secuencia ---------- */
    const rack = $('#rack');
    if (rack) {
        $$('.port', rack).forEach((p, i) => p.style.setProperty('--p', i));
        new IntersectionObserver((entries, obs) => {
            if (entries[0].isIntersecting) { rack.classList.add('is-on'); obs.disconnect(); }
        }, { threshold: .25 }).observe(rack);
    }

    /* ---------- Sobre mí: las fotos alternan mientras la sección está a la vista ---------- */
    const photo = $('.about__photo');
    const shots = photo ? $$('img', photo) : [];
    if (shots.length > 1 && !reduced) {
        const cap = $('.about__cap', photo);
        let idx = 0, timer = null;
        const swap = () => {
            if (document.hidden) return;
            shots[idx].classList.remove('is-active');
            idx = (idx + 1) % shots.length;
            shots[idx].classList.add('is-active');
            cap.classList.add('is-swap');
            setTimeout(() => { cap.textContent = shots[idx].dataset.caption; cap.classList.remove('is-swap'); }, 400);
        };
        new IntersectionObserver(entries => {
            const visible = entries[0].isIntersecting;
            if (visible && !timer) timer = setInterval(swap, 5500);
            if (!visible && timer) { clearInterval(timer); timer = null; }
        }, { threshold: .3 }).observe(photo);
    }

    /* ---------- Tilt + foco en proyectos, botones magnéticos ---------- */
    if (finePointer && !reduced) {
        $$('[data-tilt]').forEach(card => {
            card.addEventListener('pointermove', e => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                card.style.setProperty('--mx', x * 100 + '%');
                card.style.setProperty('--my', y * 100 + '%');
                card.style.setProperty('--ry', ((x - .5) * 5).toFixed(2) + 'deg');
                card.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg');
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });
        $$('[data-magnetic]').forEach(el => {
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                el.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px');
                el.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * .35).toFixed(1) + 'px');
            });
            el.addEventListener('pointerleave', () => { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); });
        });
    }

    /* ---------- Galería ---------- */
    const galleries = {
        sattlink: ['assets/img/sattlink-erp.webp'],
        diner: ['assets/img/diner.webp'],
        app: ['assets/img/app-movil-1.webp', 'assets/img/app-movil-2.webp'],
        ifree: ['assets/img/ifree-dashboard.webp', 'assets/img/ifree-formulario.webp', 'assets/img/ifree-video.webp'],
        gruas: ['assets/img/gruas-frontera.webp'],
        ixxi: ['assets/img/ixxi.webp'],
    };
    const modal = $('#modal'), modalImg = $('#modal-img'), modalCount = $('#modal-count');
    let gal = [], gi = 0, lastFocus = null;
    const showImg = () => {
        modalImg.src = gal[gi];
        modalImg.alt = `Captura ${gi + 1} de ${gal.length}`;
        modalCount.textContent = gal.length > 1 ? `${String(gi + 1).padStart(2, '0')} / ${String(gal.length).padStart(2, '0')}` : '';
        modal.classList.toggle('is-single', gal.length < 2);
    };
    const openGallery = (id, title) => {
        gal = galleries[id] || []; gi = 0;
        if (!gal.length) return;
        lastFocus = document.activeElement;
        modal.setAttribute('aria-label', title || 'Galería');
        showImg();
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        $('[data-close]', modal).focus();
    };
    const closeGallery = () => {
        modal.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus) lastFocus.focus();
    };
    const step = d => { if (gal.length > 1) { gi = (gi + d + gal.length) % gal.length; showImg(); } };
    $$('[data-gallery]').forEach(b => b.addEventListener('click', () => openGallery(b.dataset.gallery, b.getAttribute('aria-label'))));
    $('[data-close]', modal).addEventListener('click', closeGallery);
    $('[data-prev]', modal).addEventListener('click', () => step(-1));
    $('[data-next]', modal).addEventListener('click', () => step(1));
    modal.addEventListener('click', e => { if (e.target === modal) closeGallery(); });
    addEventListener('keydown', e => {
        if (e.key === 'Escape') { if (!modal.hidden) closeGallery(); else if (nav.classList.contains('is-open')) setMenu(false); }
        if (modal.hidden) return;
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
    });

    /* ==========================================================================
       Red GPON animada (canvas del hero)
       OLT → splitters → ONTs. Pulsos rojos bajan (downstream), verdes suben.
       ========================================================================== */
    const canvas = $('#net');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const RED = '255,77,46', GREEN = '94,240,200';
    let W = 0, H = 0, DPR = 1, vertical = false;
    let olt, splitters = [], onts = [], packets = [];
    let mouse = { x: -9999, y: -9999, tx: 0, ty: 0, ox: 0, oy: 0 };
    let running = false, last = 0, spawnAcc = 0;

    // Semilla fija: la red se ve igual en cada visita
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    function bezierPoints(a, b, n = 36) {
        const pts = [];
        let c1, c2;
        if (vertical) {
            const my = (b.y - a.y) * .55;
            c1 = { x: a.x, y: a.y + my }; c2 = { x: b.x, y: b.y - my };
        } else {
            const mx = (b.x - a.x) * .55;
            c1 = { x: a.x + mx, y: a.y }; c2 = { x: b.x - mx, y: b.y };
        }
        for (let i = 0; i <= n; i++) {
            const t = i / n, u = 1 - t;
            pts.push({
                x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
                y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
            });
        }
        return pts;
    }
    function withLengths(pts) {
        let L = 0;
        pts[0].s = 0;
        for (let i = 1; i < pts.length; i++) {
            L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
            pts[i].s = L;
        }
        return { pts, len: L };
    }
    function pointAt(route, s) {
        const p = route.pts;
        if (s <= 0) return p[0];
        if (s >= route.len) return p[p.length - 1];
        let i = 1;
        while (i < p.length && p[i].s < s) i++;
        const a = p[i - 1], b = p[i], t = (s - a.s) / (b.s - a.s || 1);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }

    function build() {
        seed = 7;
        const r = canvas.getBoundingClientRect();
        W = r.width; H = r.height;
        DPR = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        vertical = W < 700;
        splitters = []; onts = []; packets = [];

        const nS = vertical ? 3 : 4;
        const perS = vertical ? 4 : 6;
        if (vertical) {
            olt = { x: W * .5, y: -10 };
            for (let i = 0; i < nS; i++) {
                splitters.push({ x: W * (.18 + .64 * i / (nS - 1)), y: H * .2 + (rnd() - .5) * 20 });
            }
        } else {
            olt = { x: W * .04, y: H * .52 };
            for (let i = 0; i < nS; i++) {
                splitters.push({ x: W * (.5 + rnd() * .06), y: H * (.18 + .64 * i / (nS - 1)) + (rnd() - .5) * 30 });
            }
        }
        splitters.forEach((sp, si) => {
            sp.trunk = withLengths(bezierPoints(olt, sp));
            sp.flash = 0;
            for (let k = 0; k < perS; k++) {
                let o;
                if (vertical) {
                    const spread = W / nS;
                    o = { x: sp.x + (k / (perS - 1) - .5) * spread * .9 + (rnd() - .5) * 10, y: H * (.32 + rnd() * .2) };
                } else {
                    const spread = H / nS;
                    o = { x: W * (.74 + rnd() * .22), y: sp.y + (k / (perS - 1) - .5) * spread * .95 + (rnd() - .5) * 12 };
                }
                o.branch = withLengths(bezierPoints(sp, o, 28));
                o.sp = sp; o.flash = 0; o.id = `0/1/${si}:${k + 1}`;
                o.route = withLengths([...sp.trunk.pts.map(p => ({ x: p.x, y: p.y })), ...o.branch.pts.slice(1).map(p => ({ x: p.x, y: p.y }))]);
                onts.push(o);
            }
        });
        // Etiquetas solo en unas cuantas ONTs
        onts.forEach((o, i) => { o.label = !vertical && i % 5 === 2; });
    }

    function spawn(ont, up = false) {
        packets.push({ ont, up, s: 0, v: 240 + Math.random() * 220, tail: 50 + Math.random() * 40 });
    }

    function drawPacket(pk) {
        const route = pk.ont.route;
        const head = pk.up ? route.len - pk.s : pk.s;
        const tail = pk.up ? head + pk.tail : head - pk.tail;
        const col = pk.up ? GREEN : RED;
        const a = pointAt(route, head), b = pointAt(route, tail);
        const g = ctx.createLinearGradient(b.x, b.y, a.x, a.y);
        g.addColorStop(0, `rgba(${col},0)`);
        g.addColorStop(1, `rgba(${col},.95)`);
        ctx.strokeStyle = g;
        ctx.lineWidth = 2;
        ctx.beginPath();
        const steps = 10;
        for (let i = 0; i <= steps; i++) {
            const p = pointAt(route, tail + (head - tail) * i / steps);
            i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y);
        }
        ctx.stroke();
        const glow = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, 10);
        glow.addColorStop(0, 'rgba(255,255,255,.95)');
        glow.addColorStop(.3, `rgba(${col},.7)`);
        glow.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(a.x, a.y, 10, 0, Math.PI * 2); ctx.fill();
    }

    function strokePts(pts) {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
    }

    function frame(now) {
        if (!running) return;
        const dt = Math.min((now - last) / 1000, .05);
        last = now;

        // Parallax suave con el puntero
        mouse.ox += (mouse.tx - mouse.ox) * .05;
        mouse.oy += (mouse.ty - mouse.oy) * .05;

        // Generar tráfico
        spawnAcc += dt;
        const rate = vertical ? .22 : .12;
        while (spawnAcc > rate) {
            spawnAcc -= rate;
            spawn(onts[(Math.random() * onts.length) | 0], Math.random() < .3);
        }

        ctx.clearRect(0, 0, W, H);
        ctx.save();
        ctx.translate(mouse.ox, mouse.oy);
        const mx = mouse.x - mouse.ox, my = mouse.y - mouse.oy;

        // Fibras
        ctx.lineWidth = 1;
        splitters.forEach(sp => {
            ctx.strokeStyle = `rgba(236,235,230,${.07 + sp.flash * .25})`;
            strokePts(sp.trunk.pts);
        });
        onts.forEach(o => {
            const d = Math.hypot(o.x - mx, o.y - my);
            o.near = clamp(1 - d / 220, 0, 1);
            ctx.strokeStyle = `rgba(236,235,230,${.05 + o.near * .25 + o.flash * .2})`;
            strokePts(o.branch.pts);
        });

        // Paquetes
        ctx.globalCompositeOperation = 'lighter';
        for (let i = packets.length - 1; i >= 0; i--) {
            const pk = packets[i];
            pk.s += pk.v * dt;
            if (pk.s - pk.tail > pk.ont.route.len) {
                if (pk.up) olt.flash = 1; else pk.ont.flash = 1;
                packets.splice(i, 1);
                continue;
            }
            // Destello del splitter al cruzarlo
            const atSplit = pk.up ? pk.ont.route.len - pk.ont.branch.len : pk.ont.sp.trunk.len;
            if (Math.abs(pk.s - atSplit) < pk.v * dt) pk.ont.sp.flash = Math.max(pk.ont.sp.flash, .8);
            drawPacket(pk);
        }
        ctx.globalCompositeOperation = 'source-over';

        // Nodos
        olt.flash = Math.max(0, (olt.flash || 0) - dt * 2);
        ctx.fillStyle = '#ecebe6';
        ctx.fillRect(olt.x - 7, olt.y - 16, 14, 32);
        ctx.fillStyle = `rgba(${GREEN},${.4 + olt.flash * .6})`;
        ctx.fillRect(olt.x - 3, olt.y - 10, 6, 3);
        if (!vertical) {
            ctx.font = '500 10px "Martian Mono", monospace';
            ctx.fillStyle = 'rgba(164,172,183,.55)';
            ctx.fillText('OLT-01', olt.x + 14, olt.y + 4);
        }

        splitters.forEach(sp => {
            sp.flash = Math.max(0, sp.flash - dt * 2.5);
            ctx.save();
            ctx.translate(sp.x, sp.y);
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = `rgba(${RED},${.35 + sp.flash * .65})`;
            ctx.fillRect(-4, -4, 8, 8);
            ctx.restore();
        });

        ctx.font = '400 9px "Martian Mono", monospace';
        onts.forEach(o => {
            o.flash = Math.max(0, o.flash - dt * 1.6);
            const glow = Math.max(o.flash, o.near * .6);
            if (glow > .02) {
                const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, 22);
                g.addColorStop(0, `rgba(${GREEN},${glow * .55})`);
                g.addColorStop(1, `rgba(${GREEN},0)`);
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(o.x, o.y, 22, 0, Math.PI * 2); ctx.fill();
            }
            ctx.fillStyle = glow > .1 ? `rgba(${GREEN},${.6 + glow * .4})` : 'rgba(164,172,183,.45)';
            ctx.beginPath(); ctx.arc(o.x, o.y, 3, 0, Math.PI * 2); ctx.fill();
            if (o.label || o.near > .5) {
                ctx.fillStyle = `rgba(164,172,183,${o.near > .5 ? o.near * .9 : .35})`;
                ctx.fillText('ONT ' + o.id, o.x + 9, o.y + 3);
            }
        });
        ctx.restore();

        requestAnimationFrame(frame);
    }

    function drawStatic() {
        // Versión sin movimiento: red con algunos enlaces iluminados
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(236,235,230,.08)';
        splitters.forEach(sp => strokePts(sp.trunk.pts));
        onts.forEach(o => strokePts(o.branch.pts));
        ctx.strokeStyle = `rgba(${RED},.5)`;
        onts.filter((_, i) => i % 4 === 0).forEach(o => strokePts(o.route.pts));
        onts.forEach(o => { ctx.fillStyle = `rgba(${GREEN},.7)`; ctx.beginPath(); ctx.arc(o.x, o.y, 3, 0, Math.PI * 2); ctx.fill(); });
    }

    const play = () => { if (!running && !reduced) { running = true; last = performance.now(); requestAnimationFrame(frame); } };
    const pause = () => { running = false; };

    build();
    canvas.classList.add('is-ready');
    if (reduced) drawStatic();

    let visible = true;
    new IntersectionObserver(e => { visible = e[0].isIntersecting; visible && !document.hidden ? play() : pause(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => (document.hidden || !visible ? pause() : play()));

    let rz;
    addEventListener('resize', () => {
        clearTimeout(rz);
        rz = setTimeout(() => { build(); if (reduced) drawStatic(); }, 150);
    });

    const hero = canvas.parentElement;
    hero.addEventListener('pointermove', e => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        mouse.tx = (mouse.x / W - .5) * -18; mouse.ty = (mouse.y / H - .5) * -12;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; mouse.tx = mouse.ty = 0; });
    // Clic en la red: ráfaga de paquetes hacia la ONT más cercana
    hero.addEventListener('pointerdown', e => {
        if (e.target.closest('a, button, .term') || reduced) return;
        const r = canvas.getBoundingClientRect();
        const x = e.clientX - r.left - mouse.ox, y = e.clientY - r.top - mouse.oy;
        let best = onts[0], bd = Infinity;
        onts.forEach(o => { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } });
        for (let i = 0; i < 6; i++) setTimeout(() => spawn(best), i * 70);
    });
})();
