/**
 * Default system defined filters per module until global API is ready.
 * Match structure expected from GET /api/filters?module={module}.
 */

const SYSTEM_DEFINED_BY_MODULE = {
  Enquiry: [
    { id: "touchedRecords", key: "touchedRecords", label: "Touched Records" },
    { id: "untouchedRecords", key: "untouchedRecords", label: "Untouched Records" },
    { id: "recordAction", key: "recordAction", label: "Record Action" },
    { id: "relatedRecordsAction", key: "relatedRecordsAction", label: "Related Records Action" },
    { id: "locked", key: "locked", label: "Locked" },
    { id: "latestEmailStatus", key: "latestEmailStatus", label: "Latest Email Status" },
    { id: "activities", key: "activities", label: "Activities" },
    { id: "cadences", key: "cadences", label: "Cadences" },
  ],
  Property: [
    { id: "touchedRecords", key: "touchedRecords", label: "Touched Records" },
    { id: "untouchedRecords", key: "untouchedRecords", label: "Untouched Records" },
    { id: "recordAction", key: "recordAction", label: "Record Action" },
    { id: "relatedRecordsAction", key: "relatedRecordsAction", label: "Related Records Action" },
    { id: "locked", key: "locked", label: "Locked" },
    { id: "latestEmailStatus", key: "latestEmailStatus", label: "Latest Email Status" },
    { id: "activities", key: "activities", label: "Activities" },
    { id: "cadences", key: "cadences", label: "Cadences" },
  ],
};

/**
 * Get system defined filters for a module. Replace with API call when backend is ready.
 * @param {string} moduleName - e.g. "Property", "Enquiry"
 * @returns {Array<{ id: string, key: string, label: string }>}
 */
export function getSystemDefinedFilters(moduleName) {
  return SYSTEM_DEFINED_BY_MODULE[moduleName] ?? [];
}
