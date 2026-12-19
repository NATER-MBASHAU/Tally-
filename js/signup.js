(function () {
  const helpBtn = document.getElementById("helpBtn");
  const helpMenu = document.getElementById("helpMenu");
  const signupForm = document.getElementById("signupForm");

  if (helpBtn && helpMenu) {
    function setHelpMenuState(isOpen) {
      helpMenu.classList.toggle("open", isOpen);
      helpBtn.setAttribute("aria-expanded", String(isOpen));
      helpMenu.setAttribute("aria-hidden", String(!isOpen));
    }

    helpBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      const nextState = !helpMenu.classList.contains("open");
      setHelpMenuState(nextState);
    });

    document.addEventListener("click", function (e) {
      if (!helpMenu.contains(e.target) && e.target !== helpBtn) {
        setHelpMenuState(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && helpMenu.classList.contains("open")) {
        setHelpMenuState(false);
        helpBtn.focus({ preventScroll: true });
      }
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const emailInput = document.getElementById("email");
      if (!emailInput) return;

      const email = emailInput.value.trim();
      if (!email) {
        emailInput.focus();
      }
    });
  }
})();
