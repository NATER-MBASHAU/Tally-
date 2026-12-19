(function () {
  const helpBtn = document.getElementById("helpBtn");
  const helpMenu = document.getElementById("helpMenu");
  const loginForm = document.getElementById("loginForm");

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

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const emailInput = document.getElementById("email");
      const passwordInput = document.getElementById("password");

      if (emailInput && !emailInput.value.trim()) {
        emailInput.focus();
        return;
      }
      if (passwordInput && !passwordInput.value) {
        passwordInput.focus();
      }
    });
  }
})();
