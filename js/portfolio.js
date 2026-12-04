(function () {
  "use strict";

  var THEME_KEY = "portfolio-theme";

  function resolveRootPrefix() {
    var scriptEl = document.currentScript;
    if (!scriptEl) {
      var scripts = document.getElementsByTagName("script");
      for (var i = 0; i < scripts.length; i++) {
        var srcAttr = scripts[i].getAttribute("src") || "";
        if (srcAttr.indexOf("portfolio.js") !== -1) {
          scriptEl = scripts[i];
          break;
        }
      }
    }
    if (scriptEl) {
      var src = scriptEl.getAttribute("src") || "";
      var idx = src.indexOf("js/portfolio.js");
      if (idx !== -1) {
        return src.slice(0, idx);
      }
    }
    return "./";
  }

  var ROOT_PREFIX = resolveRootPrefix();

  function readStoredTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved === "dark";

      // Migrasi dari kunci tema lama bila ada
      var legacyMode = localStorage.getItem("mode");
      if (legacyMode === "gelap" || legacyMode === "terang") {
        var isDarkMode = legacyMode === "gelap";
        localStorage.setItem(THEME_KEY, isDarkMode ? "dark" : "light");
        return isDarkMode;
      }

      var legacyTheme = localStorage.getItem("theme");
      if (legacyTheme === "dark" || legacyTheme === "light") {
        localStorage.setItem(THEME_KEY, legacyTheme);
        return legacyTheme === "dark";
      }
    } catch (e) {}
    return false;
  }

  function saveStoredTheme(isDark) {
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch (e) {}
  }

  function initThemeToggle() {
    var buttons = document.querySelectorAll("#themeToggle, #btnMode, #themeBtn, .theme-btn");

    function applyTheme(isDark) {
      document.body.classList.toggle("dark", isDark);
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", isDark ? "true" : "false");
        btn.title = isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap";
      });
    }

    applyTheme(readStoredTheme());

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextDark = !document.body.classList.contains("dark");
        applyTheme(nextDark);
        saveStoredTheme(nextDark);
      });
    });
  }

  function initSearch() {
    var routes = [
      { keywords: ["home", "beranda", "utama", "intro"], path: "index.html", hash: "#home" },
      { keywords: ["about", "tentang", "biodata", "profil", "profile", "leandro", "leo", "nayla"], path: "index.html", hash: "#about" },
      { keywords: ["skill", "skills", "kemampuan", "keahlian", "creativity", "teamwork"], path: "index.html", hash: "#skills" },
      { keywords: ["kontak", "contact", "email", "instagram", "tiktok", "whatsapp", "wa"], path: "index.html", hash: "#kontak" },
      { keywords: ["projek", "project", "projects", "karya"], path: "pages/projek.html", hash: "" },
      { keywords: ["jurnal", "pkl", "harian"], path: "pages/projek/jurnal.html", hash: "" },
      { keywords: ["nexora"], path: "pages/projek/nexora.html", hash: "" },
      { keywords: ["latihan", "html"], path: "pages/projek/latihan.html", hash: "" },
      { keywords: ["kuis", "quiz"], path: "pages/projek/kuis.html", hash: "" }
    ];

    function runSearch(rawQuery) {
      var query = (rawQuery || "").trim().toLowerCase();
      if (!query) return;

      for (var i = 0; i < routes.length; i++) {
        var matched = routes[i].keywords.some(function (kw) {
          return query.indexOf(kw) !== -1 || kw.indexOf(query) !== -1;
        });
        if (matched) {
          var route = routes[i];
          var isOnLanding = !!document.querySelector(".landing-main");

          if (route.hash && isOnLanding) {
            var targetEl = document.querySelector(route.hash);
            if (targetEl) {
              targetEl.scrollIntoView({ behavior: "smooth" });
              return;
            }
          }

          var currentPath = window.location.pathname.replace(/\\/g, "/");
          if (currentPath.slice(-route.path.length) !== route.path || route.hash) {
            window.location.href = ROOT_PREFIX + route.path + route.hash;
            return;
          }
        }
      }

      if (typeof window.find === "function") {
        window.find(query);
      }
    }

    var searchContainers = document.querySelectorAll(".search-box, .search");
    searchContainers.forEach(function (container) {
      var input = container.querySelector("input");
      if (!input) return;

      if (container.tagName === "FORM") {
        container.addEventListener("submit", function (e) {
          e.preventDefault();
          runSearch(input.value);
        });
      } else {
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") {
            e.preventDefault();
            runSearch(input.value);
          }
        });
      }

      var btn = container.querySelector("button");
      if (btn && btn.type !== "submit") {
        btn.addEventListener("click", function () {
          runSearch(input.value);
        });
      }
    });
  }

  function initMobileMenu() {
    var navbars = document.querySelectorAll(".navbar");
    navbars.forEach(function (navbar) {
      var toggle = navbar.querySelector(".menu-toggle");
      if (!toggle) return;

      function setOpen(isOpen) {
        navbar.classList.toggle("menu-open", isOpen);
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        toggle.setAttribute(
          "aria-label",
          isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
        );
      }

      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(!navbar.classList.contains("menu-open"));
      });

      navbar.querySelectorAll("nav a").forEach(function (link) {
        link.addEventListener("click", function () {
          setOpen(false);
        });
      });

      document.addEventListener("click", function (e) {
        if (navbar.classList.contains("menu-open") && !navbar.contains(e.target)) {
          setOpen(false);
        }
      });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && navbar.classList.contains("menu-open")) {
          setOpen(false);
          toggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 768 && navbar.classList.contains("menu-open")) {
          setOpen(false);
        }
      });
    });
  }

  function initScrollSpy() {
    var landingMain = document.querySelector(".landing-main");
    if (!landingMain) return;

    var navLinks = Array.prototype.slice.call(
      document.querySelectorAll('.nav-links a[href^="#"]')
    );
    if (!navLinks.length) return;

    var sections = navLinks
      .map(function (link) {
        var el = document.querySelector(link.getAttribute("href"));
        return el ? { id: link.getAttribute("href"), el: el, link: link } : null;
      })
      .filter(Boolean);

    function setActive(targetId) {
      navLinks.forEach(function (link) {
        var active = link.getAttribute("href") === targetId;
        link.classList.toggle("active", active);
        if (active) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function onScroll() {
      var scrollPos = window.scrollY + 180;
      var current = sections[0].id;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].el.offsetTop <= scrollPos) {
          current = sections[i].id;
        }
      }
      setActive(current);
    }

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setActive(link.getAttribute("href"));
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  initThemeToggle();
  initSearch();
  initMobileMenu();
  initScrollSpy();
})();
