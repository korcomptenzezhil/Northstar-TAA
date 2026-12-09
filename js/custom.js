(function ($) {
  "use strict";

  function updateTaaLayout() {
    var $header = $(".site-header").first();
    var $promo = $(".promo-bar").first();
    var $hero = $("#heroCarousel");

    if (!$hero.length) {
      $hero = $(".hero-carousel").first();
    }

    if (!$header.length) {
      return;
    }

    // Measure header height after responsive styles and menu changes.
    var headerHeight = Math.ceil($header.outerHeight() || 0);

    document.documentElement.style.setProperty(
      "--site-header-height",
      headerHeight + "px",
    );

    // Measure promo bar height.
    var promoHeight = $promo.length ? Math.ceil($promo.outerHeight() || 0) : 0;

    if (!$hero.length) {
      return;
    }

    // Apply dynamic hero height only at 1200px and above.
    if (window.innerWidth >= 1200) {
      var viewportHeight = window.visualViewport
        ? Math.round(window.visualViewport.height)
        : window.innerHeight;

      // Get screen resolution.
      var screenWidth = window.screen.width;
      var screenHeight = window.screen.height;

      // Resolution-specific conditions.
      var is1280Resolution = screenWidth === 1280 && screenHeight === 1024;

      var is2048Resolution = screenWidth === 2048 && screenHeight === 1536;

      // Set hero height based on screen resolution.
      var heroHeight = is1280Resolution
        ? 620
        : is2048Resolution
          ? 1080
          : Math.max(0, viewportHeight - headerHeight - promoHeight);

      // Update CSS variable.
      document.documentElement.style.setProperty(
        "--hero-carousel-height",
        heroHeight + "px",
      );

      // Apply the same height to the hero.
      $hero.css({
        height: heroHeight + "px",
        overflow: "hidden",
      });

      // Apply the same height to carousel elements.
      $hero.find(".carousel-inner, .carousel-item").css({
        height: heroHeight + "px",
      });

      // Video matches the hero and carousel height.
      $hero.find(".hero-video").css({
        width: "100%",
        height: heroHeight + "px",
        display: "block",
        objectFit: "cover",
        objectPosition: "center center",
      });
    } else {
      // Below 1200px, reset inline styles.
      // Responsive CSS controls hero and video dimensions.
      document.documentElement.style.removeProperty("--hero-carousel-height");

      $hero.css({
        height: "",
        overflow: "",
      });

      $hero.find(".carousel-inner, .carousel-item").css({
        height: "",
      });

      $hero.find(".hero-video").css({
        width: "",
        height: "",
        display: "",
        objectFit: "",
        objectPosition: "",
      });
    }
  }

  // Header scroll animation.
  function updateHeaderScrollState() {
    $(".site-header").toggleClass("is-scrolled", $(window).scrollTop() > 5);
  }

  $(function () {
    updateTaaLayout();
    updateHeaderScrollState();

    // Recalculate on load, resize and orientation changes.
    $(window).on(
      "load.taaLayout resize.taaLayout orientationchange.taaLayout",
      function () {
        updateTaaLayout();
      },
    );

    // Header scroll state.
    $(window).on("scroll.taaHeader", updateHeaderScrollState);

    // Recalculate when Bootstrap navigation expands or collapses.
    $(document).on(
      "shown.bs.collapse.taaLayout hidden.bs.collapse.taaLayout",
      ".site-header .navbar-collapse",
      function () {
        window.requestAnimationFrame(updateTaaLayout);
        window.setTimeout(updateTaaLayout, 250);
      },
    );

    // Observe header and promo bar dimension changes.
    if ("ResizeObserver" in window) {
      var layoutObserver = new ResizeObserver(function () {
        updateTaaLayout();
      });

      var headerElement = document.querySelector(".site-header");
      var promoElement = document.querySelector(".promo-bar");

      if (headerElement) {
        layoutObserver.observe(headerElement);
      }

      if (promoElement) {
        layoutObserver.observe(promoElement);
      }
    }
  });
})(jQuery);

// ========================================
// Back to Top
// ========================================

$(document).ready(function () {
  // Show/hide button on scroll.
  $(window).on("scroll", function () {
    if ($(this).scrollTop() > 300) {
      $(".back-to-top").addClass("show");
    } else {
      $(".back-to-top").removeClass("show");
    }
  });

  // Smooth scroll to top.
  $(".back-to-top").on("click", function (e) {
    e.preventDefault();

    $("html, body").animate(
      {
        scrollTop: 0,
      },
      600,
    );
  });
});
$(function () {
  $('[data-toggle="tooltip"]').tooltip();
});
