document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  if (navToggle) {
    navToggle.addEventListener("click", () => {
      document.body.classList.toggle("nav-open");
    });
  }

  const path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === path || (path === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  const tripButtons = document.querySelectorAll(".trip-toggle button");
  tripButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tripButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const returnField = document.getElementById("return-field");
      if (returnField) {
        returnField.style.display = btn.dataset.trip === "oneway" ? "none" : "flex";
      }
    });
  });

  function setupAirportAutocomplete(inputId) {
    const input = document.getElementById(inputId);
    if (!input || typeof AIRPORTS === "undefined") return;

    const field = input.closest(".field");
    const list = document.createElement("div");
    list.className = "airport-suggestions";
    field.appendChild(list);
    input.setAttribute("autocomplete", "off");

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
      }[c]));
    }

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        list.innerHTML = "";
        list.classList.remove("open");
        return;
      }
      const matches = AIRPORTS.filter((a) =>
        a.city.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q)
      ).slice(0, 8);

      if (!matches.length) {
        list.innerHTML = '<div class="airport-empty">No airports found</div>';
        list.classList.add("open");
        return;
      }

      list.innerHTML = matches.map((a) => {
        const value = `${a.city}, ${a.country} (${a.code})`;
        return `<button type="button" class="airport-option" data-value="${escapeHtml(value)}">` +
          `<span class="airport-code">${escapeHtml(a.code)}</span>` +
          `<span class="airport-info"><strong>${escapeHtml(a.city)}</strong><small>${escapeHtml(a.country)}</small></span>` +
          `</button>`;
      }).join("");
      list.classList.add("open");
    }

    input.addEventListener("input", () => renderResults(input.value));
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderResults(input.value);
    });

    list.addEventListener("click", (e) => {
      const option = e.target.closest(".airport-option");
      if (!option) return;
      input.value = option.dataset.value;
      list.innerHTML = "";
      list.classList.remove("open");
    });

    document.addEventListener("click", (e) => {
      if (!field.contains(e.target)) {
        list.classList.remove("open");
      }
    });
  }

  setupAirportAutocomplete("from");
  setupAirportAutocomplete("to");

  const searchForm = document.getElementById("flight-search-form");
  if (searchForm) {
    const whatsappNumber = "64228539333";
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const from = document.getElementById("from").value.trim();
      const to = document.getElementById("to").value.trim();
      const depart = document.getElementById("depart").value;
      const returnDate = document.getElementById("return").value;

      let message = "Hi! I'd like to search for a flight";
      if (from && to) message += ` from ${from} to ${to}`;
      if (depart) message += `, departing ${depart}`;
      if (returnDate) message += `, returning ${returnDate}`;
      message += ".";

      window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    });
  }

  const tagButtons = document.querySelectorAll(".tag-btn");
  if (tagButtons.length) {
    const regionHeading = document.getElementById("region-heading");
    tagButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        tagButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const region = btn.dataset.region;
        document.querySelectorAll("[data-region-card]").forEach((card) => {
          card.style.display = region === "all" || card.dataset.regionCard === region ? "" : "none";
        });
        if (regionHeading) {
          if (region === "all") {
            regionHeading.style.display = "none";
          } else {
            regionHeading.textContent = btn.textContent;
            regionHeading.style.display = "";
          }
        }
      });
    });
  }

  document.querySelectorAll(".accordion-item").forEach((item) => {
    const question = item.querySelector(".accordion-question");
    const answer = item.querySelector(".accordion-answer");
    question.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".accordion-item").forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".accordion-answer").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });

  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const whatsappNumber = "64228539333";
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const subject = document.getElementById("subject").value.trim();
      const message = document.getElementById("message").value.trim();
      const status = document.getElementById("contact-status");

      const text = `New contact form message\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`;
      window.location.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;

      if (status) status.textContent = "Opening WhatsApp to send your message...";
    });
  }

  const newsletterForm = document.getElementById("newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = document.getElementById("newsletter-status");
      if (status) status.textContent = "You're subscribed! Watch your inbox for deals.";
      newsletterForm.reset();
    });
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
