document.addEventListener("DOMContentLoaded", async () => {
  // Mobile menu toggle
  const toggleBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
  }

  // Load page-specific JSON data
  const pageDataFile = document.body.getAttribute("data-cms-source");
  if (!pageDataFile) return;

  try {
    const response = await fetch(pageDataFile);
    const data = await response.json();

    // Populate simple text & image fields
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

    // Populate features list on Homepages
    const featureList = document.querySelector("[data-cms-list='features']");
    if (featureList && Array.isArray(data.features)) {
      featureList.innerHTML = data.features
        .map(item => `<li>${item}</li>`)
        .join("");
    }

    // Populate Room & Rate cards on Rooms/Rates pages
    const roomsContainer = document.querySelector("[data-cms-rooms]");
    if (roomsContainer && Array.isArray(data.rooms)) {
      const lang = roomsContainer.getAttribute("data-lang") || "fr";
      const perNightLabel = lang === "en" ? "/ night" : "/ nuit";
      const guestsLabel = lang === "en" ? "Capacity:" : "Capacité :";
      const bookLabel = lang === "en" ? "Inquire / Book" : "Réserver / Demander";
      const contactHref = lang === "en" ? "contact.html" : "contact.html";

      roomsContainer.innerHTML = data.rooms
        .map(room => {
          const desc = lang === "en" ? room.desc_en : room.desc_fr;
          const imgSrc = room.photo || (lang === "en" ? "../images/room-default.jpg" : "images/room-default.jpg");
          return `
            <article class="card">
              <img src="${imgSrc}" alt="${room.name}">
              <h3>${room.name}</h3>
              <p style="color: var(--accent-gold); font-weight: 600; margin-bottom: 0.5rem;">
                ${guestsLabel} ${room.capacity} &bull; ${room.price_eur} € ${perNightLabel}
              </p>
              <p style="margin-bottom: 1.25rem;">${desc}</p>
              <a href="${contactHref}" class="btn">${bookLabel}</a>
            </article>
          `;
        })
        .join("");
    }
  } catch (err) {
    console.error("CMS loading error:", err);
  }
});
        
