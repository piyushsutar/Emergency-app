(function () {
    "use strict";

    let countdownTimer = null;
    let cancelled = false;

    window.sosEngine = {

        triggerSosCountdown(onTick, onComplete, onCancel) {
            let remaining = 5;
            cancelled = false;

            if (countdownTimer) {
                clearInterval(countdownTimer);
            }

            if (typeof onTick === "function") {
                onTick(remaining);
            }

            countdownTimer = setInterval(async () => {
                if (cancelled) {
                    clearInterval(countdownTimer);
                    countdownTimer = null;
                    if (typeof onCancel === "function") onCancel();
                    return;
                }

                remaining--;

                if (typeof onTick === "function") {
                    onTick(remaining);
                }

                if (remaining <= 0) {
                    clearInterval(countdownTimer);
                    countdownTimer = null;

                    try {
                        const result = await this.activateSos();

                        if (typeof onComplete === "function") {
                            onComplete(result);
                        }
                    } catch (error) {
                        if (typeof onComplete === "function") {
                            onComplete({
                                success: false,
                                error: error.message
                            });
                        }
                    }
                }
            }, 1000);

            return true;
        },

        cancelSosCountdown() {
            if (countdownTimer) {
                clearInterval(countdownTimer);
                countdownTimer = null;
            }

            cancelled = true;
        },

        async activateSos() {
            const session = await window.sosAuth.getSession();

            if (!session) {
                throw new Error("Please login first.");
            }

            const email = session.email;

            // Get saved emergency contacts
            const contacts = await window.sosDB.getContacts(email);

            if (!contacts || contacts.length === 0) {
                throw new Error("Please add emergency contacts first.");
            }

            // Get current GPS location
            const location = await window.sosLocation.getCurrentLocation();

            let message = "EMERGENCY SOS! I need help.";

            if (location && location.success) {
                message += "\nMy Location: " + location.mapsUrl;
            } else {
                message += "\nGPS location is currently unavailable.";
            }

            // Prepare emergency SMS for first saved contact.
            // SMS app opens; user must press Send.
            let smsResult = null;

            try {
                if (window.sosSMS) {
                    smsResult = await window.sosSMS.sendSMS(
                        contacts[0].phone,
                        message
                    );
                }
            } catch (error) {
                console.error("SMS error:", error);
            }

            // Save SOS history
            const event = {
                date: new Date().toISOString(),
                location: location,
                contacts: contacts.map(contact => ({
                    name: contact.name,
                    phone: contact.phone
                })),
                message: message,
                status: "activated"
            };

            await window.sosDB.saveSosHistory(email, event);

            return {
                success: true,
                event: event,
                smsOpened: !!smsResult
            };
        }
    };

    console.log("SOS Engine Loaded Successfully");

})();
