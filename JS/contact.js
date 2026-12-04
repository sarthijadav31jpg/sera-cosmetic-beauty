const inquiryForm = document.getElementById("inquiry-form");
const inquiryStatus = document.getElementById("inquiry-status");
const sendInquiryButton = document.getElementById("send-inquiry");
const whatsappInquiryLink = document.getElementById("whatsapp-inquiry");
const contactPhoneLink = document.getElementById("contact-phone");

let whatsappPhone = "919510137201";

function updateWhatsAppLinks(phone) {
    whatsappPhone = phone;
    const url = `https://wa.me/${whatsappPhone}`;
    whatsappInquiryLink.href = url;
    contactPhoneLink.href = url;
    contactPhoneLink.textContent = `+${whatsappPhone}`;
}

fetch("/api/config")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load contact details.");
        }

        return response.json();
    })
    .then(config => {
        if (typeof config.whatsappPhone !== "string" || !/^\d{8,15}$/.test(config.whatsappPhone)) {
            throw new Error("The configured WhatsApp number is invalid.");
        }

        updateWhatsAppLinks(config.whatsappPhone);
    })
    .catch(error => {
        console.error("Could not load WhatsApp contact details:", error);
    });

inquiryForm.addEventListener("submit", async event => {
    event.preventDefault();
    inquiryStatus.textContent = "";
    sendInquiryButton.disabled = true;
    sendInquiryButton.textContent = "Sending...";

    const inquiry = Object.fromEntries(new FormData(inquiryForm).entries());

    try {
        const response = await fetch("/api/inquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inquiry)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Your inquiry could not be sent.");
        }

        inquiryStatus.textContent = "Thanks! Your inquiry has been sent.";
        inquiryForm.reset();
    } catch (error) {
        inquiryStatus.textContent = error.message || "Your inquiry could not be sent. Please try again.";
    } finally {
        sendInquiryButton.disabled = false;
        sendInquiryButton.textContent = "Send Inquiry by Email ✨";
    }
});

whatsappInquiryLink.addEventListener("click", event => {
    event.preventDefault();

    const inquiry = Object.fromEntries(new FormData(inquiryForm).entries());
    const details = [
        "Hello SERA BEAUTY!",
        `Name: ${inquiry.name || ""}`,
        `Email: ${inquiry.email || ""}`,
        `Contact number: ${inquiry.phone || ""}`,
        `Subject: ${inquiry.subject || ""}`,
        `Message: ${inquiry.message || ""}`
    ].join("\n");

    window.location.href = `${whatsappInquiryLink.href}?text=${encodeURIComponent(details)}`;
});
