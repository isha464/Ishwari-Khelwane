// Ishwari Khelwane – site interactions

// ---------- Mobile menu ----------
const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");

function setMenu(open) {
    navLinks.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
}

menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));

// ---------- Light / dark theme (remembered with localStorage) ----------
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    themeBtn.textContent = theme === "dark" ? "Light" : "Dark";
}

applyTheme(localStorage.getItem("theme") || "light");

themeBtn.addEventListener("click", () => {
    const next = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
});

// ---------- Border under navbar once the page scrolls ----------
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => navbar.classList.toggle("scrolled", window.scrollY > 10));

// ---------- Highlight the nav link for the section on screen ----------
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.querySelectorAll("a").forEach(a => {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
        });
    });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach(s => sectionObserver.observe(s));

// ---------- Gentle fade-in for sections as you scroll ----------
const fadeObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll(".section, .numbers, .contact").forEach(el => {
    el.classList.add("fade");
    fadeObserver.observe(el);
});

// ---------- Count up the highlight numbers once ----------
function countUp(el) {
    const target = parseFloat(el.dataset.target);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const start = performance.now();
    const duration = 1200;

    function step(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const countObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                countUp(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.8 });
    document.querySelectorAll(".count").forEach(el => countObserver.observe(el));
}

// ---------- Filter the competition cards ----------
const filterButtons = document.querySelectorAll(".filter-btn");
const rows = document.querySelectorAll(".comp[data-category]");

filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;
        rows.forEach(row => row.classList.toggle("hidden", filter !== "all" && row.dataset.category !== filter));
    });
});

// ---------- Contact form: validate, then open the visitor's email app ----------
const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

form.addEventListener("submit", event => {
    event.preventDefault();
    let valid = true;

    [form.name, form.email, form.message].forEach(field => {
        const value = field.value.trim();
        const ok = value !== "" && (field.type !== "email" || /^\S+@\S+\.\S+$/.test(value));
        field.classList.toggle("invalid", !ok);
        if (!ok) valid = false;
    });

    if (!valid) {
        statusEl.textContent = "Please fill in all three fields with a valid email.";
        statusEl.className = "form-status error";
        return;
    }

    // GitHub Pages has no server, so the message goes through the visitor's own email app
    const name = form.name.value.trim();
    const subject = encodeURIComponent("Hello from " + name);
    const body = encodeURIComponent(form.message.value.trim() + "\n\n" + name + " (" + form.email.value.trim() + ")");
    window.location.href = "mailto:ishwari.khelwane25@iimb.ac.in?subject=" + subject + "&body=" + body;

    statusEl.textContent = "Thanks, " + name + ". Your email app should open with the message ready.";
    statusEl.className = "form-status success";
    form.reset();
});

// ---------- Marquee: copy the items once so the loop scrolls without a gap ----------
const track = document.getElementById("marquee-track");
track.innerHTML += track.innerHTML;

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();
