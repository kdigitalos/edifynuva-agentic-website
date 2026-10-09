// jQuery-dependent code - wrapped in document ready to ensure DOM elements exist
$(document).ready(function() {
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
    scrollTimeout = requestAnimationFrame(function() {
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
  
  $(".see-more a").click(function () { $(".more_live_projects").show(), $(".see-more").hide() });
  $(".close_call_btn_caller").click(function () { $(".modal_caller").removeClass("active") });
  $(".btn_caller").click(function () { $(".modal_caller").addClass("active") });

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
    var callerHtml = `
      <div> IND: <a aria-label="Full stack Masters Training Hyderabad" class="popupNumber" href="tel:+919963471616">+91 9963471616</a></div>
       
    `;
    $contentCallers.each(function() {
      this.innerHTML = callerHtml;
    });
  }
  
  if ($(".tabs-stage").length) {
    // Batch DOM reads/writes using requestAnimationFrame
    requestAnimationFrame(function() {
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
      requestAnimationFrame(function() {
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
  $(window).on('resize', function() {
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

// Defer include file loading to prevent blocking critical rendering path
(function loadIncludes() {
  function loadInclude(url, elementId) {
    if (!document.getElementById(elementId)) return Promise.resolve();
    return fetch(url)
      .then(e => e.text())
      .then(e => {
        var el = document.getElementById(elementId);
        if (el) {
          el.innerHTML = e;
        }
      })
      .catch(function(err) { console.log('Failed to load include:', url, err); });
  }

  // Use requestIdleCallback if available, otherwise load after DOMContentLoaded
  if (window.requestIdleCallback) {
    requestIdleCallback(function() {
      Promise.all([
        loadInclude("/includes/header.html?v=7", "header"),
        loadInclude("/includes/footer.html", "footer"),
        loadInclude("/includes/lead-form.html", "lead-form"),
        loadInclude("/includes/content.html", "content-bottom"),
        loadInclude("/includes/tools-and-technologies.html", "tools-and-technologies"),
        loadInclude("/includes/certificate-alumini-location.html", "certificate-alumini-location"),
        loadInclude("/includes/content-bottom.html", "content"),
        loadInclude("/includes/top-companies.html", "top-companies"),
        loadInclude("/includes/scrum-certificate-alumini-location.html", "scrum-certificate-alumini-location"),
        loadInclude("/includes/programs-cards.html", "programs-cards")
      ]);
    }, { timeout: 2000 });
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function() {
        setTimeout(function() {
          Promise.all([
            loadInclude("/includes/header.html?v=7", "header"),
            loadInclude("/includes/footer.html", "footer"),
            loadInclude("/includes/lead-form.html", "lead-form"),
            loadInclude("/includes/content.html", "content-bottom"),
            loadInclude("/includes/tools-and-technologies.html", "tools-and-technologies"),
            loadInclude("/includes/certificate-alumini-location.html", "certificate-alumini-location"),
            loadInclude("/includes/content-bottom.html", "content"),
            loadInclude("/includes/top-companies.html", "top-companies"),
            loadInclude("/includes/scrum-certificate-alumini-location.html", "scrum-certificate-alumini-location"),
            loadInclude("/includes/programs-cards.html", "programs-cards")
          ]);
        }, 100);
      });
    } else {
      setTimeout(function() {
        Promise.all([
          loadInclude("/includes/header.html?v=7", "header"),
          loadInclude("/includes/footer.html", "footer"),
          loadInclude("/includes/lead-form.html", "lead-form"),
          loadInclude("/includes/content.html", "content-bottom"),
          loadInclude("/includes/tools-and-technologies.html", "tools-and-technologies"),
          loadInclude("/includes/certificate-alumini-location.html", "certificate-alumini-location"),
          loadInclude("/includes/content-bottom.html", "content"),
          loadInclude("/includes/top-companies.html", "top-companies"),
          loadInclude("/includes/scrum-certificate-alumini-location.html", "scrum-certificate-alumini-location"),
          loadInclude("/includes/programs-cards.html", "programs-cards")
        ]);
      }, 100);
    }
  }
})(); 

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
  
  priceColScrollTimeout = requestAnimationFrame(function() {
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



//Chatlio widget - Deferred to prevent blocking critical rendering 
  
    // // Load Chatlio after page is interactive to avoid blocking
    // function loadChatlio() {
    //   var script = document.createElement('script');
    //   script.async = true;
    //   script.src = 'https://js.chatlio.com/widget.js';

    //   // Create chatlio-widget element first
    //   var widget = document.createElement('chatlio-widget');
    //   widget.setAttribute('widgetid', '6b256147-cee4-4f1a-55ce-4537200a72ab');
    //   document.body.appendChild(widget);
    //   // Fix tabindex accessibility issues after Chatlio loads
    //   function fixChatlioTabindex() {
    //     // Fix elements with tabindex > 0 to tabindex="0" for natural tab order
    //     var chatlioElements = document.querySelectorAll('[class*="chatlio"][tabindex], [id*="chatlio"][tabindex]');
    //     chatlioElements.forEach(function (el) {
    //       var currentTabindex = el.getAttribute('tabindex');
    //       if (currentTabindex && parseInt(currentTabindex) > 0) {
    //         el.setAttribute('tabindex', '0');
    //       }
    //     });
    //   }

    //   // Run fix after script loads and periodically to catch dynamically added elements
    //   script.onload = function () {
    //     setTimeout(fixChatlioTabindex, 1000);
    //     // Watch for dynamically added Chatlio elements
    //     var observer = new MutationObserver(function (mutations) {
    //       fixChatlioTabindex();
    //     });
    //     observer.observe(document.body, {
    //       childList: true,
    //       subtree: true,
    //       attributes: true,
    //       attributeFilter: ['tabindex', 'class', 'id']
    //     });
    //   };

    //   // Then load the script
    //   document.head.appendChild(script);
    // }

    // Use requestIdleCallback if available, otherwise defer until after load
    // if (window.requestIdleCallback) {
    //   requestIdleCallback(loadChatlio, { timeout: 3000 });
    // } else {
    //   if (document.readyState === 'loading') {
    //     window.addEventListener('load', loadChatlio);
    //   } else {
    //     setTimeout(loadChatlio, 300);
    //   }
    // } 

  /* --- Interakt SDK Loader --- */
// (function(w,d,s,c,r,a,m){
//   w['KiwiObject']=r;
//   w[r]=w[r] || function () {
//     (w[r].q=w[r].q||[]).push(arguments)};
//   w[r].l=1*new Date();
//     a=d.createElement(s);
//     m=d.getElementsByTagName(s)[0];
//   a.async=1;
//   a.src=c;
//   m.parentNode.insertBefore(a,m)
// })(window,document,'script',"https://app.interakt.ai/kiwi-sdk/kiwi-sdk-17-prod-min.js?v="+ new Date().getTime(),'kiwi');

// /* --- Mobile-Only Initialization --- */
// window.addEventListener("load", function () {
//   // Only initialize if screen width is less than 768 pixels
//   if (window.innerWidth <= 768) {
//     kiwi.init('', 'LMwvJESBVErqKftX8TY0jigkQOjfuNG7', {});
//   } else {
//     console.log("Interakt: Desktop detected, widget will not load.");
//   }
// });



// --- Responsive Widget Logic ---
// We define mobile as screens narrower than 768px
//const isMobile = window.innerWidth <= 768;

//if (isMobile) {
  /* 1. LOAD INTERAKT (Mobile Only) */
 // (function(w,d,s,c,r,a,m){
   // w['KiwiObject']=r;
  //  w[r]=w[r] || function () {
  //    (w[r].q=w[r].q||[]).push(arguments)};
  //  w[r].l=1*new Date();
  //    a=d.createElement(s);
 //     m=d.getElementsByTagName(s)[0];
 //   a.async=1;
 //   a.src=c;
//    m.parentNode.insertBefore(a,m)
//  })(window,document,'script',"https://app.interakt.ai/kiwi-sdk/kiwi-sdk-17-prod-min.js?v="+ new Date().getTime(),'kiwi');

//  window.addEventListener("load", function () {
    // New API Key from your latest snippet
//    kiwi.init('', 'LMwvJESBVErqKftX8TY0jigkQOjfuNG7', {});
//  });

//} else {
  /* 2. LOAD CHATLIO (Desktop Only) */
 // function loadChatlio() {
  //  var script = document.createElement('script');
 //   script.async = true;
  //  script.src = 'https://js.chatlio.com/widget.js';

 //   var widget = document.createElement('chatlio-widget');
    // Using the Widget ID from your main script
  //  widget.setAttribute('widgetid', '6b256147-cee4-4f1a-55ce-4537200a72ab');
 //   document.body.appendChild(widget);

    // Accessibility fix for Chatlio
  //  script.onload = function () {
  //    const fixTab = () => {
  //      document.querySelectorAll('[class*="chatlio"][tabindex]').forEach(el => {
   //       if (parseInt(el.getAttribute('tabindex')) > 0) el.setAttribute('tabindex', '0');
   //     });
   //   };
   //   setTimeout(fixTab, 1000);
   // };
  //  document.head.appendChild(script);
 // }

  // Delay loading to keep desktop performance high
 // if (window.requestIdleCallback) {
   // requestIdleCallback(loadChatlio, { timeout: 3000 });
 // } else {
  //  window.addEventListener('load', loadChatlio);
 // }
//} */


function setFreshworksDefaultCountryIndia() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return false;
  var applied = false;
  var hosts = overlay.querySelectorAll('fsa-country-phone, .fs-country-phone, .tel-input-shadow-host');

  hosts.forEach(function(host) {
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
  var timer = setInterval(function() {
    attempts += 1;
    setFreshworksDefaultCountryIndia();
    if (attempts >= limit) clearInterval(timer);
  }, 200);
}

function forceIndiaUiLoop() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return;
  var ticks = 0;
  var timer = setInterval(function () {
    ticks += 1;
    if (overlay.style.display !== 'flex' || ticks > 120) {
      clearInterval(timer);
      return;
    }
    setFreshworksDefaultCountryIndia();
  }, 150);
}

function bindFreshworksIndiaHooks() {
  window.WebFormEvent = window.WebFormEvent || {};
  var previousAfterInstall = window.WebFormEvent.afterInstall;
  window.WebFormEvent.afterInstall = function() {
    if (typeof previousAfterInstall === 'function') {
      previousAfterInstall.apply(this, arguments);
    }
    enforceIndiaCountryOnOpen(40);
  };

  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay || typeof MutationObserver === 'undefined') return;
  var observer = new MutationObserver(function() {
    if (overlay.style.display === 'flex') {
      setFreshworksDefaultCountryIndia();
    }
  });
  observer.observe(overlay, { childList: true, subtree: true });
}

window.openFreshworksPopup = function() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return;
  overlay.style.display = 'flex';
  enforceIndiaCountryOnOpen(40);
  forceIndiaUiLoop();
};

(function bindFreshworksPopupClose() {
  var overlay = document.getElementById('freshworks_form_overlay');
  if (!overlay) return;
  bindFreshworksIndiaHooks();

  overlay.addEventListener('click', function(e) {
    if (e.target === this) this.style.display = 'none';
  });

  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;
    if (overlay.style.display === 'flex') overlay.style.display = 'none';
  });
})();
