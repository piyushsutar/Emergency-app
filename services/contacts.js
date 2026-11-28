/**
 * EMERGENCY SOS - CONTACT MANAGEMENT
 * Maximum 5 emergency contacts per user.
 * Each user's contacts are stored separately.
 */

(function () {

    const SESSION_KEY = "emergency_sos_session";
    const CONTACTS_PREFIX = "emergency_sos_contacts_";

    function getCurrentUser() {
        try {
            return JSON.parse(
                localStorage.getItem(SESSION_KEY) || "null"
            );
        } catch (error) {
            return null;
        }
    }

    function getStorageKey() {
        const session = getCurrentUser();

        if (!session || !session.email) {
            throw new Error("Please login first.");
        }

        return CONTACTS_PREFIX + session.email.toLowerCase();
    }

    function getContacts() {
        try {
            return JSON.parse(
                localStorage.getItem(getStorageKey()) || "[]"
            );
        } catch (error) {
            return [];
        }
    }

    function saveContacts(contacts) {
        localStorage.setItem(
            getStorageKey(),
            JSON.stringify(contacts)
        );
    }

    window.sosContacts = {

        // GET ALL CONTACTS
        async getAll() {
            return getContacts();
        },

        // ADD CONTACT
        async add(name, phone, relation = "") {

            name = String(name || "").trim();
            phone = String(phone || "").trim();
            relation = String(relation || "").trim();

            if (!name || !phone) {
                throw new Error("Enter name and mobile number.");
            }

            if (!/^\+?[0-9]{10,15}$/.test(phone)) {
                throw new Error("Enter a valid mobile number.");
            }

            const contacts = getContacts();

            if (contacts.length >= 5) {
                throw new Error("Maximum 5 contacts allowed.");
            }

            if (contacts.some(c => c.phone === phone)) {
                throw new Error("Contact already exists.");
            }

            const contact = {
                id: Date.now().toString(),
                name: name,
                phone: phone,
                relation: relation,
                createdAt: new Date().toISOString()
            };

            contacts.push(contact);
            saveContacts(contacts);

            return contact;
        },

        // UPDATE CONTACT
        async update(id, name, phone, relation = "") {

            name = String(name || "").trim();
            phone = String(phone || "").trim();
            relation = String(relation || "").trim();

            if (!name || !phone) {
                throw new Error("Enter name and mobile number.");
            }

            if (!/^\+?[0-9]{10,15}$/.test(phone)) {
                throw new Error("Enter a valid mobile number.");
            }

            const contacts = getContacts();

            const index = contacts.findIndex(
                c => c.id === String(id)
            );

            if (index === -1) {
                throw new Error("Contact not found.");
            }

            if (contacts.some(
                (c, i) => i !== index && c.phone === phone
            )) {
                throw new Error("This mobile number already exists.");
            }

            contacts[index] = {
                ...contacts[index],
                name: name,
                phone: phone,
                relation: relation,
                updatedAt: new Date().toISOString()
            };

            saveContacts(contacts);

            return contacts[index];
        },

        // DELETE CONTACT
        async delete(id) {

            const contacts = getContacts();

            const updated = contacts.filter(
                c => c.id !== String(id)
            );

            if (updated.length === contacts.length) {
                throw new Error("Contact not found.");
            }

            saveContacts(updated);

            return true;
        },

        // GET SINGLE CONTACT
        async getById(id) {

            const contacts = getContacts();

            return contacts.find(
                c => c.id === String(id)
            ) || null;
        },

        // COUNT CONTACTS
        async count() {
            return getContacts().length;
        },

        // CLEAR ALL CONTACTS
        async clearAll() {
            saveContacts([]);
            return true;
        }

    };

})();
