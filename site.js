// Shared site UI. A numbered folder determines the current day.
(() => {
    const app = document.querySelector("#app");
    const isHome = document.body.dataset.page === "home";
    const root = isHome ? "./" : "../";
    const projects = [...PROJECTS].sort((a, b) => a.day - b.day);
    const dayMap = new Map(projects.map(p => [p.day, p]));
    const dayPath = n => root + n + "/";
    const pad = n => String(n).padStart(2, "0");
    const make = (tag, cls, content) => {
        const el = document.createElement(tag);
        if (cls) el.className = cls;
        if (content !== undefined) el.textContent = content;
        return el;
    };
    const link = (label, href, cls) => {
        const a = make("a", cls, label);
        a.href = href;
        return a;
    };

    const header = make("header", "site-header");
    const brand = link(SITE.title + " " + SITE.year, root, "brand");
    header.append(brand, link(SITE.artist, root, "artist"));
    app.append(header);

    const footer = make("footer", "site-footer");
    const socialNav = make("nav", "socials");
    socialNav.setAttribute("aria-label", "Social links");
    for (const [label, href] of Object.entries(SITE.socials)) {
        if (!href) continue; 
        const a = link(label, href);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        socialNav.append(a);
    }
    footer.append(make("span", "", "© " + SITE.year + " " + SITE.artist));
    if (socialNav.childNodes.length) footer.append(socialNav);

    if (isHome) {
        document.title = SITE.title + " " + SITE.year + " — " + SITE.artist;
        const main = make("main", "home");
        const intro = make("section", "intro");
        intro.append(
            make("h1", "", "A month of generative art."),
            make("p", "subhead", "31 days of creative coding experiments."),
        );
        const gallery = make("section", "gallery");
        gallery.setAttribute("aria-label", "Daily sketches");
        for (let day = 1; day <= 31; day++) {
            const project = dayMap.get(day);
            const card = project
                ? link("", dayPath(day), "day-card published")
                : make("div", "day-card pending");

            const visual = make("div", "card-visual");
            if (project?.thumbnail) {
                const img = make("img");
                img.src = root + project.thumbnail;
                img.alt = "";
                img.loading = "lazy";
                img.addEventListener("error", () => img.remove());
                visual.append(img);
            }
            visual.append(make("span", "day-number", pad(day)));
            card.append(visual);
            const meta = make("div", "card-meta");
            meta.append(make("h2", "", project?.title || "Not yet published"));
            if (project) meta.append(make("p", "", project.theme));
            card.append(meta);
            gallery.append(card);
        }
        main.append(intro, gallery);
        app.append(main, footer);
        return;
    }

    // Handles /1/, /1/index.html and local file:// paths.
    const folder = location.pathname
        .replace(/\/index\.html$/i, "")
        .replace(/\/$/, "")
        .split("/").pop();
    const day = Number(folder);
    const project = dayMap.get(day);
    const main = make("main", "project-page");
    const nav = make("nav", "project-nav");
    nav.setAttribute("aria-label", "Sketch navigation");
    const i = projects.findIndex(p => p.day === day);
    const previous = i > 0 ? projects[i - 1] : null;
    const next = i >= 0 && i < projects.length - 1 ? projects[i + 1] : null;

    nav.append(link("← Gallery", root, "nav-link"));
    const dayNav = make("div", "day-nav");
    function step(item, label) {
        return item ? link(label, dayPath(item.day), "nav-link")
                    : make("span", "nav-link disabled", label);
    }
    dayNav.append(step(previous, "← Prev"));
    const select = make("select", "day-select");
    select.setAttribute("aria-label", "Select a sketch");
    if (!project) {
        const opt = make("option", "", "Choose a day");
        opt.value = "";
        opt.disabled = true;
        opt.selected = true;
        select.append(opt);
    }
    projects.forEach(p => {
        const opt = make("option", "", "Day " + pad(p.day) + " — " + p.title);
        opt.value = String(p.day);
        opt.selected = p.day === day;
        select.append(opt);
    });
    select.addEventListener("change", () => {
        if (select.value) location.href = dayPath(select.value);
    });
    dayNav.append(select, step(next, "Next →"));
    nav.append(dayNav);

    const heading = make("header", "sketch-heading");
    const title = project?.title || "Untitled sketch";
    heading.append(
        make("p", "eyebrow", "DAY " + (Number.isFinite(day) ? pad(day) : "—")),
        make("h1", "", title),
        make("p", "theme", project ? project.theme : "Add this day to projects.js."),
    );
    document.title = title + " — " + SITE.title + " " + SITE.year;
    const art = make("section", "artwork");
    art.setAttribute("aria-label", "Generative artwork");
    const sketch = make("div", "sketch");
    sketch.id = "sketch";
    art.append(sketch);

    const about = make("button", "about-button", "About this sketch +");
    about.type = "button";
    about.setAttribute("aria-controls", "writeup-panel");
    about.setAttribute("aria-haspopup", "dialog");
    const panel = make("dialog", "writeup-panel");
    panel.id = "writeup-panel";
    panel.setAttribute("aria-labelledby", "writeup-title");
    const panelTop = make("div", "panel-top");
    const panelTitle = make("h2", "", "About this sketch");
    panelTitle.id = "writeup-title";
    const close = make("button", "close-button", "Close ×");
    close.type = "button";
    panelTop.append(panelTitle, close);
    const writeup = make("article", "writeup");
    const template = document.querySelector("#writeup");
    if (template) writeup.append(template.content.cloneNode(true));
    panel.append(panelTop, make("p", "eyebrow", "DAY " + pad(day) + " - " + title), writeup);
    about.addEventListener("click", () => panel.showModal());
    close.addEventListener("click", () => panel.close());
    panel.addEventListener("click", event => {
        if (event.target !== panel) return;
        const r = panel.getBoundingClientRect();
        if (event.clientX < r.left || event.clientX > r.right ||
            event.clientY < r.top || event.clientY > r.bottom) panel.close();
    });

    main.append(nav, heading, art, about, panel);
    app.append(main, footer);

    // If the p5 CDN cannot load, give viewers useful feedback rather than a blank page.
    window.addEventListener("load", () => {
        if (typeof window.p5 === "undefined" && !sketch.children.length) {
            const message = make("p", "load-message", "The sketch library could not load.");
            sketch.append(message);
            if (project?.thumbnail) {
                const img = make("img", "fallback-preview");
                img.src = root + project.thumbnail;
                img.alt = "Still preview of " + title;
                sketch.prepend(img);
            }
        }
    });
})();
