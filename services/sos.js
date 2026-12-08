(function () {
    "use strict";

    let countdownTimer = null;
    let onCancelCallback = null;
    let countdownActive = false;

    function finishCancel() {
        if (countdownTimer) {
            clearInterval(countdownTimer);
            countdownTimer = null;
        }

        if (!countdownActive) return;

        countdownActive = false;

        const callback = onCancelCallback;
        onCancelCallback = null;

        if (typeof callback === "function") {
            callback();
        }
    }

    window.sosEngine = {

        triggerSosCountdown(onTick, onComplete, onCancel) {
            // Stop any previous countdown
            if (countdownTimer) {
                clearInterval(countdownTimer);
                countdownTimer = null;
            }

            countdownActive = true;
            onCancelCallback = onCancel;

            let remaining = 5;

            if (typeof onTick === "function") {
                onTick(remaining);
            }

            countdownTimer = setInterval(async () => {
                if (!countdownActive) return;

                remaining--;

                if (typeof onTick === "function") {
                    onTick(remaining);
                }

                if (remaining <= 0) {
                    clearInterval(countdownTimer);
                    countdownTimer = null;
                    countdownActive = false;
                    onCancelCallback = null;

                    try {
                        const result = await this.activateSos();

                        if (typeof onComplete === "function") {
                            onComplete(result);
                        }

                    } catch (error) {
                        console.error("SOS Activation Error:", error);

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

        // Cancel countdown
        cancelSos() {
            finishCancel();
            return true;
        },

        // Backward compatibility
        cancelSosCountdown() {
            return this.cancelSos();
        },

        async activateSos() {
            const session = await window.sosAuth.getSession();

            if (!session) {
                throw new Error("Please login first.");
            }

            const email = session.email;

            // Get all saved contacts
            const contacts = await window.sosDB.getContacts(email);

            if (!Array.isArray(contacts) || contacts.length === 0) {
                throw new Error(
                    "Please add emergency contacts first."
                );
            }

            // Get GPS location
            let location = null;

            try {
                location =
                    await window.sosLocation.getCurrentLocation(true);
            } catch (error) {
                console.warn("GPS unavailable:", error);
            }

            let message = "🚨 EMERGENCY SOS ALERT 🚨\n";
            message += "I need emergency help immediately.";

            if (location && location.success) {
                message += "\nMy Location: " + location.mapsUrl;
            } else {
                message += "\nGPS location is currently unavailable.";
            }

            // Prepare SMS links for ALL contacts
            let smsResults = [];

            const smsService = window.sosSms || window.sosSMS;

            if (smsService &&
                typeof smsService.sendToContacts === "function") {

                smsResults = await smsService.sendToContacts(
                    contacts,
                    message
                );

            } else {
                console.error("SMS service is not available.");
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
                status: "activated",
                smsPrepared: smsResults.length
            };

            await window.sosDB.saveSosHistory(email, event);

            return {
                success: true,
                event: event,
                smsResults: smsResults,
                smsPrepared: smsResults.filter(
                    item => item.success
                ).length,
                smsDelivered: 0,
                message:
                    "SOS activated. SMS links prepared. " +
                    "Messages are not sent automatically."
            };
        }
    };

    console.log("SOS Engine Loaded Successfully");

})();
