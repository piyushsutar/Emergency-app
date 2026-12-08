(function () {
    "use strict";

    function cleanPhone(phone) {
        return String(phone || "").replace(/[^\d+]/g, "");
    }

    function createMessage(profile, contact, locationData) {
        const userName =
            profile?.name ||
            profile?.fullName ||
            profile?.userName ||
            "Emergency User";

        let message =
            "🚨 EMERGENCY SOS ALERT 🚨\n\n" +
            userName +
            " needs emergency help. Please contact them immediately.";

        if (locationData) {
            if (
                locationData.latitude != null &&
                locationData.longitude != null
            ) {
                message +=
                    "\n\nLocation: " +
                    locationData.latitude +
                    ", " +
                    locationData.longitude;
            }

            if (locationData.mapsUrl) {
                message +=
                    "\nGoogle Maps: " +
                    locationData.mapsUrl;
            }

            if (locationData.formattedTime) {
                message +=
                    "\nTime: " +
                    locationData.formattedTime;
            }
        }

        return message;
    }

    const smsService = {

        // Create SMS link and open the phone SMS app
        async sendSMS(phone, message) {
            const clean = cleanPhone(phone);

            if (!clean) {
                throw new Error("Invalid contact phone number.");
            }

            if (!message) {
                throw new Error("SMS message is empty.");
            }

            const smsUrl =
                "sms:" + clean +
                "?body=" + encodeURIComponent(message);

            window.location.href = smsUrl;

            return {
                success: true,
                opened: true,
                delivered: false,
                message: "SMS app opening requested. Press Send to send the message."
            };
        },

        // Compatible with existing script.js
        async sendIndividualSms(
            email,
            profile,
            contact,
            locationData
        ) {
            if (!contact || !contact.phone) {
                throw new Error("Contact phone number is missing.");
            }

            const message = createMessage(
                profile,
                contact,
                locationData
            );

            return await this.sendSMS(
                contact.phone,
                message
            );
        },

        // Prepare SMS links for all contacts
        async sendToContacts(contacts, message) {
            if (!Array.isArray(contacts) || contacts.length === 0) {
                throw new Error("No emergency contacts saved.");
            }

            if (!message) {
                throw new Error("SMS message is empty.");
            }

            return contacts.map(function (contact) {
                const phone = cleanPhone(contact.phone);

                if (!phone) {
                    return {
                        name: contact.name || "Unknown",
                        phone: contact.phone || "",
                        success: false,
                        delivered: false,
                        error: "Invalid phone number."
                    };
                }

                return {
                    name: contact.name || "Contact",
                    phone: phone,
                    smsUrl:
                        "sms:" + phone +
                        "?body=" + encodeURIComponent(message),
                    success: true,
                    delivered: false,
                    message: "Ready. User must open and send this SMS."
                };
            });
        }
    };

    // Support both naming styles
    window.sosSms = smsService;
    window.sosSMS = smsService;

    console.log("SOS SMS Service Loaded");
})();
