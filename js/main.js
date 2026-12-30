// jQuery-dependent code - wrapped in document ready to ensure DOM elements exist
$(document).ready(function () {
  function toggleSelected(e) {
    var t = $(this);
    $(".a, .b, .c").each(function (e, s) {
      t.queue(function (e) { $(s).addClass("selected"), e() }).delay(1e3).queue(function (e) { $(s).removeClass("selected"), e() })
    }), t.queue(toggleSelected), e()
  }

  // Throttled scroll handler to reduce forced reflows
  var scrollTimeout;
  $(window).scroll(function () {
    if (scrollTimeout) return;
    scrollTimeout = requestAnimationFrame(function () {
      var header = $("header");
      if (header.length) {
        var scrollTop = $(window).scrollTop();
        if (scrollTop >= 300) {
          header.addClass("fixed-header");
        } else {
          header.removeClass("fixed-header");
        }
      }
      scrollTimeout = null;
    });
  });

 $(".close_call_btn_caller").click(function () { $(".modal_caller").removeClass("active") });
  $(".btn_caller").click(function (e) {
    if (window.matchMedia('(max-width: 768px)').matches) {
      e.preventDefault();
      e.stopPropagation();
      window.location.href = 'tel:+919963571616';
      return;
    }
    $(".modal_caller").addClass("active");
  });

  
  // Mobile drawer: keep the .has-mega-menu parent <li> in sync with the
  // mega-menu's open state so the arrow CSS (.has-mega-menu.open .ai-arrow) flips.
  // Per-page inline scripts already toggle mega-menu display; we just mirror it.
  $(document).on('click', '.has-mega-menu > a.ai-programs-link', function () {
    if (window.innerWidth <= 991) {
      $(this).closest('.has-mega-menu').toggleClass('open');
    }
  });
  // Clone the existing Book Demo CTA into the drawer once so mobile users
  // don't have to close the drawer to reach it.
  if (!$('.main-nav .bookdemo').length) {
    var $bd = $('.nav-inner > .bookdemo').first().clone(true);
    if ($bd.length) $('.main-nav').append($bd);
  }

  // Programs section track filter (index.html)
  var trackChips = document.querySelectorAll(".tracks .track-chip");
  var progGrid = document.querySelector(".prog-grid");
  if (trackChips.length && progGrid) {
    var progCards = progGrid.querySelectorAll(".prog-card");
    Array.prototype.forEach.call(trackChips, function (chip) {
      chip.setAttribute("aria-pressed", String(chip.classList.contains("active")));
      chip.addEventListener("click", function () {
        var filter = chip.getAttribute("data-filter") || "all";
        Array.prototype.forEach.call(trackChips, function (c) { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("active");
        chip.setAttribute("aria-pressed", "true");
        Array.prototype.forEach.call(progCards, function (card) {
          if (filter === "all" || card.classList.contains("t-" + filter)) {
            card.classList.remove("is-hidden");
          } else {
            card.classList.add("is-hidden");
          }
        });
      });
    });
  }

  // Use delegated modal handling so dynamically injected header/footer CTAs always work.
  $(document)
    .off("click.edifynuvaModal", '[data-toggle="modal"]')
    .on("click.edifynuvaModal", '[data-toggle="modal"]', function (event) {
      var target = $(this).attr("data-target") || $(this).attr("href");
      if (!target || target === "#") return;
      event.preventDefault();
      var $targetModal = $(target);
      if (!$targetModal.length || typeof $targetModal.modal !== "function") return;
      if ($targetModal.parent()[0] !== document.body) {
        $targetModal.appendTo("body");
      }
      $targetModal.modal("show");
    });

  // Prevent backdrop-only state by ensuring opened modals are attached to body.
  $(document)
    .off("show.bs.modal.edifynuvaModal", ".modal")
    .on("show.bs.modal.edifynuvaModal", ".modal", function () {
      if (this.parentNode !== document.body) {
        document.body.appendChild(this);
      }
    });

  // Mobile nav: menu.css uses .open on nav items; Bootstrap 4 uses .show on .dropdown-menu — keep them in sync for touch.
  $(document)
    .off("show.bs.dropdown.deNavOpen hide.bs.dropdown.deNavOpen", ".header .nav-item")
    .on("show.bs.dropdown.deNavOpen", ".header .nav-item", function () {
      $(this).addClass("open");
    })
    .on("hide.bs.dropdown.deNavOpen", ".header .nav-item", function () {
      $(this).removeClass("open");
    });

  // Standardize contact content across all .content_caller blocks
  var $contentCallers = $(".content_caller");
  if ($contentCallers.length) {
    var indiaFlagSvg = '<svg class="caller-flag" viewBox="0 0 9 6" aria-hidden="true" focusable="false"><rect width="9" height="2" y="0" fill="#FF9933"/><rect width="9" height="2" y="2" fill="#FFFFFF"/><rect width="9" height="2" y="4" fill="#138808"/><circle cx="4.5" cy="3" r=".55" fill="none" stroke="#000080" stroke-width=".09"/></svg>';
    var usFlagSvg = '<svg class="caller-flag" viewBox="0 0 19 10" aria-hidden="true" focusable="false"><rect width="19" height="10" fill="#B22234"/><rect width="19" height=".77" y="1.54" fill="#FFFFFF"/><rect width="19" height=".77" y="3.08" fill="#FFFFFF"/><rect width="19" height=".77" y="4.62" fill="#FFFFFF"/><rect width="19" height=".77" y="6.16" fill="#FFFFFF"/><rect width="19" height=".77" y="7.70" fill="#FFFFFF"/><rect width="19" height=".77" y="9.23" fill="#FFFFFF"/><rect width="7.6" height="5.39" fill="#3C3B6E"/></svg>';
    var callerHtml = `
      <div class="caller-row caller-india">
        <span class="caller-label">${indiaFlagSvg} India</span>
        <a aria-label="Call Edify Nuva Hyderabad" class="popupNumber" href="tel:+919963571616">+91 9963571616</a>
      </div>
      <div class="caller-row caller-us">
        <span class="caller-label">${usFlagSvg} United States</span>
        <a aria-label="Call Edify Nuva US" class="popupNumber" href="tel:+12563887766">+1 256 388 7766</a>
      </div>
    `;
    $contentCallers.each(function () {
      // The shared country chooser owns its content and mobile layout.
      if (this.closest('[data-de-shared-call-panel]')) return;
      this.innerHTML = callerHtml;
    });
  }

  if ($(".tabs-stage").length) {
    // Batch DOM reads/writes using requestAnimationFrame
    requestAnimationFrame(function () {
      $(".tabs-stage div").hide();
      $(".tabs-stage div div").show();
      $(".tabs-stage div:first").show();
      $(".tabs-nav li:first").addClass("tab-active");
    });

    $(".tabs-nav a").on("click", function (e) {
      e.preventDefault();
      var $this = $(this);
      var targetHref = $this.attr("href");

      // Batch DOM operations using requestAnimationFrame
      requestAnimationFrame(function () {
        $(".tabs-nav li").removeClass("tab-active");
        $this.parent().addClass("tab-active");
        $(".tabs-stage div").hide();
        $(".tabs-stage div div").show();
        $(targetHref).show();
      });
    });
  }

  $(".loadbtn").on("click", function () { $(".morecards").addClass("active"), $(".loadmore").addClass("active"), $(this).removeClass("active") });
  $(".loadbtn1").on("click", function () { $(".morecards1").addClass("active"), $(".loadmore1").addClass("active"), $(this).removeClass("active") });

  // Cache window width to avoid forced reflows on every event
  var cachedWindowWidth = $(window).width();
  $(window).on('resize', function () {
    cachedWindowWidth = $(window).width();
  });

  $(".nav li").click(function (e) {
    if (cachedWindowWidth <= 768) {
      e.stopPropagation();
      $(this).siblings().children(".submenu").slideUp(300);
      $(this).children(".submenu").stop().slideToggle(300);
    }
  });

  $(".nav li").hover(function (e) {
    if (cachedWindowWidth >= 768) {
      e.stopPropagation();
      $(this).siblings().children(".submenu").slideUp(300);
      $(this).children(".submenu").stop().slideToggle(300);
    }
  });

  if ($(".a").length) {
    $(".a").queue(toggleSelected);
  }
});


// Course cards functionality with null checks
const courseContainer = document.getElementById("courseContainer");
const viewAllButton = document.getElementById("viewAllButton");
const courseCards = document.querySelectorAll(".course-card");
if (courseCards.length > 0 && viewAllButton) {
  const initialVisibleCount = 4;
  for (let i = 0; i < Math.min(initialVisibleCount, courseCards.length); i++) {
    courseCards[i].classList.add("visible");
  }
  viewAllButton.addEventListener("click", () => {
    courseCards.forEach(e => e.classList.add("visible"));
    viewAllButton.style.display = "none";
  });
}

// Projects cards functionality with null checks
const projectsContainer = document.getElementById("projectsContainer");
const viewAllProjectsButton = document.getElementById("viewAllProjectsButton");
const projectsCards = document.querySelectorAll(".projects-card");
if (projectsCards.length > 0 && viewAllProjectsButton) {
  const initialProjectsVisibleCount = 4;
  for (let i = 0; i < Math.min(initialProjectsVisibleCount, projectsCards.length); i++) {
    projectsCards[i].classList.add("visible");
  }
  viewAllProjectsButton.addEventListener("click", () => {
    projectsCards.forEach(e => e.classList.add("visible"));
    viewAllProjectsButton.style.display = "none";
  });
}
const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getFormattedDate(date) {
  // Create a new Date object using the given date
  var d = new Date(date);

  // Get the day of the month as a number
  var day = d.getDate();

  // Determine the correct suffix for the day of the month
  var suffix = "th";
  if (day === 1 || day === 21 || day === 31) {
    suffix = "st";
  } else if (day === 2 || day === 22) {
    suffix = "nd";
  } else if (day === 3 || day === 23) {
    suffix = "rd";
  }

  // Get the month as a number
  var month = d.getMonth();

  // Convert the month number to a month name
  var monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  var monthName = monthNames[month];

  // Get the year as a four-digit number
  var year = d.getFullYear();

  // Combine the day of the month, month name, and year into a single string
  return day + suffix + " " + monthName + " " + year;
}

// Next monday's date after given date
function getNextMonday(date) {
  // Create a new Date object using the given date
  var d = new Date(date);

  // Get the day of the week as a number
  var day = d.getDay();

  // If it's already Monday, add 7 days to get to the next Monday
  if (day === 1) {
    d.setDate(d.getDate() + 7);
  }
  // Otherwise, add the number of days necessary to get to the next Monday
  else {
    d.setDate(d.getDate() + (8 - day));
  }

  return d;
}

function getBatchDates() {
  const dates = [];

  // Add next monday's date
  dates.push(getNextMonday(new Date()));

  // Add next wednesday's date
  dates.push(getNextMonday(new Date()));
  dates[1].setDate(dates[1].getDate() + 2);

  // Add next friday's date
  dates.push(getNextMonday(new Date()));
  dates[2].setDate(dates[2].getDate() + 4);

  // Add next saturday's date
  dates.push(getNextMonday(new Date()));
  dates[3].setDate(dates[3].getDate() + 5);

  // Add next sunday's date
  dates.push(getNextMonday(new Date()));
  dates[4].setDate(dates[4].getDate() + 6);

  return dates.map((date) => {
    return getFormattedDate(date);
  });
}

// Throttled scroll handler using requestAnimationFrame to prevent forced reflows
var priceColScrollTimeout;
window.addEventListener('scroll', function () {
  if (priceColScrollTimeout) return;

  priceColScrollTimeout = requestAnimationFrame(function () {
    const priceCol = document.querySelector('.pricecol');
    if (!priceCol) {
      priceColScrollTimeout = null;
      return;
    }

    const scrollY = window.scrollY;

    // Adjust this value (e.g., 300) for when you want it to become fixed
    if (scrollY > 400) {
      priceCol.classList.add('fixed');
    } else {
      priceCol.classList.remove('fixed');
    }

    priceColScrollTimeout = null;
  });
}, { passive: true });

function main() {
  const dates = getBatchDates();
  new Array(5).fill(0).forEach((_, index) => {
    const element = document.getElementById(`js-batch-${index}`);

    if (!element) return;

    if (index === 3) {
      const sat = dates[index];
      const sun = dates[index + 1];
      element.innerHTML = `${sat} & ${sun}`;
      return;
    }
    element.innerHTML = dates[index];
  });
}
main();

 


function setFreshworksDefaultCountryIndia() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return false;
  var applied = false;
  var hosts = overlay.querySelectorAll('fsa-country-phone, .fs-country-phone, .tel-input-shadow-host');

  hosts.forEach(function (host) {
    if (!host.shadowRoot) return;
    var shadow = host.shadowRoot;
    if (!shadow.getElementById('de-india-style')) {
      var styleEl = document.createElement('style');
      styleEl.id = 'de-india-style';
      styleEl.textContent = '.iti__selected-dial-code{font-size:14px;}';
      shadow.appendChild(styleEl);
    }
    var phoneInput = shadow.querySelector('input.iti__tel-input, input[type="tel"]');
    if (!phoneInput) return;

    if (window.intlTelInput && typeof window.intlTelInput.getInstance === 'function') {
      var itiInstance = window.intlTelInput.getInstance(phoneInput);
      if (itiInstance && typeof itiInstance.setCountry === 'function') {
        var selected = typeof itiInstance.getSelectedCountryData === 'function'
          ? itiInstance.getSelectedCountryData()
          : null;
        if (!selected || !selected.iso2) itiInstance.setCountry('in');
        applied = true;
      }
    }

    var selectedCountryBtn = shadow.querySelector('.iti__selected-country');
    var a11y = shadow.querySelector('.iti__a11y-text');
    if (a11y && a11y.textContent === 'No country selected') {
      if (selectedCountryBtn && typeof selectedCountryBtn.click === 'function') selectedCountryBtn.click();

      var indiaOption = shadow.querySelector('.iti__country[data-country-code="in"], .iti__country[data-dial-code="91"]');
      if (indiaOption && typeof indiaOption.click === 'function') {
        indiaOption.click();
        applied = true;
      }
    }

    if (selectedCountryBtn) {
      selectedCountryBtn.style.display = '';
      selectedCountryBtn.disabled = false;
    }

    // Keep hidden submitted value prefixed with +91.
    var hiddenMobile = host.parentElement
      ? host.parentElement.querySelector('input[type="hidden"][name*="mobile_number"]')
      : null;
    if (hiddenMobile && hiddenMobile.value && hiddenMobile.value.indexOf('+91') !== 0) {
      hiddenMobile.value = '+91 ' + hiddenMobile.value.replace(/^\+\d+\s*/, '');
    }
  });

  return applied;
}

function enforceIndiaCountryOnOpen(maxAttempts) {
  var attempts = 0;
  var limit = typeof maxAttempts === 'number' ? maxAttempts : 40;
  var timer = setInterval(function () {
    attempts += 1;
    setFreshworksDefaultCountryIndia();
    if (attempts >= limit) clearInterval(timer);
  }, 200);
}

// Patch crawlability of third-party (Freshworks) anchors that ship with href="javascript:..."
function patchUncrawlableAnchors(root) {
  try {
    var scope = root || document;
    var anchors = scope.querySelectorAll('a[href^="javascript:"]');
    Array.prototype.forEach.call(anchors, function (a) {
      if (a.dataset.deCrawlable === '1') return;
      var label = (a.getAttribute('aria-label') || a.textContent || '').trim().toLowerCase();
      a.setAttribute('href', label.indexOf('close') !== -1 ? '#close' : '#book-demo');
      a.setAttribute('role', a.getAttribute('role') || 'button');
      a.dataset.deCrawlable = '1';
      a.addEventListener('click', function (ev) { ev.preventDefault(); });
    });
  } catch (e) { /* no-op */ }
}

// Watch the Freshworks overlay for late-rendered close buttons. Initial pass + observer.
(function observeOverlayAnchors() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return;
  patchUncrawlableAnchors(overlay);
  if (!window.MutationObserver) return;
  var mo = new MutationObserver(function () { patchUncrawlableAnchors(overlay); });
  mo.observe(overlay, { childList: true, subtree: true });
})();
// One delayed sweep after page settle, in case the third-party form mounts late.
setTimeout(function () { patchUncrawlableAnchors(document); }, 3000);

// Public helper: call before navigating to /thankyou.html so the page's guard accepts the visit.
// Usage: window.dlMarkFormSubmitted(); window.location.href = '/thankyou.html';
window.dlMarkFormSubmitted = function () {
  try { sessionStorage.setItem('dl_form_submitted', '1'); } catch (e) { /* no-op */ }
};

// Auto-flag: any <form> submit on our pages also marks the visit, so a Freshworks-rendered
// form (or any future native form) doesn't need to call dlMarkFormSubmitted manually.
document.addEventListener('submit', function () {
  try { sessionStorage.setItem('dl_form_submitted', '1'); } catch (e) { /* no-op */ }
}, true);

// Lazy-load the Edify Nuva intake form the first time the popup is opened.
// Keeps it out of the initial critical path — pages don't pay a byte until the
// user clicks "Book demo" / "Talk to advisor" / etc.
//
// The script self-boots on load (finds/creates #freshworks_form_overlay, injects
// the form, wires the submit handler) and reassigns window.openFreshworksPopup
// to its own opener. This function is the *first-click* stub that kicks off the
// lazy load; once ensureDeIntakeLoaded resolves the script's boot code takes over.
function ensureDeIntakeLoaded() {
  if (window.__deIntakeScriptTag) return;
  window.__deIntakeScriptTag = true;
  var s = document.createElement('script');
  // Compute path relative to this main.js so it works from /, /programs/, /courses/, /demos/.
  // The build stamps a version on asset names, also inside this file, so compare the path only.
  var mainScript = Array.prototype.find.call(document.scripts, function (tag) { return /\/main\.js(\?|$)/.test(tag.src); });
  var base = mainScript ? mainScript.src.replace(/main\.js.*$/, '') : '/js/';
  s.src = base + 'de-intake-form.js?v=20261004-admissions-dev-v1';
  s.async = true;
  document.head.appendChild(s);
}

window.openFreshworksPopup = function () {
  // Signal intent to open — de-intake-form.js?v=20261004-admissions-dev-v1 reads this in boot() and opens
  // once it has finished injecting the form. On subsequent clicks it has
  // already reassigned this function to the real opener.
  window.__deIntakeOpenRequested = true;
  ensureDeIntakeLoaded();
};
 




// Mobile-only: section-level accordion for course curriculum (.curr-sec).
// Delegated from document so it works on every course page regardless of when sections render.
// Idempotent flag so it won't double-bind if a course page also includes its own inline copy.
(function () {
  if (window.__sectionAccordionBound) return;
  window.__sectionAccordionBound = true;
  try {
    var isMobile = function () { return window.matchMedia('(max-width: 768px)').matches; };
    document.addEventListener('click', function (e) {
      if (!isMobile()) return;
      var sec = e.target.closest && e.target.closest('.curr-sec');
      if (!sec) return;
      if (e.target.closest('.modules')) return;
      sec.classList.toggle('open');
    }, false);
    document.addEventListener('click', function (e) {
      if (!isMobile()) return;
      var nav = e.target.closest && e.target.closest('.curr-navitem');
      if (!nav) return;
      var tgt = document.getElementById(nav.dataset.target);
      if (tgt) tgt.classList.add('open');
    }, false);
  } catch (err) { console.warn('section accordion init failed:', err); }
})();
