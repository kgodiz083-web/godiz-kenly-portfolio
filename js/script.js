const DATA_URL = "data/portfolio.json";
const $ = (selector) => document.querySelector(selector);

// Helper: create an element, set its attributes, and add children
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  kids.flat().forEach((kid) => node.append(kid));
  return node;
}

function externalLink(className, text, url) {
  return el("a", {
    class: className,
    href: url,
    target: "_blank",
    rel: "noopener noreferrer",
    text: text
  });
}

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
    card.dataset.tech = project.technologies.join("|");
    grid.append(card);
  });
}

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

function renderContact(person, links) {
  $("#contact-links").append(
    el("a", { class: "btn", href: "mailto:" + person.email, text: person.email }),
    ...links.map((link) => externalLink("btn", link.name, link.url))
  );
}

function renderFooter(person) {
  const year = new Date().getFullYear();
  $("#footer-content").append(
    el("p", { text: "\u00A9 " + year + " " + person.name + ". All rights reserved." })
  );
}

function setupTheme() {
  const button = $("#theme-btn");

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
  }

  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (error) {
    // Storage can be blocked, so the page simply uses the default theme
  }
  applyTheme(saved === "light" ? "light" : "dark");

  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (error) {
      // Ignore: the theme still changes, it just won't be remembered
    }
  });
}

async function loadPortfolio() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error("HTTP " + response.status + " while loading " + DATA_URL);
    }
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

    $("#status").hidden = true;
    $("#main").hidden = false;
  } catch (error) {
    console.error(error);
    $("#status").hidden = true;
    const box = $("#error");
    box.hidden = false;
    box.textContent =
      "The portfolio could not be loaded (" + error.message +
      "). Check that data/portfolio.json exists and is valid, then refresh the page.";
  }
}

setupTheme();
loadPortfolio();