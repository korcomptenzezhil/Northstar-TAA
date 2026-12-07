$(document).ready(function () {
  var $articleGrid = $(".article-grid");
  var $articles = $articleGrid.children("[class*='col-']");
  var $entries = $(".article-entries-select");
  var $pagination = $(".article-pagination");
  var $loader = $(".lazy-loader");

  var totalArticles = $articles.length;
  var currentPage = 1;
  var perPage = 6;
  var loadingTimer;

  function getTotalPages() {
    return Math.ceil(totalArticles / perPage);
  }

  // Render articles
  function renderArticles() {
    var totalPages = getTotalPages();

    currentPage = Math.max(1, Math.min(currentPage, totalPages || 1));

    var startIndex = (currentPage - 1) * perPage;
    var endIndex = Math.min(startIndex + perPage, totalArticles);

    // Show current page articles
    $articles.hide().slice(startIndex, endIndex).show();

    // Update article count
    var showingStart = totalArticles ? startIndex + 1 : 0;
    var showingEnd = endIndex;

    $(".article-showing").text(showingStart + "–" + showingEnd);
    $(".article-total").text(totalArticles);

    // Synchronize top and bottom dropdowns
    $entries.val(perPage);

    // Update pagination
    renderPagination(totalPages);
  }

  // Render pagination
  function renderPagination(totalPages) {
    $pagination.empty();

    // Previous
    $pagination.append(
      '<li class="page-item ' +
        (currentPage === 1 ? "disabled" : "") +
        '">' +
        '<a class="page-link" href="#" data-page="' +
        (currentPage - 1) +
        '">Previous</a></li>',
    );

    // Page numbers
    for (var i = 1; i <= totalPages; i++) {
      $pagination.append(
        '<li class="page-item ' +
          (currentPage === i ? "active" : "") +
          '">' +
          '<a class="page-link" href="#" data-page="' +
          i +
          '"' +
          (currentPage === i ? ' aria-current="page"' : "") +
          ">" +
          i +
          "</a></li>",
      );
    }

    // Next
    $pagination.append(
      '<li class="page-item ' +
        (currentPage === totalPages ? "disabled" : "") +
        '">' +
        '<a class="page-link" href="#" data-page="' +
        (currentPage + 1) +
        '">Next</a></li>',
    );
  }

  // Show loader
  function showArticleLoader() {
    $loader.addClass("show");
    $entries.prop("disabled", true);
    $pagination.addClass("pagination-loading");
  }

  // Hide loader
  function hideArticleLoader() {
    $loader.removeClass("show");
    $entries.prop("disabled", false);
    $pagination.removeClass("pagination-loading");
  }

  // Common loading function
  function loadArticles(callback) {
    clearTimeout(loadingTimer);

    showArticleLoader();

    loadingTimer = setTimeout(function () {
      renderArticles();
      hideArticleLoader();

      if (typeof callback === "function") {
        callback();
      }
    }, 800);
  }

  // Pagination click with loader
  $pagination.on("click", ".page-link", function (e) {
    e.preventDefault();

    var $item = $(this).closest(".page-item");

    if ($item.hasClass("disabled") || $item.hasClass("active")) {
      return;
    }

    currentPage = parseInt($(this).attr("data-page"), 10);

    loadArticles(function () {
      $("html, body").animate(
        {
          scrollTop: $articleGrid.offset().top - 100,
        },
        400,
      );
    });
  });

  // Top and bottom Entries dropdown with loader
  $entries.on("change", function () {
    perPage = parseInt($(this).val(), 10) || 6;
    currentPage = 1;

    // Synchronize both dropdowns immediately
    $entries.val(perPage);

    loadArticles();
  });

  // Initial load
  renderArticles();
});
