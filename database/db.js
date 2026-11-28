/**
 * EMERGENCY SOS - DATABASE SERVICE
 * Complete LocalStorage Database
 */

(function () {
    const CONTACTS_KEY = "emergency_sos_contacts";
    const PROFILE_KEY = "emergency_sos_profiles";
    const HISTORY_KEY = "emergency_sos_history";
    const CALLS_KEY = "emergency_sos_calls";
    const SETTINGS_KEY = "emergency_sos_settings";

    // ================= DATABASE HELPERS =================

    function readData(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "{}");
        } catch (error) {
            console.error("Database read error:", error);
            return {};
        }
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function validateEmail(email) {
        if (!email) {
            throw new Error("User email is required.");
        }

        return String(email).trim().toLowerCase();
    }

    function normalizePhone(phone) {
        return String(phone || "").replace(/\s+/g, "");
    }

    // ================= DATABASE API =================

    window.sosDB = {

        // ================= CONTACTS =================

        async getContacts(email) {
            email = validateEmail(email);

            const data = readData(CONTACTS_KEY);

            return Array.isArray(data[email])
                ? data[email]
                : [];
        },

        async addContact(email, contact) {
            email = validateEmail(email);

            if (!contact || !contact.name || !contact.phone) {
                throw new Error("Name and phone are required.");
            }

            const contacts = await this.getContacts(email);

            if (contacts.length >= 5) {
                throw new Error("Maximum 5 contacts allowed.");
            }

            const name = String(contact.name).trim();
            const phone = normalizePhone(contact.phone);

            if (!name) {
                throw new Error("Enter contact name.");
            }

            if (!/^[0-9]{10}$/.test(phone)) {
                throw new Error("Enter valid 10 digit mobile number.");
            }

            if (contacts.some(c => c.phone === phone)) {
                throw new Error("Contact already exists.");
            }

            const newContact = {
                id: contact.id || (
                    "contact_" + Date.now() + "_" +
                    Math.random().toString(36).slice(2, 7)
                ),
                userEmail: email,
                name: name,
                phone: phone,
                relationship: String(
                    contact.relationship || "Emergency Contact"
                ).trim(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            contacts.push(newContact);

            const data = readData(CONTACTS_KEY);
            data[email] = contacts;

            saveData(CONTACTS_KEY, data);

            return newContact;
        },

        async saveContact(contact) {
            if (!contact || !contact.userEmail) {
                throw new Error("User email is required.");
            }

            const email = validateEmail(contact.userEmail);

            if (contact.id) {
                const contacts = await this.getContacts(email);

                const existing = contacts.find(
                    c => c.id === contact.id
                );

                if (existing) {
                    return await this.updateContact(
                        email,
                        contact.id,
                        contact
                    );
                }
            }

            return await this.addContact(email, contact);
        },

        async updateContact(email, id, updatedData) {
            email = validateEmail(email);

            const contacts = await this.getContacts(email);

            const index = contacts.findIndex(c => c.id === id);

            if (index === -1) {
                throw new Error("Contact not found.");
            }

            const name = String(updatedData.name || "").trim();
            const phone = normalizePhone(updatedData.phone);

            if (!name || !/^[0-9]{10}$/.test(phone)) {
                throw new Error("Enter valid contact details.");
            }

            if (
                contacts.some(
                    (c, i) => i !== index && c.phone === phone
                )
            ) {
                throw new Error("Phone number already exists.");
            }

            contacts[index] = {
                ...contacts[index],
                name: name,
                phone: phone,
                relationship: String(
                    updatedData.relationship ||
                    "Emergency Contact"
                ).trim(),
                updatedAt: new Date().toISOString()
            };

            const data = readData(CONTACTS_KEY);
            data[email] = contacts;

            saveData(CONTACTS_KEY, data);

            return contacts[index];
        },

        async deleteContact(emailOrId, id) {
            // Supports deleteContact(id)
            if (id === undefined) {
                return await this.deleteContactById(emailOrId);
            }

            // Supports deleteContact(email, id)
            const email = validateEmail(emailOrId);

            const contacts = await this.getContacts(email);
            const data = readData(CONTACTS_KEY);

            data[email] = contacts.filter(c => c.id !== id);

            saveData(CONTACTS_KEY, data);

            return true;
        },

        async deleteContactById(id) {
            const data = readData(CONTACTS_KEY);
            let found = false;

            Object.keys(data).forEach(email => {
                if (!Array.isArray(data[email])) return;

                data[email] = data[email].filter(contact => {
                    if (contact.id === id) {
                        found = true;
                        return false;
                    }

                    return true;
                });
            });

            if (found) {
                saveData(CONTACTS_KEY, data);
            }

            return found;
        },

        async getContactById(email, id) {
            email = validateEmail(email);

            const contacts = await this.getContacts(email);

            return contacts.find(c => c.id === id) || null;
        },

        // ================= PROFILE =================

        async getProfile(email) {
            email = validateEmail(email);

            const data = readData(PROFILE_KEY);

            return data[email] || null;
        },

        async saveProfile(email, profile) {
            email = validateEmail(email);

            const data = readData(PROFILE_KEY);

            data[email] = {
                ...(data[email] || {}),
                ...profile,
                updatedAt: new Date().toISOString()
            };

            saveData(PROFILE_KEY, data);

            return data[email];
        },

        // ================= SOS HISTORY =================

        async getSosHistory(email) {
            email = validateEmail(email);

            const data = readData(HISTORY_KEY);

            return Array.isArray(data[email])
                ? data[email]
                : [];
        },

        async saveSosHistory(email, event) {
            email = validateEmail(email);

            const history = await this.getSosHistory(email);

            history.unshift({
                ...event,
                createdAt: event.createdAt ||
                    new Date().toISOString()
            });

            const data = readData(HISTORY_KEY);
            data[email] = history;

            saveData(HISTORY_KEY, data);

            return history[0];
        },

        // ================= CALL HISTORY =================

        async getCallHistory(email) {
            email = validateEmail(email);

            const data = readData(CALLS_KEY);

            return Array.isArray(data[email])
                ? data[email]
                : [];
        },

        async saveCallHistory(email, call) {
            email = validateEmail(email);

            const calls = await this.getCallHistory(email);

            calls.unshift({
                ...call,
                createdAt: call.createdAt ||
                    new Date().toISOString()
            });

            const data = readData(CALLS_KEY);
            data[email] = calls;

            saveData(CALLS_KEY, data);

            return calls[0];
        },

        // ================= SETTINGS =================

        async getSettings(email) {
            email = validateEmail(email);

            const data = readData(SETTINGS_KEY);

            return data[email] || {};
        },

        async saveSettings(email, settings) {
            email = validateEmail(email);

            const data = readData(SETTINGS_KEY);

            data[email] = {
                ...(data[email] || {}),
                ...settings
            };

            saveData(SETTINGS_KEY, data);

            return data[email];
        },

        // ================= CLEAR USER DATA =================

        async clearUserData(email) {
            email = validateEmail(email);

            const keys = [
                CONTACTS_KEY,
                PROFILE_KEY,
                HISTORY_KEY,
                CALLS_KEY,
                SETTINGS_KEY
            ];

            keys.forEach(key => {
                const data = readData(key);
                delete data[email];
                saveData(key, data);
            });

            return true;
        }
    };

    console.log("Emergency SOS Database initialized successfully.");
})();
