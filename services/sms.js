(function () {
    "use strict";

    window.sosSMS = {

        // Open SMS app with emergency message
        async sendSMS(phone, message) {
            if (!phone) {
                throw new Error("Contact phone number is missing.");
            }

            if (!message) {
                throw new Error("SMS message is empty.");
            }

            const cleanPhone = String(phone).replace(/[^\d+]/g, "");

            if (!cleanPhone) {
                throw new Error("Invalid phone number.");
            }

            const smsUrl = "sms:" + cleanPhone +
                "?body=" + encodeURIComponent(message);

            window.location.href = smsUrl;

            return true;
        },

        // Prepare SMS for all saved contacts
        async sendToContacts(contacts, message) {
            if (!Array.isArray(contacts) || contacts.length === 0) {
                throw new Error("No emergency contacts saved.");
            }

            const results = [];

            for (const contact of contacts) {
                try {
                    await this.sendSMS(contact.phone, message);

                    results.push({
                        name: contact.name,
                        phone: contact.phone,
                        success: true
                    });

                } catch (error) {
                    results.push({
                        name: contact.name,
                        phone: contact.phone,
                        success: false,
                        error: error.message
                    });
                }
            }

            return results;
        }

    };

    console.log("SOS SMS Service Loaded");
})();
