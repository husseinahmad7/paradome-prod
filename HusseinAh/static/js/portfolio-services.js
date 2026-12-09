(function () {
    "use strict";
    const form = document.getElementById("request-form");
    if (!form) return;
    const fields = form.elements;
    const slot = document.getElementById("request-call-fields");
    const preview = document.getElementById("request-preview");
    const draft = document.getElementById("request-draft");
    const mail = document.getElementById("request-mail");
    const status = document.getElementById("request-status");
    const recipient = "h7ussein.ahmad@gmail.com";

    const finder = document.getElementById("service-finder");
    const result = document.getElementById("service-finder-status");
    const cards = Array.from(document.querySelectorAll("[data-service-group]"));
    const filters = Array.from(document.querySelectorAll("[data-service-filter]"));
    const briefHint = document.getElementById("service-brief-hint");
    const cardByService = new Map(cards.map(card => [card.dataset.serviceTitle, card]));

    function showWorkflows(group) {
        let count = 0;
        for (const card of cards) {
            card.hidden = group !== "All workflows" && card.dataset.serviceGroup !== group;
            if (!card.hidden) count++;
        }
        for (const button of filters) {
            button.setAttribute("aria-pressed", String(button.dataset.serviceFilter === group));
        }
        result.textContent = count + (count === 1 ? " workflow" : " workflows") + " shown";
    }

    function revealLinkedCard() {
        const card = cards.find(card => "#" + card.id === location.hash);
        if (!card || !card.hidden) return;
        showWorkflows(card.dataset.serviceGroup);
        card.scrollIntoView();
    }

    function syncBriefHint() {
        const card = cardByService.get(fields.service.value);
        briefHint.textContent = card?.dataset.briefHint || "";
        briefHint.hidden = !card;
    }

    if (finder && result && cards.length && filters.length) {
        for (const button of filters) {
            button.addEventListener("click", () => showWorkflows(button.dataset.serviceFilter));
        }
        window.addEventListener("hashchange", revealLinkedCard);
        showWorkflows("All workflows");
        finder.hidden = false;
    }

    function clearDraft() {
        preview.hidden = true;
        draft.value = "";
        mail.removeAttribute("href");
        status.textContent = "";
    }

    function syncKind() {
        const isCall = fields.kind.value === "call";
        slot.hidden = !isCall;
        slot.disabled = !isCall;
        if (isCall && !fields.timezone.value) {
            fields.timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        }
    }

    document.querySelectorAll("[data-request-service]").forEach(function (link) {
        link.addEventListener("click", function () {
            const service = link.dataset.requestService;
            if (!cardByService.has(service)) return;
            fields.service.value = service;
            syncBriefHint();
            clearDraft();
            requestAnimationFrame(() => fields.service.focus({preventScroll: true}));
        });
    });

    fields.service.addEventListener("change", syncBriefHint);
    fields.kind.addEventListener("change", syncKind);
    form.addEventListener("input", clearDraft);
    form.addEventListener("change", clearDraft);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const isCall = fields.kind.value === "call";
        const service = fields.service.value;
        const name = fields.name.value.trim();
        const email = fields.email.value.trim();
        const details = fields.details.value.trim();
        const timezone = fields.timezone.value.trim();
        if (!name || !details || (isCall && !timezone)) {
            status.textContent = "Please enter your name, a message, and a time zone if requesting a call.";
            (!name ? fields.name : !details ? fields.details : fields.timezone).focus();
            return;
        }
        const subject = (isCall ? "Call request: " : "Service inquiry: ") + service;
        const lines = [
            "Hello Hussein,",
            "",
            isCall ? "I would like to request a call." : "I would like more information.",
            "Service: " + service,
            "From: " + name,
            "Reply email: " + email
        ];
        if (isCall) {
            lines.push("Proposed local time: " + fields.date.value + " at " + fields.time.value + " (" + timezone + ")");
        }
        lines.push("", details);
        const body = lines.join("\r\n");
        draft.value = "To: " + recipient + "\nSubject: " + subject + "\n\n" + body;
        mail.href = "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        preview.hidden = false;
        status.textContent = "Draft ready. Open your email app or copy the draft to send it.";
        mail.focus();
    });

    document.getElementById("request-copy").addEventListener("click", async function () {
        try {
            await navigator.clipboard.writeText(draft.value);
            status.textContent = "Draft copied. Paste it into your email app to send.";
        } catch (_error) {
            draft.focus();
            draft.select();
            status.textContent = "Copy the selected draft using your browser’s copy command.";
        }
    });

    syncKind();
    syncBriefHint();
    clearDraft();
    form.hidden = false;
})();
