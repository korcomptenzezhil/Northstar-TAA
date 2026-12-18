
$(document).ready(function () {

    var $nav = $(".dashboard-nav-list");
    var $more = $nav.find(".dashboard-nav-more");
    var $dropdown = $more.find(".more-dropdown");

    // Move remaining navigation items into More dropdown
    function updateMoreMenu() {

        $dropdown.empty();

        $nav.children("li:not(.dashboard-nav-more)").each(function (index) {

            if (index >= 2) {
                $dropdown.append($(this).clone());
            }

        });
    }

    updateMoreMenu();

    // Toggle More dropdown
    $more.find(".more-btn").on("click", function (e) {
        e.preventDefault();
        e.stopPropagation();

        $more.toggleClass("open");
    });

    // Close dropdown when clicking outside
    $(document).on("click", function () {
        $more.removeClass("open");
    });

    $more.on("click", function (e) {
        e.stopPropagation();
    });

});
