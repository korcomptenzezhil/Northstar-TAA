$(document).ready(function () {
  $("#contactForm").on("submit", function (e) {
    e.preventDefault();

    var form = this;

    // Check HTML5 form validity
    if (!form.checkValidity()) {
      e.stopPropagation();
      $(form).addClass("was-validated");

      // Focus the first invalid field
      $(form).find(":invalid").first().trigger("focus");
      return false;
    }

    // All fields are valid
    $(form).addClass("was-validated");

    // Add your AJAX submission here
    alert("Form validation successful!");

    return false;
  });

  // Clear validation styling while editing
  $("#contactForm .form-control").on("input change", function () {
    if (this.checkValidity()) {
      $(this).removeClass("is-invalid").addClass("is-valid");
    } else {
      $(this).removeClass("is-valid");

      if ($("#contactForm").hasClass("was-validated")) {
        $(this).addClass("is-invalid");
      }
    }
  });
});
$(document).ready(function () {
  $("#phone").inputmask("(999) 999-9999");

  $("#phone").on("input", function () {
    this.setCustomValidity(
      this.inputmask.isComplete() ? "" : "Please enter a valid phone number.",
    );
  });
});
