(function () {
    "use strict";

    // ==================== CALL SERVICE ====================

    window.sosCall = {

        async makeCall(email, name, phone) {

            try {
                // Validate phone number
                if (!phone) {
                    throw new Error("Phone number is missing.");
                }

                const cleanPhone = String(phone).replace(/[^\d+]/g, "");

                if (!cleanPhone) {
                    throw new Error("Invalid phone number.");
                }

                // Save call history (if database is available)
                if (
                    window.sosDB &&
                    typeof window.sosDB.saveCallHistory === "function"
                ) {
                    await window.sosDB.saveCallHistory(email, {
                        name: name || "Unknown",
                        phone: cleanPhone,
                        date: new Date().toISOString(),
                        type: "outgoing"
                    });
                }

                // Open mobile phone dialer
                window.location.href = "tel:" + cleanPhone;

                return true;

            } catch (error) {
                console.error("SOS Call Error:", error);
                throw error;
            }
        }

    };

    console.log("SOS Calling Service Loaded Successfully");

})();
