/*jslint browser, long, this, unordered, white */
export default Object.freeze(function () {
    const bar = document.querySelector(".bar");
    const burger = bar.querySelector(".burger");
    const groups = [...bar.querySelectorAll(".group")];
    const desktop = window.matchMedia("(min-width:1000px)");
    function toggle(element, enabled) {
        element.classList.toggle("open", enabled);
        element
            .querySelector("button")
            .setAttribute("aria-expanded", String(enabled));
    }
    function reset() {
        groups.forEach((group) => toggle(group, false));
        toggle(bar, false);
    }
    burger.addEventListener("click", function () {
        if (bar.classList.contains("open")) {
            reset();
        } else {
            toggle(bar, true);
        }
    });
    groups.forEach(function (group) {
        const button = group.querySelector("button");
        button.addEventListener("click", function (event) {
            if (
                desktop.matches &&
                event.pointerType === "mouse" &&
                group.matches(":hover")
            ) {
                toggle(group, true);
            } else {
                toggle(group, !group.classList.contains("open"));
            }
        });
        group.addEventListener("pointerenter", function (event) {
            if (desktop.matches && event.pointerType === "mouse") {
                toggle(group, true);
            }
        });
        group.addEventListener("pointerleave", function () {
            if (desktop.matches) {
                toggle(group, false);
            }
        });
        group.addEventListener("focusout", function (event) {
            if (desktop.matches && !group.contains(event.relatedTarget)) {
                toggle(group, false);
            }
        });
    });
    desktop.addEventListener("change", reset);
    document.addEventListener("click", function (event) {
        if (!bar.contains(event.target) || event.target.closest("a")) {
            reset();
        }
    });
    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            bar.querySelector(".open, .burger[aria-expanded=true]")
        ) {
            reset();
            if (!desktop.matches) {
                burger.focus();
            }
        }
    });
    const team = document.querySelector("#team button");
    team.addEventListener("click", function () {
        const more = document.querySelector("#more");
        more.hidden = !more.hidden;
        team.textContent = (
            more.hidden ? "Вся команда" : "Свернуть"
        );
        team.setAttribute("aria-expanded", String(!more.hidden));
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const video = document.querySelector("video");
        video.autoplay = false;
        video.pause();
    }
});

