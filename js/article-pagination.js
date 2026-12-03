
$(document).ready(function () {
  var $articleGrid = $(".article-grid");
  var $articles = $articleGrid.children("[class*='col-']");
  var $entries = $("#articleEntries");
  var $pagination = $(".article-pagination");

  var totalArticles = $articles.length;
  var currentPage = 1;
  var perPage = parseInt($entries.val(), 10) || 6;

  function getTotalPages() {
    return Math.ceil(totalArticles / perPage);
  }

  function renderArticles() {
    var totalPages = getTotalPages();

    // Keep current page within valid range
    currentPage = Math.max(1, Math.min(currentPage, totalPages || 1));

    var startIndex = (currentPage - 1) * perPage;
    var endIndex = Math.min(startIndex + perPage, totalArticles);

    // Hide all articles and show current page
    $articles.hide().slice(startIndex, endIndex).show();

    // Update article count
    var showingStart = totalArticles ? startIndex + 1 : 0;
    var showingEnd = endIndex;

    $(".article-showing").text(
      showingStart + "–" + showingEnd
    );

    $(".article-total").text(totalArticles);

    // Generate pagination
    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    $pagination.empty();

    // Previous button
    var previousDisabled = currentPage === 1 ? "disabled" : "";

    $pagination.append(
      '<li class="page-item ' + previousDisabled + '">' +
        '<a class="page-link" href="#" data-page="' +
        (currentPage - 1) + '" aria-label="Previous">Previous</a>' +
      '</li>'
    );

    // Page numbers
    for (var i = 1; i <= totalPages; i++) {
      var activeClass = currentPage === i ? "active" : "";

      $pagination.append(
        '<li class="page-item ' + activeClass + '">' +
          '<a class="page-link" href="#" data-page="' + i + '"' +
          (currentPage === i ? ' aria-current="page"' : '') +
          '>' + i + '</a>' +
        '</li>'
      );
    }

    // Next button
    var nextDisabled = currentPage === totalPages ? "disabled" : "";

    $pagination.append(
      '<li class="page-item ' + nextDisabled + '">' +
        '<a class="page-link" href="#" data-page="' +
        (currentPage + 1) + '" aria-label="Next">Next</a>' +
      '</li>'
    );
  }

  // Pagination click
  $pagination.on("click", ".page-link", function (e) {
    e.preventDefault();

    var $item = $(this).parent();

    if ($item.hasClass("disabled") || $item.hasClass("active")) {
      return;
    }

    currentPage = parseInt($(this).attr("data-page"), 10);

    renderArticles();

    // Scroll back to article listing
    $("html, body").animate({
      scrollTop: $articleGrid.offset().top - 100
    }, 400);
  });

  // Entries dropdown change
  $entries.on("change", function () {
    perPage = parseInt($(this).val(), 10) || 6;
    currentPage = 1;

    renderArticles();
  });

  // Initial load: show 6 articles
  renderArticles();
});
