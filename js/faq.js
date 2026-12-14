$(document).ready(function () {
  var animationSpeed = 400;

  // Load FAQ JSON
  $.getJSON("data/faq.json", function (faqData) {
    var faqHTML = "";

    $.each(faqData, function (index, faq) {
      var isActive = index === 0;

      faqHTML += `
                <div class="faq-item ${isActive ? "active" : ""}">
                    <button
                        class="faq-question"
                        type="button"
                        aria-expanded="${isActive}"
                    >
                        <span>${faq.question}</span>

                        <span class="faq-icon">
                            <i class="ri-add-line"></i>
                        </span>
                    </button>

                    <div class="faq-answer">
                        <div class="faq-answer-inner">
                            <p>${faq.answer}</p>
                        </div>
                    </div>
                </div>
            `;
    });

    // Insert FAQ HTML
    $("#faqContainer").html(faqHTML);

    // Show first FAQ answer by default
    $("#faqContainer .faq-item.active .faq-answer").show();
  }).fail(function () {
    console.error("Unable to load FAQ JSON data.");
  });

  // FAQ Accordion - delegated click event
  $("#faqContainer").on("click", ".faq-question", function (e) {
    e.preventDefault();

    var $currentItem = $(this).closest(".faq-item");
    var $currentAnswer = $currentItem.find(".faq-answer");
    var isActive = $currentItem.hasClass("active");

    // Close other FAQ items
    $("#faqContainer .faq-item")
      .not($currentItem)
      .each(function () {
        var $item = $(this);

        $item.removeClass("active");

        $item.find(".faq-question").attr("aria-expanded", "false");

        $item
          .find(".faq-answer")
          .stop(true, false)
          .slideUp(animationSpeed, "swing");
      });

    // Toggle current FAQ
    if (isActive) {
      $currentItem.removeClass("active");

      $(this).attr("aria-expanded", "false");

      $currentAnswer.stop(true, false).slideUp(animationSpeed, "swing");
    } else {
      $currentItem.addClass("active");

      $(this).attr("aria-expanded", "true");

      $currentAnswer.stop(true, false).slideDown(animationSpeed, "swing");
    }
  });
});
