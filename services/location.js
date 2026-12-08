(function () {
    "use strict";

    let currentLocation = null;

    window.sosLocation = {

        currentLocation: null,

        async getCurrentLocation(forceRefresh = false) {
            try {
                // Check secure connection
                if (!window.isSecureContext) {
                    throw new Error(
                        "GPS requires HTTPS. Please open the app using HTTPS."
                    );
                }

                // Check GPS support
                if (!navigator.geolocation) {
                    throw new Error(
                        "GPS is not supported by this browser."
                    );
                }

                // Check location permission if supported
                if (navigator.permissions &&
                    navigator.permissions.query) {

                    try {
                        const permission =
                            await navigator.permissions.query({
                                name: "geolocation"
                            });

                        if (permission.state === "denied") {
                            throw new Error(
                                "Location permission denied. Please allow location access in browser settings."
                            );
                        }
                    } catch (permissionError) {
                        if (
                            permissionError.message &&
                            permissionError.message.includes(
                                "permission denied"
                            )
                        ) {
                            throw permissionError;
                        }
                    }
                }

                // Return cached location if allowed
                if (currentLocation && !forceRefresh) {
                    return currentLocation;
                }

                // Get fresh GPS location
                const position = await new Promise(
                    (resolve, reject) => {

                        navigator.geolocation.getCurrentPosition(
                            resolve,
                            reject,
                            {
                                enableHighAccuracy: true,
                                timeout: 30000,
                                maximumAge: forceRefresh ? 0 : 10000
                            }
                        );
                    }
                );

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const locationData = {
                    success: true,
                    latitude: latitude,
                    longitude: longitude,
                    accuracy: position.coords.accuracy,

                    formattedTime:
                        new Date().toLocaleString(),

                    mapsUrl:
                        "https://www.google.com/maps?q=" +
                        latitude + "," + longitude
                };

                currentLocation = locationData;
                this.currentLocation = locationData;

                console.log(
                    "GPS Location Received:",
                    locationData
                );

                return locationData;

            } catch (error) {

                console.error("GPS Error:", error);

                let errorMessage =
                    "Unable to get GPS location.";

                if (error.code === 1) {
                    errorMessage =
                        "Location permission denied. Please allow location access.";
                } else if (error.code === 2) {
                    errorMessage =
                        "GPS position unavailable. Please turn ON device location.";
                } else if (error.code === 3) {
                    errorMessage =
                        "GPS request timed out. Please try again.";
                } else if (error.message) {
                    errorMessage = error.message;
                }

                return {
                    success: false,
                    error: errorMessage
                };
            }
        },

        clearLocation() {
            currentLocation = null;
            this.currentLocation = null;
        }
    };

    console.log("SOS Location Service Loaded Successfully");

})();
