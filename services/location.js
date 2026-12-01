(function () {
    "use strict";

    window.sosLocation = {

        async getCurrentLocation() {
            try {
                if (!navigator.geolocation) {
                    throw new Error("GPS is not supported on this device.");
                }

                const position = await new Promise((resolve, reject) => {
                    navigator.geolocation.getCurrentPosition(
                        resolve,
                        reject,
                        {
                            enableHighAccuracy: true,
                            timeout: 15000,
                            maximumAge: 0
                        }
                    );
                });

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                return {
                    success: true,
                    latitude: latitude,
                    longitude: longitude,
                    accuracy: position.coords.accuracy,
                    mapsUrl: "https://www.google.com/maps?q=" +
                        latitude + "," + longitude
                };

            } catch (error) {
                console.error("GPS Error:", error);

                return {
                    success: false,
                    error: error.message || "Unable to get GPS location."
                };
            }
        }

    };

    console.log("SOS Location Service Loaded");
})();
