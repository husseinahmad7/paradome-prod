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
            fields.service.value = link.dataset.requestService;
            clearDraft();
        });
    });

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
    clearDraft();
    form.hidden = false;
})();
