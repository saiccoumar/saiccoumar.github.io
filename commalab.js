// Fetches and parses the publication list from an al-folio member page
// (e.g. https://commalab.org/members/sai/). Only text and http(s) URLs are
// taken from the page; none of its HTML is inserted into this site.
window.CommaLab = (function () {
    const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

    const safeUrl = (href, base) => {
        if (!href) return null;
        try {
            const u = new URL(href, base);
            return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
        } catch (e) {
            return null;
        }
    };

    const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test((c || "").trim()) ? c.trim() : null);

    function parsePub(li, source, year) {
        const title = text(li.querySelector(".title"));
        if (!title) return null;

        const authors = [];
        const authorEl = li.querySelector(".author");
        if (authorEl) {
            authorEl.querySelectorAll("a").forEach((a) => {
                authors.push({ name: text(a), url: safeUrl(a.getAttribute("href"), source) });
            });
            if (!authors.length) {
                text(authorEl)
                    .split(/,\s*|\s+and\s+/)
                    .map((n) => n.replace(/^and\s+/, "").trim())
                    .filter(Boolean)
                    .forEach((name) => authors.push({ name, url: null }));
            }
        }

        const badgeEl = li.querySelector("abbr.badge");
        const img = li.querySelector("figure img");
        const links = [];
        li.querySelectorAll(".links a[href]").forEach((a) => {
            const url = safeUrl(a.getAttribute("href"), source);
            const label = text(a);
            if (url && label) links.push({ label, url });
        });
        const bib = li.querySelector(".bibtex.hidden code, .bibtex.hidden pre");

        return {
            year,
            title,
            authors,
            badge: text(badgeEl),
            badgeColor: safeColor(badgeEl && badgeEl.style.backgroundColor && rgbToHex(badgeEl.style.backgroundColor)),
            venue: Array.from(li.querySelectorAll(".periodical")).map(text).filter(Boolean).join(" · "),
            abstract: text(li.querySelector(".abstract.hidden")),
            bibtex: bib ? bib.textContent.trim() : "",
            image: img ? safeUrl(img.getAttribute("src"), source) : null,
            links,
        };
    }

    function rgbToHex(c) {
        if (c.startsWith("#")) return c;
        const m = c.match(/\d+/g);
        return m ? "#" + m.slice(0, 3).map((n) => (+n).toString(16).padStart(2, "0")).join("") : null;
    }

    // Returns publications newest first: [{year, title, authors, badge, ...}]
    function fetchPublications(source) {
        return fetch(source, { mode: "cors" })
            .then((r) => {
                if (!r.ok) throw new Error("HTTP " + r.status);
                return r.text();
            })
            .then((html) => {
                const doc = new DOMParser().parseFromString(html, "text/html");
                const pubs = [];
                let year = "";
                const root = doc.querySelector(".publications");
                if (!root) throw new Error("no publications section");
                root.querySelectorAll("h2.bibliography, ol.bibliography > li").forEach((node) => {
                    if (node.tagName === "H2") year = text(node);
                    else {
                        const p = parsePub(node, source, year);
                        if (p) pubs.push(p);
                    }
                });
                if (!pubs.length) throw new Error("no publications found");
                return pubs;
            });
    }

    function el(tag, cls, content) {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (content) e.textContent = content;
        return e;
    }

    function link(label, url) {
        const a = el("a", null, label);
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener";
        return a;
    }

    return { fetchPublications, el, link };
})();
