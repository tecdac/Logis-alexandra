document.addEventListener("DOMContentLoaded", async () => {
  const isEnglish = window.location.pathname.includes("/en/");
  const basePath = isEnglish ? "../includes/" : "includes/";
  const suffix = isEnglish ? "-en.html" : "-fr.html";

  // 1. Load Shared Header & Footer
  const headerSlot = document.getElementById("site-header");
  const footerSlot = document.getElementById("site-footer");

  if (headerSlot) {
    const res = await fetch(`${basePath}header${suffix}`);
    if (res.ok) headerSlot.innerHTML = await res.text();
  }
  if (footerSlot) {
    const res = await fetch(`${basePath}footer${suffix}`);
    if (res.ok) footerSlot.innerHTML = await res.text();
  }

  // Highlight active link & map FR | EN toggle to matching page
  const pageMap = {
    "index.html": "index.html",
    "chambres-tarifs.html": "rooms-rates.html",
    "rooms-rates.html": "chambres-tarifs.html",
    "groupes.html": "groups.html",
    "groups.html": "groupes.html",
    "tourisme.html": "tourism.html",
    "tourism.html": "tourisme.html",
    "contact.html": "contact.html"
  };

  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(link => {
    if (link.classList.contains("lang-switch")) {
      const target = pageMap[currentFile] || "index.html";
      link.href = isEnglish ? `../${target}` : `en/${target}`;
    } else if (link.getAttribute("href") === currentFile && !link.classList.contains("btn")) {
      link.classList.add("active");
    }
  });

  // Mobile menu toggle (wired after header loads)
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // 2. Load page-specific JSON data from Pages CMS
  const pageDataFile = document.body.getAttribute("data-cms-source");
  if (!pageDataFile) return;

  try {
    const response = await fetch(pageDataFile);
    const data = await response.json();

    document.querySelectorAll("[data-cms]").forEach(el => {
      const key = el.getAttribute("data-cms");
      if (data[key] !== undefined) {
        if (el.tagName === "IMG") {
          el.src = data[key];
        } else if (el.hasAttribute("data-cms-bg")) {
          el.style.backgroundImage = `linear-gradient(rgba(38, 56, 73, 0.58), rgba(38, 56, 73, 0.58)), url('${data[key]}')`;
        } else {
          el.textContent = data[key];
        }
      }
    });

    const featureList = document.querySelector("[data-cms-list='features']");
    if (featureList && Array.isArray(data.features)) {
      featureList.innerHTML = data.features
        .map(item => `<li>${item}</li>`)
        .join("");
    }

    const roomsContainer = document.querySelector("[data-cms-rooms]");
    if (roomsContainer && Array.isArray(data.rooms)) {
      const lang = roomsContainer.getAttribute("data-lang") || "fr";
      const perNightLabel = lang === "en" ? "/ night" : "/ nuit";
      const guestsLabel = lang === "en" ? "Capacity:" : "Capacité :";
      const bookLabel = lang === "en" ? "Inquire / Book" : "Réserver / Demander";

      roomsContainer.innerHTML = data.rooms
        .map(room => {
          const desc = lang === "en" ? room.desc_en : room.desc_fr;
          const imgSrc = room.photo || (lang === "en" ? "../images/IMG-0484_JPG.avif" : "images/IMG-0484_JPG.avif");
          return `
            <article class="card">
              <img src="${imgSrc}" alt="${room.name}">
              <h3>${room.name}</h3>
              <p style="color: var(--accent-gold); font-weight: 600; margin-bottom: 0.5rem;">
                ${guestsLabel} ${room.capacity} &bull; ${room.price_eur} € ${perNightLabel}
              </p>
              <p style="margin-bottom: 1.25rem;">${desc}</p>
              <a href="contact.html" class="btn">${bookLabel}</a>
            </article>
          `;
        })
        .join("");
    }
  } catch (err) {
    console.error("CMS loading error:", err);
  }
});


  
       
            
