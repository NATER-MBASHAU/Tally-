/* =========================================
   SECTION 1: HERO VIDEO UPLOAD CONTROLLER
   + 3-DOT WALKTHROUGH FALLBACK
========================================= */
(function () {
  const video = document.getElementById("heroVideo");
  const stage = document.getElementById("videoStage") || document.getElementById("demoStage");
  const uploadPrompt = document.getElementById("videoUploadPrompt");
  const fileInput = document.getElementById("videoFileInput");
  const videoActions = document.getElementById("videoActions");
  const changeBtn = document.getElementById("changeVideoBtn");
  const removeBtn = document.getElementById("removeVideoBtn");
  const errorEl = document.getElementById("uploadError");

  // 3-dot demo walkthrough elements (when using #demoStage without upload controls)
  const demoStage = document.getElementById("demoStage");
  const demoStatusPill = document.getElementById("demoStatusPill");
  const demoTitleText = document.getElementById("demoTitleText");
  const demoSubtitleText = document.getElementById("demoSubtitleText");
  const demoHighlightSpan = document.getElementById("demoHighlightSpan");
  const demoSlashMenu = document.getElementById("demoSlashMenu");
  const slashItemLabel = document.getElementById("slashItemLabel");
  const demoScaleLabel = document.getElementById("demoScaleLabel");
  const demoScaleRow = document.getElementById("demoScaleRow");
  const demoFollowupLabel = document.getElementById("demoFollowupLabel");
  const demoAskFab = document.getElementById("demoAskFab");
  const demoAiDrawer = document.getElementById("demoAiDrawer");
  const demoSubmitBtn = document.getElementById("demoSubmitBtn");

  const hasUploadController = Boolean(
    video && stage && uploadPrompt && fileInput && videoActions && changeBtn && removeBtn && errorEl
  );

  if (hasUploadController) {
    let currentObjectUrl = null;
    let dragDepth = 0;

    function isVideoFile(file) {
      if (!file) return false;
      if (file.type) return file.type.startsWith("video/");
      return /\.(mp4|webm|ogg|ogv|mov|m4v)$/i.test(file.name || "");
    }

    function revokeCurrentUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showVideoUI() {
      video.classList.add("is-loaded");
      uploadPrompt.classList.add("is-hidden");
      videoActions.classList.add("is-visible");
      errorEl.classList.remove("is-visible");
    }

    function showUploadUI() {
      revokeCurrentUrl();
      video.pause();
      video.removeAttribute("src");
      video.load();
      video.classList.remove("is-loaded");
      uploadPrompt.classList.remove("is-hidden");
      videoActions.classList.remove("is-visible");
      fileInput.value = "";
    }

    function showUploadError() {
      if (uploadPrompt.contains(errorEl) && uploadPrompt.classList.contains("is-hidden")) {
        showUploadUI();
      }
      errorEl.classList.add("is-visible");
    }

    function loadVideoFile(file) {
      if (!isVideoFile(file)) {
        fileInput.value = "";
        showUploadError();
        return;
      }
      revokeCurrentUrl();
      currentObjectUrl = URL.createObjectURL(file);
      video.src = currentObjectUrl;
      showVideoUI();
      video.play().catch(function () {});
    }

    if (video.getAttribute("src") || video.querySelector("source")) {
      showVideoUI();
    }

    video.addEventListener("error", function () {
      if (currentObjectUrl) {
        showUploadError();
      }
    });

    fileInput.addEventListener("change", function (e) {
      const file = e.target.files && e.target.files[0];
      if (file) loadVideoFile(file);
    });

    changeBtn.addEventListener("click", function () {
      fileInput.click();
    });

    removeBtn.addEventListener("click", function () {
      showUploadUI();
      errorEl.classList.remove("is-visible");
      fileInput.focus({ preventScroll: true });
    });

    stage.addEventListener("dragenter", function (e) {
      e.preventDefault();
      dragDepth += 1;
      stage.classList.add("is-dragging");
    });

    stage.addEventListener("dragover", function (e) {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
      stage.classList.add("is-dragging");
    });

    stage.addEventListener("dragleave", function (e) {
      e.preventDefault();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        stage.classList.remove("is-dragging");
      }
    });

    stage.addEventListener("drop", function (e) {
      e.preventDefault();
      dragDepth = 0;
      stage.classList.remove("is-dragging");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) loadVideoFile(file);
    });

    window.addEventListener("pagehide", function (e) {
      if (!e.persisted) {
        revokeCurrentUrl();
      }
    });
  }

  // Animated 3-dot walkthrough matching the demo video
  if (demoStage) {
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const STEP_CLASSES = [
      "step-subtitle",
      "step-highlight",
      "step-fields",
      "step-slash",
      "step-scale",
      "step-ai",
      "is-branded",
      "is-followup-open",
      "is-preview"
    ];

    let timers = [];
    let manualOverride = false;

    function clearTimers() {
      timers.forEach(function (id) {
        clearTimeout(id);
      });
      timers = [];
    }

    function schedule(fn, delay) {
      const id = setTimeout(fn, delay);
      timers.push(id);
      return id;
    }

    function setStatus(text) {
      if (demoStatusPill && text) demoStatusPill.textContent = text;
    }

    function setClasses(classes, status) {
      demoStage.classList.remove.apply(demoStage.classList, STEP_CLASSES);
      if (classes && classes.length) demoStage.classList.add.apply(demoStage.classList, classes);
      setStatus(status);
    }

    function selectScale(value) {
      if (!demoScaleRow) return;
      demoScaleRow.querySelectorAll("span").forEach(function (cell) {
        cell.classList.toggle("is-selected", Number(cell.textContent) === value);
      });
    }

    function typeInto(el, text, startAt, speed) {
      if (!el) return startAt;
      let t = startAt;
      for (let i = 1; i <= text.length; i += 1) {
        const slice = text.slice(0, i);
        schedule(function () {
          el.textContent = slice;
        }, t);
        t += speed;
      }
      return t;
    }

    function resetDemoState() {
      if (demoTitleText) demoTitleText.textContent = "";
      if (demoSubtitleText) demoSubtitleText.textContent = "Hey there! Tell us what you think. It takes ";
      if (demoHighlightSpan) demoHighlightSpan.textContent = "less than a minute.";
      if (demoSlashMenu && slashItemLabel) slashItemLabel.textContent = "/scale Linear scale";
      if (demoScaleLabel) demoScaleLabel.textContent = "How likely are you to recommend us?";
      if (demoFollowupLabel) demoFollowupLabel.textContent = "What can we do to improve?";
      if (demoScaleRow) {
        demoScaleRow.querySelectorAll("span").forEach(function (cell) {
          cell.classList.remove("is-selected");
        });
      }
      if (demoSubmitBtn) {
        demoSubmitBtn.textContent = "Submit →";
        demoSubmitBtn.classList.remove("is-submitted");
      }
    }

    function runWalkthrough() {
      if (manualOverride) return;
      clearTimers();
      resetDemoState();
      setClasses([], "Editing");

      if (prefersReducedMotion) {
        if (demoTitleText) demoTitleText.textContent = "Customer feedback";
        selectScale(7);
        setClasses(["step-scale", "is-branded", "is-followup-open", "is-preview"], "Preview");
        return;
      }

      const t = typeInto(demoTitleText, "Customer feedback", 300, 65);

      schedule(function () {
        setClasses(["step-subtitle"], "Editing");
      }, t + 450);

      schedule(function () {
        setClasses(["step-subtitle", "step-highlight"], "Formatting");
      }, t + 1650);

      schedule(function () {
        setClasses(["step-fields"], "Editing");
      }, t + 3100);

      schedule(function () {
        if (slashItemLabel) slashItemLabel.textContent = "/scale";
        setClasses(["step-fields", "step-slash"], "Inserting block");
      }, t + 4600);

      schedule(function () {
        if (slashItemLabel) slashItemLabel.textContent = "/scale Linear scale";
      }, t + 5300);

      schedule(function () {
        setClasses(["step-scale"], "Editing");
      }, t + 6100);

      schedule(function () {
        setClasses(["step-scale", "step-ai"], "Ask Tally AI");
      }, t + 7700);

      schedule(function () {
        setClasses(["step-scale", "step-ai", "is-branded"], "Branding acme.inc");
      }, t + 11200);

      schedule(function () {
        setClasses(["step-scale", "is-branded", "is-followup-open", "is-preview"], "Preview");
        selectScale(7);
      }, t + 14600);

      schedule(function () {
        resetDemoState();
        setClasses([], "Editing");
      }, t + 20600);

      schedule(function () {
        typeInto(demoTitleText, "Customer feedback", 0, 75);
      }, t + 21600);

      schedule(runWalkthrough, t + 24500);
    }

    if (demoAskFab) {
      demoAskFab.addEventListener("click", function () {
        manualOverride = true;
        clearTimers();
        demoStage.classList.remove("is-preview");
        demoStage.classList.add("step-scale", "step-ai", "is-branded");
        setStatus("Ask Tally AI");
      });
    }

    const aiCloseBtn = demoAiDrawer ? demoAiDrawer.querySelector(".demo-ai-close") : null;
    if (aiCloseBtn) {
      aiCloseBtn.addEventListener("click", function () {
        manualOverride = false;
        runWalkthrough();
      });
    }

    if (demoScaleRow) {
      demoScaleRow.addEventListener("click", function (e) {
        const cell = e.target.closest("span");
        if (!cell) return;
        const score = Number(cell.textContent);
        selectScale(score);
        demoStage.classList.toggle("is-followup-open", score <= 8);
      });
    }

    if (demoSubmitBtn) {
      demoSubmitBtn.addEventListener("click", function () {
        demoSubmitBtn.textContent = "Submitted ✓";
        demoSubmitBtn.classList.add("is-submitted");
        schedule(function () {
          demoSubmitBtn.textContent = "Submit →";
          demoSubmitBtn.classList.remove("is-submitted");
        }, 1800);
      });
    }

    runWalkthrough();
  }
})();

/* =========================================
   SECTION 2: "Just start typing" LIVE DEMO
========================================= */
(function () {
  const typedEl = document.getElementById("typedText");
  const inputLine = document.getElementById("editorInputLine");
  const caretEl = document.getElementById("typingCaret");
  const requiredDot = document.getElementById("requiredDot");
  const slashMenu = document.getElementById("slashMenu");
  const starsRow = document.getElementById("starsDemoRow");
  const starsControls = document.getElementById("starsControls");
  const starEls = Array.prototype.slice.call(document.querySelectorAll(".demo-star"));
  const pointerEl = document.getElementById("demoPointer");

  if (!typedEl || !inputLine || !caretEl || !requiredDot || !slashMenu || !starsRow || !starsControls || !pointerEl) {
    return;
  }

  const ICONS = {
    matrix: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2" width="12" height="12" rx="1.5"/><path d="M2 6h12M2 10h12M6 2v12M10 2v12"/></svg>',
    phone: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M3.5 2.5h2.3l1.1 3-1.5 1.3a8.5 8.5 0 0 0 3.8 3.8l1.3-1.5 3 1.1v2.3a1 1 0 0 1-1.1 1A10.5 10.5 0 0 1 2.5 3.6a1 1 0 0 1 1-1.1z"/></svg>',
    image: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2" y="2.5" width="12" height="11" rx="1.5"/><circle cx="5.5" cy="6" r="1.1"/><path d="M2.5 12l3.5-3.2 2.4 2.2 2.2-2.2 2.9 3.2"/></svg>',
    upload: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><path d="M8 10V3M5.3 5.7L8 3l2.7 2.7M3 11.5v1a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1"/></svg>',
    card: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1.8" y="3.5" width="12.4" height="9" rx="1.5"/><path d="M1.8 6.8h12.4"/></svg>',
    star: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M8 1.8l1.9 3.8 4.2.6-3 3 .7 4.2L8 11.4l-3.8 2 .7-4.2-3-3 4.2-.6L8 1.8z"/></svg>'
  };

  const MENUS = {
    all: [{ label: "Input blocks", items: [{ icon: ICONS.phone, text: "Phone number", active: true }, { icon: ICONS.upload, text: "File upload" }, { icon: ICONS.card, text: "Payment" }] }],
    matr: [{ label: "Input blocks", items: [{ icon: ICONS.matrix, text: "Matrix", active: true }] }, { label: "Questions", items: [{ icon: ICONS.matrix, text: "Question + Matrix" }] }],
    ph: [{ label: "Input blocks", items: [{ icon: ICONS.phone, text: "Phone number", active: true }] }, { label: "Embed blocks", items: [{ icon: ICONS.image, text: "Image" }] }, { label: "Questions", items: [{ icon: ICONS.phone, text: "Question + Phone number" }] }],
    pay: [{ label: "Input blocks", items: [{ icon: ICONS.card, text: "Payment", active: true }] }, { label: "Questions", items: [{ icon: ICONS.card, text: "Question + Payment" }] }],
    rat: [{ label: "Input blocks", items: [{ icon: ICONS.star, text: "Rating", active: true }] }, { label: "Questions", items: [{ icon: ICONS.star, text: "Question + Rating" }] }]
  };

  let currentMenuKey = null;

  function getMenuKeyForText(s) {
    if (!s) return null;
    if (s === "/") return "all";
    if (s.startsWith("/m")) return "matr";
    if (s.startsWith("/pa")) return "pay";
    if (s.startsWith("/p")) return "ph";
    if (s.startsWith("/r")) return "rat";
    return null;
  }

  function renderMenu(key) {
    if (key === currentMenuKey) return;
    currentMenuKey = key;

    const groups = MENUS[key];
    if (!groups) {
      slashMenu.classList.remove("is-open");
      slashMenu.innerHTML = "";
      return;
    }

    slashMenu.innerHTML = groups.map(function (group, gi) {
      const divider = gi > 0 ? '<div class="slash-divider"></div>' : "";
      const rows = group.items.map(function (item) {
        return '<div class="slash-item' + (item.active ? " is-active" : "") + '"><span class="slash-item-icon">' + item.icon + "</span><span>" + item.text + "</span></div>";
      }).join("");
      return divider + '<div class="slash-group"><div class="slash-group-label">' + group.label + "</div>" + rows + "</div>";
    }).join("");
    slashMenu.classList.add("is-open");
  }

  function updateMenuForText(s) {
    renderMenu(getMenuKeyForText(s));
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(function () {
        if (!document.hidden) {
          resolve();
          return;
        }
        function onVisible() {
          if (!document.hidden) {
            document.removeEventListener("visibilitychange", onVisible);
            resolve();
          }
        }
        document.addEventListener("visibilitychange", onVisible);
      }, ms);
    });
  }

  function setStars(n) {
    starEls.forEach(function (el, idx) {
      el.classList.toggle("is-filled", idx < n);
    });
  }

  async function typeText(str, onChar, speed) {
    for (let i = 1; i <= str.length; i++) {
      const slice = str.slice(0, i);
      typedEl.textContent = slice;
      if (onChar) onChar(slice);
      await wait(speed || 95);
    }
  }

  async function clearText(onChar, speed) {
    let current = typedEl.textContent;
    while (current.length > 0) {
      current = current.slice(0, -1);
      typedEl.textContent = current;
      if (onChar) onChar(current);
      await wait(speed || 42);
    }
  }

  function resetVisualState() {
    inputLine.classList.remove("is-bold");
    caretEl.classList.remove("is-hidden");
    requiredDot.classList.remove("is-visible");
    starsRow.classList.remove("is-visible");
    starsControls.classList.add("is-dimmed");
    pointerEl.classList.remove("is-visible");
    pointerEl.style.transform = "";
    setStars(0);
  }

  async function runLoop() {
    let isFirstRun = true;

    while (true) {
      if (isFirstRun) {
        isFirstRun = false;
      } else {
        resetVisualState();
        await typeText("/matr", updateMenuForText, 110);
        await wait(1600);
      }

      await clearText(updateMenuForText, 42);
      await wait(300);

      await typeText("/ph", updateMenuForText, 125);
      await wait(1650);
      await clearText(updateMenuForText, 42);
      await wait(300);

      await typeText("/payment", updateMenuForText, 95);
      await wait(1650);
      await clearText(updateMenuForText, 38);
      await wait(300);

      await typeText("/rat", updateMenuForText, 105);
      await wait(800);

      renderMenu(null);
      typedEl.textContent = "";
      starsRow.classList.add("is-visible");
      starsControls.classList.add("is-dimmed");
      inputLine.classList.add("is-bold");
      requiredDot.classList.add("is-visible");

      await typeText("Please rate our product", null, 72);
      await wait(650);

      caretEl.classList.add("is-hidden");
      starsControls.classList.remove("is-dimmed");
      pointerEl.classList.add("is-visible");
      pointerEl.style.transform = "translateX(-56px)";
      await wait(180);
      setStars(1);
      await wait(170);
      pointerEl.style.transform = "translateX(-28px)";
      setStars(2);
      await wait(170);
      pointerEl.style.transform = "translateX(0px)";
      setStars(3);
      await wait(2200);

      starsRow.classList.remove("is-visible");
      pointerEl.classList.remove("is-visible");
      pointerEl.style.transform = "";
      requiredDot.classList.remove("is-visible");
      caretEl.classList.remove("is-hidden");
      await clearText(null, 28);
      inputLine.classList.remove("is-bold");
      setStars(0);
      await wait(420);
    }
  }

  renderMenu("matr");
  typedEl.textContent = "/matr";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) {
    wait(1600).then(runLoop);
  }
})();

/* =========================================
   SECTION 3: PASTEL BLOCK-TAG BACKDROP
   + CONTINUOUSLY CYCLING 8-SLIDE PREVIEW
========================================= */
(function () {
  const backdrop = document.getElementById("blocksBackdrop");
  const blockTokens = [
    ["Text", "tag-blue"], ["Number", "tag-amber"], ["Email", "tag-blue"], ["Link", "tag-purple"],
    ["Phone number", "tag-green"], ["Date", "tag-blue"], ["Time", "tag-pink"], ["File upload", "tag-purple"],
    ["Linear scale", "tag-teal"], ["Ranking", "tag-amber"], ["Hidden fields", "tag-blue"], ["Multiple choice", "tag-green"],
    ["Dropdown", "tag-pink"], ["Checkboxes", "tag-amber"], ["Ranking", "tag-green"], ["Time", "tag-blue"],
    ["File upload", "tag-purple"], ["Payment", "tag-amber"], ["Calculated fields", "tag-blue"], ["Multi-select", "tag-rose"],
    ["Short answer", "tag-purple"], ["Long answer", "tag-blue"], ["Matrix", "tag-amber"], ["Signature", "tag-pink"],
    ["Rating", "tag-green"], ["Address", "tag-purple"], ["Yes/No", "tag-teal"], ["Calculated fields", "tag-blue"],
    ["Dropdown", "tag-pink"], ["Checkboxes", "tag-green"], ["Linear scale", "tag-amber"], ["NPS", "tag-blue"]
  ];

  if (backdrop) {
    let html = "";
    for (let r = 0; r < 10; r++) {
      blockTokens.forEach(function (pair) {
        html += '<span class="' + pair[1] + '">' + pair[0] + "</span>";
      });
    }
    backdrop.innerHTML = html;
  }

  const slides = Array.prototype.slice.call(document.querySelectorAll(".preview-slide"));
  const sigSubmitBtn = document.getElementById("sigSubmitBtn");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (slides.length > 1 && !reducedMotion) {
    const activeIdx = slides.findIndex(function (el) {
      return el.classList.contains("is-active");
    });
    let currentIndex = activeIdx >= 0 ? activeIdx : 0;
    if (activeIdx < 0) slides[0].classList.add("is-active");

    let slideTimerId = null;
    let sigTimerId = null;

    function clearTimers() {
      if (slideTimerId !== null) {
        clearTimeout(slideTimerId);
        slideTimerId = null;
      }
      if (sigTimerId !== null) {
        clearTimeout(sigTimerId);
        sigTimerId = null;
      }
    }

    function scheduleNext() {
      clearTimers();
      if (document.hidden) return;

      const currentSlide = slides[currentIndex];
      const duration = parseInt(currentSlide.getAttribute("data-duration"), 10) || 2900;

      if (currentSlide.getAttribute("data-signature") === "true" && sigSubmitBtn) {
        sigSubmitBtn.classList.add("is-muted");
        const unmuteDelay = Math.min(1600, Math.max(400, duration - 400));
        sigTimerId = setTimeout(function () {
          if (currentSlide.classList.contains("is-active")) {
            sigSubmitBtn.classList.remove("is-muted");
          }
        }, unmuteDelay);
      }

      slideTimerId = setTimeout(function () {
        if (sigTimerId !== null) {
          clearTimeout(sigTimerId);
          sigTimerId = null;
        }
        currentSlide.classList.remove("is-active");
        currentIndex = (currentIndex + 1) % slides.length;
        slides[currentIndex].classList.add("is-active");
        scheduleNext();
      }, duration);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearTimers();
      } else {
        scheduleNext();
      }
    });

    scheduleNext();
  }
})();

/* =========================================
   SECTION 5: "Make forms uniquely yours"
   ROTATING 5-THEME FORM PREVIEW
========================================= */
(function () {
  const stage = document.getElementById("customizeSlidesStage");
  if (!stage) return;

  const slides = Array.prototype.slice.call(stage.querySelectorAll(".customize-slide"));
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (slides.length <= 1 || reducedMotion) return;

  const activeIdx = slides.findIndex(function (el) {
    return el.classList.contains("is-active");
  });
  let currentIndex = activeIdx >= 0 ? activeIdx : 0;
  if (activeIdx < 0) slides[0].classList.add("is-active");

  let slideTimerId = null;

  function clearTimer() {
    if (slideTimerId !== null) {
      clearTimeout(slideTimerId);
      slideTimerId = null;
    }
  }

  function scheduleNext() {
    clearTimer();
    if (document.hidden) return;

    const currentSlide = slides[currentIndex];
    const duration = parseInt(currentSlide.getAttribute("data-duration"), 10) || 3400;

    slideTimerId = setTimeout(function () {
      currentSlide.classList.remove("is-active");
      currentIndex = (currentIndex + 1) % slides.length;
      slides[currentIndex].classList.add("is-active");
      scheduleNext();
    }, duration);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      clearTimer();
    } else {
      scheduleNext();
    }
  });

  scheduleNext();
})();

/* =========================================
   SECTION 6 & POPUP DEMO MODAL:
   STAR RATINGS, SUBMIT, COPY LINK & MODAL
========================================= */
(function () {
  // 1. Interactive star ratings & submit feedback
  const starRows = Array.prototype.slice.call(document.querySelectorAll(".embed-stars-row"));
  const handledSubmitBtns = [];

  starRows.forEach(function (row) {
    const stars = Array.prototype.slice.call(row.querySelectorAll(".embed-star-btn"));
    if (!stars.length) return;

    const scope = row.closest(".embed-window-body, .popup-modal-card, form, .embed-preview-window") || row.parentElement;
    const submitBtn = scope ? scope.querySelector(".embed-submit-btn") : null;
    const originalSubmitHtml = submitBtn ? submitBtn.innerHTML : "";
    let submitTimer = null;

    let selectedRating = stars.filter(function (star) {
      return star.classList.contains("is-filled");
    }).length;

    function getStarValue(star, idx) {
      const raw = parseInt(star.getAttribute("data-value") || star.getAttribute("data-rating"), 10);
      return Number.isFinite(raw) && raw > 0 ? raw : idx + 1;
    }

    function updateStarClasses(filledCount, hoverCount) {
      stars.forEach(function (star, idx) {
        const val = getStarValue(star, idx);
        const showHover = hoverCount > 0 && val <= hoverCount;
        const showFilled = hoverCount === 0 && val <= filledCount;
        star.classList.toggle("is-hover", showHover);
        star.classList.toggle("is-filled", showFilled);
      });
    }

    function updateStarAria(rating) {
      stars.forEach(function (star, idx) {
        const val = getStarValue(star, idx);
        if (star.getAttribute("role") === "radio") {
          star.setAttribute("aria-checked", val === rating ? "true" : "false");
        } else {
          star.setAttribute("aria-pressed", val <= rating ? "true" : "false");
        }
      });
    }

    function resetSubmitBtn() {
      if (!submitBtn) return;
      if (submitTimer !== null) {
        clearTimeout(submitTimer);
        submitTimer = null;
      }
      submitBtn.classList.remove("is-submitted");
      submitBtn.innerHTML = originalSubmitHtml;
    }

    updateStarAria(selectedRating);

    stars.forEach(function (star, idx) {
      const val = getStarValue(star, idx);

      star.addEventListener("mouseenter", function () {
        updateStarClasses(selectedRating, val);
      });

      star.addEventListener("click", function () {
        selectedRating = val;
        updateStarClasses(selectedRating, 0);
        updateStarAria(selectedRating);
        resetSubmitBtn();
      });
    });

    row.addEventListener("mouseleave", function () {
      updateStarClasses(selectedRating, 0);
    });

    if (submitBtn) {
      handledSubmitBtns.push(submitBtn);

      submitBtn.addEventListener("click", function (e) {
        if (submitBtn.closest("form") || submitBtn.getAttribute("type") === "submit") {
          e.preventDefault();
        }
        resetSubmitBtn();

        if (selectedRating === 0) {
          stars[0].focus({ preventScroll: true });
          submitBtn.textContent = "Select a rating";
          submitTimer = setTimeout(resetSubmitBtn, 1600);
          return;
        }

        submitBtn.classList.add("is-submitted");
        submitBtn.textContent = "Submitted (" + selectedRating + "/5) ✓";
        submitTimer = setTimeout(resetSubmitBtn, 2400);
      });
    }
  });

  // Fallback for any standalone .embed-submit-btn without a star row
  const allSubmitBtns = Array.prototype.slice.call(document.querySelectorAll(".embed-submit-btn"));
  allSubmitBtns.forEach(function (btn) {
    if (handledSubmitBtns.indexOf(btn) !== -1) return;
    const originalHtml = btn.innerHTML;
    let timer = null;

    btn.addEventListener("click", function (e) {
      if (btn.closest("form") || btn.getAttribute("type") === "submit") {
        e.preventDefault();
      }
      if (timer !== null) clearTimeout(timer);
      btn.classList.add("is-submitted");
      btn.textContent = "Submitted ✓";
      timer = setTimeout(function () {
        btn.classList.remove("is-submitted");
        btn.innerHTML = originalHtml;
        timer = null;
      }, 2400);
    });
  });

  // 2. Copy-link pills (works on both HTTPS and local file://)
  const CHECK_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.5l3 3 6.6-6.8"/></svg>';

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) resolve();
        else reject(new Error("Copy failed"));
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  const copyBtns = Array.prototype.slice.call(document.querySelectorAll(".share-link-copy"));
  copyBtns.forEach(function (btn) {
    const originalHtml = btn.innerHTML;
    const originalAria = btn.getAttribute("aria-label");
    const originalTitle = btn.getAttribute("title");
    let copyTimer = null;

    btn.addEventListener("click", function () {
      const pill = btn.closest(".share-link-pill");
      const textEl = pill ? pill.querySelector(".share-link-text") : null;
      const value = (
        btn.getAttribute("data-copy") ||
        btn.getAttribute("data-url") ||
        btn.getAttribute("data-link") ||
        (textEl ? textEl.textContent : "")
      ).trim();

      if (!value) return;

      copyText(value).then(function () {
        if (copyTimer !== null) clearTimeout(copyTimer);
        btn.classList.add("is-copied");
        btn.innerHTML = CHECK_ICON;
        btn.setAttribute("aria-label", "Copied!");
        btn.setAttribute("title", "Copied!");

        copyTimer = setTimeout(function () {
          btn.classList.remove("is-copied");
          btn.innerHTML = originalHtml;
          if (originalAria === null) btn.removeAttribute("aria-label");
          else btn.setAttribute("aria-label", originalAria);
          if (originalTitle === null) btn.removeAttribute("title");
          else btn.setAttribute("title", originalTitle);
          copyTimer = null;
        }, 1800);
      }).catch(function () {});
    });
  });

  // 3. Popup demo modal (#popupModal)
  const modal = document.getElementById("popupModal") || document.querySelector(".popup-modal-backdrop");
  const openBtns = Array.prototype.slice.call(document.querySelectorAll(".popup-demo-btn"));

  if (!modal || !openBtns.length) return;

  const closeBtn = modal.querySelector(".popup-modal-close");
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let lastFocused = null;
  let prevOverflow = "";

  function getFocusable() {
    return Array.prototype.slice.call(modal.querySelectorAll(FOCUSABLE)).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openModal(trigger) {
    lastFocused = trigger || document.activeElement;
    prevOverflow = document.body.style.overflow;
    modal.hidden = false;
    modal.removeAttribute("hidden");
    document.body.style.overflow = "hidden";

    const target = closeBtn || getFocusable()[0];
    if (target && typeof target.focus === "function") {
      target.focus({ preventScroll: true });
    }
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = prevOverflow;
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  openBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      openModal(btn);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;

    if (e.key === "Escape") {
      e.preventDefault();
      closeModal();
      return;
    }

    if (e.key === "Tab") {
      const focusables = getFocusable();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
