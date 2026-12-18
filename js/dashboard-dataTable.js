$(document).ready(function () {
  // ==========================================
  // Load JSON Data
  // ==========================================

  $.when(
    $.getJSON("data/point-bookings.json"),
    $.getJSON("data/redemptions.json"),
    $.getJSON("data/bookings.json"),
  )
    .done(
      function (
        bookingsResponse,
        redemptionsResponse,
        detailedBookingsResponse,
      ) {
        var bookingsData = bookingsResponse[0];
        var redemptionsData = redemptionsResponse[0];
        var detailedBookingsData = detailedBookingsResponse[0];

        // Existing Bookings Table
        initializeTable(
          "#bookingsCard",
          bookingsData,
          "booking",
          renderBookingRow,
        );

        // Existing Redemptions Table
        initializeTable(
          "#redemptionsCard",
          redemptionsData,
          "redemption",
          renderRedemptionRow,
        );

        // Detailed Booking Table
        var detailedBookingTable = initializeTable(
          "#detailedBookingsCard",
          detailedBookingsData,
          "booking",
          renderDetailedBookingRow,
        );

        // Initialize Detailed Booking Filters
        initializeBookingFilters(detailedBookingsData, detailedBookingTable);
      },
    )
    .fail(function (jqXHR, textStatus, errorThrown) {
      console.error("JSON loading failed:", {
        status: textStatus,
        error: errorThrown,
        response: jqXHR.responseText,
      });

      $(".activity-card tbody").html(`
            <tr>
                <td colspan="13" class="empty-state">
                    Unable to load data. Please try again.
                </td>
            </tr>
        `);
    });

  // ==========================================
  // Initialize Table
  // ==========================================

  function initializeTable(cardSelector, initialData, label, renderRow) {
    var $card = $(cardSelector);

    if (!$card.length) {
      console.warn("Table not found:", cardSelector);
      return null;
    }

    var $tbody = $card.find("tbody");
    var $entries = $card.find(".entries-select");
    var $info = $card.find(".table-info");
    var $pagination = $card.find(".table-pagination");
    var $total = $card.find(".activity-total");

    var tableData = initialData || [];
    var currentPage = 1;
    var entriesPerPage = parseInt($entries.val(), 10) || 10;

    // ======================================
    // Update Total Count
    // ======================================

    function updateTotal() {
      var total = tableData.length;
      var labelText = total === 1 ? label : label + "s";

      $total.text(total + " " + labelText);
    }

    // ======================================
    // Render Table
    // ======================================

    function renderTable() {
      var totalEntries = tableData.length;
      var totalPages = Math.ceil(totalEntries / entriesPerPage);

      if (totalPages > 0 && currentPage > totalPages) {
        currentPage = totalPages;
      }

      if (currentPage < 1) {
        currentPage = 1;
      }

      var startIndex = (currentPage - 1) * entriesPerPage;
      var endIndex = Math.min(startIndex + entriesPerPage, totalEntries);

      $tbody.empty();

      updateTotal();

      // Empty State
      if (totalEntries === 0) {
        var colspan = $card.find("thead th").length;

        var emptyMessage =
          label === "redemption"
            ? `
                        <strong>No redemptions yet</strong>
                        <span>Your rewards redemptions will appear here.</span>
                    `
            : `
                        <strong>No bookings found</strong>
                        <span>Try changing your search filters.</span>
                    `;

        $tbody.html(`
                    <tr>
                        <td colspan="${colspan}" class="empty-state">
                            ${emptyMessage}
                        </td>
                    </tr>
                `);

        $info.text("Showing 0 of 0 entries");
      } else {
        // Current Page Records
        var currentRecords = tableData.slice(startIndex, endIndex);

        $.each(currentRecords, function (index, item) {
          $tbody.append(renderRow(item));
        });

        $info.text(
          "Showing " +
            (startIndex + 1) +
            "–" +
            endIndex +
            " of " +
            totalEntries +
            " entries",
        );
      }

      renderPagination(totalPages);
    }

    // ======================================
    // Render Pagination
    // ======================================

    function renderPagination(totalPages) {
      $pagination.empty();

      var previousDisabled = currentPage === 1 || totalPages === 0;
      var nextDisabled = currentPage === totalPages || totalPages === 0;

      // First Page
      $pagination.append(`
                <button
                    type="button"
                    class="pagination-btn first-page"
                    aria-label="First page"
                    ${previousDisabled ? "disabled" : ""}>
                    &laquo;
                </button>
            `);

      // Previous Page
      $pagination.append(`
                <button
                    type="button"
                    class="pagination-btn prev-page"
                    aria-label="Previous page"
                    ${previousDisabled ? "disabled" : ""}>
                    &lsaquo;
                </button>
            `);

      // Page Numbers
      for (var i = 1; i <= totalPages; i++) {
        $pagination.append(`
                    <button
                        type="button"
                        class="pagination-btn page-number ${i === currentPage ? "active" : ""}"
                        data-page="${i}"
                        aria-label="Page ${i}"
                        ${i === currentPage ? 'aria-current="page"' : ""}>
                        ${i}
                    </button>
                `);
      }

      // Next Page
      $pagination.append(`
                <button
                    type="button"
                    class="pagination-btn next-page"
                    aria-label="Next page"
                    ${nextDisabled ? "disabled" : ""}>
                    &rsaquo;
                </button>
            `);

      // Last Page
      $pagination.append(`
                <button
                    type="button"
                    class="pagination-btn last-page"
                    aria-label="Last page"
                    ${nextDisabled ? "disabled" : ""}>
                    &raquo;
                </button>
            `);
    }

    // ======================================
    // Pagination Events
    // ======================================

    $pagination.on("click", ".first-page", function () {
      currentPage = 1;
      renderTable();
    });

    $pagination.on("click", ".prev-page", function () {
      if (currentPage > 1) {
        currentPage--;
        renderTable();
      }
    });

    $pagination.on("click", ".next-page", function () {
      var totalPages = Math.ceil(tableData.length / entriesPerPage);

      if (currentPage < totalPages) {
        currentPage++;
        renderTable();
      }
    });

    $pagination.on("click", ".last-page", function () {
      currentPage = Math.ceil(tableData.length / entriesPerPage);
      renderTable();
    });

    $pagination.on("click", ".page-number", function () {
      currentPage = parseInt($(this).attr("data-page"), 10);
      renderTable();
    });

    // ======================================
    // Entries Per Page
    // ======================================

    $entries.on("change", function () {
      entriesPerPage = parseInt($(this).val(), 10) || 10;
      currentPage = 1;

      renderTable();
    });

    // ======================================
    // Update Table Data
    // Used by Search and Reset Filters
    // ======================================

    function setData(newData) {
      tableData = newData || [];
      currentPage = 1;

      renderTable();
    }

    // Initial Render
    renderTable();

    // Return Table Controller
    return {
      setData: setData,
      render: renderTable,
    };
  }

  // ==========================================
  // Booking Filters
  // ==========================================

  function initializeBookingFilters(allBookings, tableController) {
    var $filter = $("#bookingFilter");

    if (!$filter.length || !tableController) {
      return;
    }

    // ======================================
    // Get Input Values
    // ======================================

    function getFilterValues() {
      return {
        agentEmail: $("#agentEmail").val().trim().toLowerCase(),
        agentFirstName: $("#agentFirstName").val().trim().toLowerCase(),
        agentLastName: $("#agentLastName").val().trim().toLowerCase(),
        guestFirstName: $("#guestFirstName").val().trim().toLowerCase(),
        guestLastName: $("#guestLastName").val().trim().toLowerCase(),
        agencyName: $("#agencyName").val().trim().toLowerCase(),

        arrivalAfter: $("#arrivalAfter").val(),
        arrivalBefore: $("#arrivalBefore").val(),

        departureAfter: $("#departureAfter").val(),
        departureBefore: $("#departureBefore").val(),

        status: $("#bookingStatus").val().trim().toLowerCase(),
        tower: $("#bookingTower").val().trim().toLowerCase(),
      };
    }

    // ======================================
    // Match Text Values
    // ======================================

    function matchesText(dataValue, searchValue) {
      if (!searchValue) {
        return true;
      }

      return String(dataValue || "")
        .toLowerCase()
        .includes(searchValue);
    }

    // ======================================
    // Search Booking Records
    // ======================================

    function searchBookings() {
      var filters = getFilterValues();

      var filteredBookings = allBookings.filter(function (booking) {
        // Agent Email
        var agentEmailMatch = matchesText(
          booking.agentEmail,
          filters.agentEmail,
        );

        // Agent First Name
        var agentFirstNameMatch = matchesText(
          booking.agentFirstName,
          filters.agentFirstName,
        );

        // Agent Last Name
        var agentLastNameMatch = matchesText(
          booking.agentLastName,
          filters.agentLastName,
        );

        // Guest First Name
        var guestFirstNameMatch = matchesText(
          booking.guestFirstName,
          filters.guestFirstName,
        );

        // Guest Last Name
        var guestLastNameMatch = matchesText(
          booking.guestLastName,
          filters.guestLastName,
        );

        // Agency Name
        var agencyNameMatch = matchesText(
          booking.agencyName,
          filters.agencyName,
        );

        // Arrival Date Range
        var arrivalMatch = true;

        if (filters.arrivalAfter) {
          arrivalMatch =
            arrivalMatch && booking.arrival >= filters.arrivalAfter;
        }

        if (filters.arrivalBefore) {
          arrivalMatch =
            arrivalMatch && booking.arrival <= filters.arrivalBefore;
        }

        // Departure Date Range
        var departureMatch = true;

        if (filters.departureAfter) {
          departureMatch =
            departureMatch && booking.departure >= filters.departureAfter;
        }

        if (filters.departureBefore) {
          departureMatch =
            departureMatch && booking.departure <= filters.departureBefore;
        }

        // Booking Status
        var statusMatch =
          !filters.status ||
          String(booking.status || "").toLowerCase() === filters.status;

        // Tower
        var towerMatch =
          !filters.tower ||
          String(booking.tower || "").toLowerCase() === filters.tower;

        return (
          agentEmailMatch &&
          agentFirstNameMatch &&
          agentLastNameMatch &&
          guestFirstNameMatch &&
          guestLastNameMatch &&
          agencyNameMatch &&
          arrivalMatch &&
          departureMatch &&
          statusMatch &&
          towerMatch
        );
      });

      // Update Only Detailed Booking Table
      tableController.setData(filteredBookings);
    }

    // ======================================
    // Search Button
    // ======================================

    $("#searchBookingFilter").on("click", function () {
      searchBookings();
    });

    // ======================================
    // Reset Button
    // ======================================

    $("#resetBookingFilter").on("click", function () {
      $filter.find("input").val("");
      $filter.find("select").val("");

      // Restore All Booking Records
      tableController.setData(allBookings);
    });

    // ======================================
    // Filter Section Toggle
    // ======================================

    $filter.find(".filter-toggle").on("click", function () {
      $filter.find(".filter-body").stop(true, true).slideToggle(200);

      $(this).toggleClass("active");
    });
  }

  // ==========================================
  // Existing Booking Row HTML
  // ==========================================

  function renderBookingRow(item) {
    var statusClass = getStatusClass(item.status);

    return `
            <tr>
            <td data-label="Booking #">
                ${escapeHTML(item.bookingNo || "—")}
            </td>

            <td data-label="Status">
                <span class="status-badge ${statusClass}">
                    ${escapeHTML(item.status || "—")}
                </span>
            </td>

            <td data-label="Guest Name">
                ${escapeHTML(item.guest || "—")}
            </td>

            <td data-label="Property">
                ${escapeHTML(item.property || "—")}
            </td>

            <td data-label="Date Booked">
                ${escapeHTML(item.booked || "—")}
            </td>

            <td data-label="Arrival Date">
                ${escapeHTML(item.arrival || "—")}
            </td>

            <td data-label="Departure Date">
                ${escapeHTML(item.departure || "—")}
            </td>

            <td data-label="Pending Points">
                ${escapeHTML(item.pending || "—")}
            </td>

            <td data-label="Qualified Points">
                ${escapeHTML(item.qualified || "—")}
            </td>
        </tr>
        `;
  }

  // ==========================================
  // Existing Redemption Row HTML
  // ==========================================

  function renderRedemptionRow(item) {
    var statusClass = getStatusClass(item.status);

    return `
            <tr>
                <td>${escapeHTML(item.redemptionId || "—")}</td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${escapeHTML(item.status || "—")}
                    </span>
                </td>

                <td>${escapeHTML(item.name || "—")}</td>
                <td>${escapeHTML(item.email || "—")}</td>
                <td>${escapeHTML(item.points ?? "—")}</td>
                <td>${escapeHTML(item.date || "—")}</td>
            </tr>
        `;
  }

  // ==========================================
  // Detailed Booking Row HTML
  // ==========================================

  function renderDetailedBookingRow(item) {
    var statusClass = getStatusClass(item.status);

    return `
            <tr>
            <td data-label="Booking #">
                <a href="#" class="booking-link">
                    ${escapeHTML(item.bookingNo || "—")}
                </a>
            </td>

            <td data-label="Status">
                <span class="status-badge ${statusClass}">
                    ${escapeHTML(item.status || "—")}
                </span>
            </td>

            <td data-label="Agent Email Address">
                <a href="mailto:${escapeHTML(item.agentEmail || "")}">
                    ${escapeHTML(item.agentEmail || "—")}
                </a>
            </td>

            <td data-label="Guest First Name">
                ${escapeHTML(item.guestFirstName || "—")}
            </td>

            <td data-label="Guest Last Name">
                ${escapeHTML(item.guestLastName || "—")}
            </td>

            <td data-label="Date Booked">
                ${formatBookingDate(item.booked)}
            </td>

            <td data-label="Arrival Date">
                ${formatBookingDate(item.arrival)}
            </td>

            <td data-label="Departure Date">
                ${formatBookingDate(item.departure)}
            </td>

            <td data-label="Nights">
                ${escapeHTML(item.nights ?? "—")}
            </td>

            <td data-label="Towers">
                ${escapeHTML(item.tower || "—")}
            </td>

            <td data-label="Dining Plan">
                ${escapeHTML(item.diningPlan || "—")}
            </td>

            <td data-label="Dolphin Interaction">
                ${escapeHTML(item.dolphinInteraction || "—")}
            </td>

            <td data-label="Confirmation #">
                ${escapeHTML(item.confirmationNo || "—")}
            </td>
        </tr>
        `;
  }

  // ==========================================
  // Format JSON Date (YYYY-MM-DD)
  // ==========================================

  function formatBookingDate(value) {
    if (!value) {
      return "—";
    }

    var parts = String(value).split("-");

    if (parts.length !== 3) {
      return escapeHTML(value);
    }

    return parts[1] + "/" + parts[2] + "/" + parts[0];
  }

  // ==========================================
  // Escape HTML
  // ==========================================

  function escapeHTML(value) {
    return $("<div>").text(String(value)).html();
  }

  // ==========================================
  // Status Badge Class
  // ==========================================

  function getStatusClass(status) {
    if (!status) {
      return "";
    }

    switch (status.toLowerCase()) {
      case "confirmed":
        return "status-confirmed";

      case "completed":
        return "status-completed";

      case "pending":
      case "pending verification":
        return "status-pending";

      case "cancelled":
        return "status-cancelled";

      default:
        return "";
    }
  }
});
