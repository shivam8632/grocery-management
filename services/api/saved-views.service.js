import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

const isServer = typeof window === "undefined";

/**
 * Global saved filters/views API. Use same endpoints with module param.
 * GET response: array of { id, name, module, filters, fields, created_at, updated_at }
 * POST body: { name, module, filters (system-defined), fields (filter-by fields) }
 */
const SavedViewsService = {
  /**
   * @param {"Enquiry" | "Property"} module
   * @returns {Promise<{ data: Array }>} response with data array of views
   */
  getFilters: async (module) => {
    if (isServer) {
      return serverApiCall("get", `/getEnquiriesFilters?module=${encodeURIComponent(module)}`);
    }
    return api.get(`/getEnquiriesFilters`, { params: { module } });
  },

  /**
   * @param {{ name: string, module: "Enquiry" | "Property", filters: object, fields: object }} payload
   */
  addFilter: (payload) => {
    return api.post(`/addEnquiriesFilter`, payload);
  },

  /**
   * @param {string | number} id view id
   */
  deleteFilter: (id) => {
    return api.delete(`/deleteEnquiryFilter/${id}`);
  },
};

export default SavedViewsService;
