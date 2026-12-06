// Ang path sa JSON file kung asa naa ang tanan nimong content
const DATA_URL = "data/portfolio.json";

// Shortcut para sa document.querySelector, aron mubo ra ang isulat
const $ = (selector) => document.querySelector(selector);

// Helper: naghimo og HTML element, mutakda sa attributes, ug mudugang sa sulod niini
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value; // text ra, dili HTML, aron luwas
    else node.setAttribute(key, value);
  }
  kids.flat().forEach((kid) => node.append(kid));
  return node;
}

// Helper: naghimo og link nga mo-abri sa bag-ong tab
function externalLink(className, text, url) {
  return el("a", {
    class: className,
    href: url,
    target: "_blank",
    rel: "noopener noreferrer", // luwas nga setting para sa mga link padulong sa laing site
    text: text
  });
}

/* ---------- Rendering: ang tanan nga content gikan sa JSON ---------- */

// hero: litrato, ngalan, title, tagline, ug button
function renderHero(person) {
  $("#hero-content").append(
    el("div", { class: "hero-photo" },
      el("img", { src: person.profileImage, alt: person.profileAlt })
    ),
    el("div", { class: "hero-text" },
      el("h1", { text: person.name }),
      el("p", { class: "role", text: person.title }),
      el("p", { class: "tagline", text: person.tagline }),
      el("a", { class: "btn", href: person.ctaLink, text: person.ctaText })
    )
  );
}

// About section: tulo ka paragraph ug ang mga interest
function renderAbout(about) {
  const box = $("#about-content");
  [about.introduction, about.background, about.goals].forEach((paragraph) => {
    box.append(el("p", { text: paragraph }));
  });
  box.append(
    el("ul", { class: "tags", "aria-label": "Interests" },
      about.interests.map((interest) => el("li", { text: interest }))
    )
  );
}

// skills: usa ka card kada category (map = loop)
function renderSkills(skills) {
  $("#skills-list").append(
    ...skills.map((group) =>
      el("article", { class: "card" },
        el("h3", { text: group.category }),
        el("ul", { class: "tags" },
          group.items.map((item) => el("li", { text: item }))
        )
      )
    )
  );
}

// ang mga project card gikan sa projects array
function renderProjects(projects) {
  const grid = $("#projects-grid");
  projects.forEach((project) => {
    const card = el("article", { class: "project" },
      el("img", { src: project.image, alt: project.imageAlt || project.title, loading: "lazy" }),
      el("div", { class: "project-body" },
        el("h3", { text: project.title }),
        el("p", { text: project.description }),
        el("ul", { class: "tags", "aria-label": "Technologies" },
          project.technologies.map((tech) => el("li", { text: tech }))
        ),
        externalLink("btn", "View project", project.link)
      )
    );
    // Gitipigan ang technologies sa card aron magamit sa filter
    card.dataset.tech = project.technologies.join("|");
    grid.append(card);
  });
  // Human mahimo ang mga card, i-setup na ang filter buttons
  setupFilter(projects);
}

// education: usa ka block kada school
function renderEducation(records) {
  $("#education-list").append(
    ...records.map((record) =>
      el("article", { class: "edu" },
        el("h3", { text: record.institution }),
        el("p", { text: record.program }),
        el("p", { class: "years", text: record.years }),
        el("p", { text: record.description })
      )
    )
  );
}

// contact: email ug usa ka button kada social link
function renderContact(person, links) {
  $("#contact-links").append(
    el("a", { class: "btn", href: "mailto:" + person.email, text: person.email }),
    ...links.map((link) => externalLink("btn", link.name, link.url))
  );
}

// footer: copyright nga naay ngalan ug tuig nga automatic
function renderFooter(person) {
  const year = new Date().getFullYear();
  $("#footer-content").append(
    el("p", { text: "\u00A9 " + year + " " + person.name + ". All rights reserved." })
  );
}

/* ---------- Mga interactive nga feature ---------- */

// Feature 1: mobile menu (mo-abli ug mo-sirado ang mga link sa gagmay nga screen)
function setupMenu() {
  const button = $("#menu-btn");
  const links = $("#nav-links");

  // Kung i-click ang Menu button, i-on o i-off ang class nga "open"
  button.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  // Kung naay link nga gi-click, isira ang menu
  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      links.classList.remove("open");
      button.setAttribute("aria-expanded", "false");
    }
  });
}

// Feature 2: dark / light theme toggle
function setupTheme() {
  const button = $("#theme-btn");

  // Ilisan ang theme ug ang text sa button
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }

  // Tan-awa kung naay gitipigan nga theme sa browser
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (error) {
    // Kung gi-block ang storage, gamiton ra ang default nga theme
  }
  applyTheme(saved === "light" ? "light" : "dark");

  // Kung i-click ang button, ilisan sa kaatbang nga theme ug tipigi
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (error) {
      // Dili problema: mausab gihapon ang theme, dili lang matandaan
    }
  });
}

// Feature 3: project filter sumala sa technology (ang mga button gikan sa JSON)
function setupFilter(projects) {
  const bar = $("#filters");
  const cards = document.querySelectorAll("#projects-grid .project");
  // Kuhaon ang tanang technology, walay doble, ug butangan og "All" sa una
  const technologies = ["All", ...new Set(projects.flatMap((p) => p.technologies))];

  technologies.forEach((tech) => {
    const button = el("button", {
      type: "button",
      "aria-pressed": tech === "All" ? "true" : "false",
      text: tech
    });
    button.addEventListener("click", () => {
      // I-highlight ang napili nga button
      bar.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", String(b === button));
      });
      // Itago ang mga card nga dili motabok sa napili nga technology
      cards.forEach((card) => {
        card.hidden = !(tech === "All" || card.dataset.tech.split("|").includes(tech));
      });
    });
    bar.append(button);
  });
}

// Feature 4: back-to-top button
function setupBackToTop() {
  const button = $("#to-top");
  // Ipakita ang button kung nakahilis na og 400 pixels paubos
  window.addEventListener("scroll", () => {
    button.hidden = window.scrollY < 400;
  });
  // Kung i-click, mobalik sa pinakataas
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0 });
  });
}

// Feature 5: i-highlight ang nav link sa section nga imong gitan-aw
function setupActiveNav() {
  const links = [...document.querySelectorAll("#nav-links a")];
  const sections = links.map((link) => document.querySelector(link.getAttribute("href")));

  // Ang observer maghulat kung asa nga section ang makita sa screen
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((link) => link.removeAttribute("aria-current"));
        const active = links[sections.indexOf(entry.target)];
        if (active) active.setAttribute("aria-current", "true");
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sections.forEach((section) => {
    if (section) observer.observe(section);
  });
}

/* ---------- Kuhaon ang JSON ug buhaton ang page ---------- */

async function loadPortfolio() {
  try {
    // Kuhaon ang JSON file gamit ang fetch()
    const response = await fetch(DATA_URL);
    // Susiha kung malampuson ang pagkuha, kung dili, ihatag ang error
    if (!response.ok) {
      throw new Error("HTTP " + response.status + " while loading " + DATA_URL);
    }
    // Himuon nga JavaScript object ang sulod sa JSON
    const data = await response.json();

    document.title = data.personalInfo.name + " | Portfolio";
    $("#brand").textContent = data.personalInfo.name;
    renderHero(data.personalInfo);
    renderAbout(data.personalInfo.about);
    renderSkills(data.skills);
    renderProjects(data.projects);
    renderEducation(data.education);
    renderContact(data.personalInfo, data.socialLinks);
    renderFooter(data.personalInfo);

    // Itago ang "Loading..." ug ipakita ang main content
    $("#status").hidden = true;
    $("#main").hidden = false;
  } catch (error) {
    // Kung naay sayop, ipakita ang pula nga mensahe imbes nga mag-crash ang page
    console.error(error);
    $("#status").hidden = true;
    const box = $("#error");
    box.hidden = false;
    box.textContent =
      "The portfolio could not be loaded (" + error.message +
      "). Check that data/portfolio.json exists and is valid, then refresh the page.";
  }
}

// Sugdi ang tanan kung ma-load ang page
setupMenu();
setupTheme();
setupBackToTop();
setupActiveNav();
loadPortfolio();