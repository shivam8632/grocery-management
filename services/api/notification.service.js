/**
 * Notification Service
 * API calls for notification management
 */

import api from "@/lib/api";

const NotificationService = {
  /**
   * Get all notifications with pagination, search and filters (same pattern as property/enquiry)
   * @param {number} page - Page number
   * @param {number} perPage - Items per page
   * @param {string} search - Search query
   * @param {Record<string, unknown>} extraParams - Applied filters (e.g. status, type)
   * @returns {Promise} API response with notifications and meta
   */
  getAll: async (page = 1, perPage = 20, search = "", extraParams = {}) => {
    const params = {
      page,
      per_page: perPage,
      ...extraParams,
    };
    if (search && String(search).trim() !== "") {
      params.search = String(search).trim();
    }
    return api.get("/notifications", { params });
  },

  /**
   * Get unread notifications count
   * @returns {Promise} API response with count (e.g. { data: { count } } or { unread } )
   */
  getUnreadCount: async () => {
    return api.get("/notifications/unread");
  },

  /**
   * Mark a single notification as read (PUT /notifications/:id/read)
   * @param {number|string} id - Notification ID
   * @returns {Promise} API response
   */
  markAsRead: async (id) => {
    return api.put(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read (PUT notifications/mark-all-read).
   * Used by the header "Mark all read" button.
   * @returns {Promise} API response
   */
  markAllAsRead: async () => {
    return api.put("/notifications/mark-all-read");
  },

  /**
   * Delete a single notification (DELETE /notifications/:id)
   * @param {number|string} id - Notification ID
   * @returns {Promise} API response
   */
  delete: async (id) => {
    return api.delete(`/notifications/${id}`);
  },

  /**
   * Clear all notifications
   * @returns {Promise} API response
   */
  clearAll: async () => {
    return api.delete("/notifications/clear-all");
  },

  /**
   * Delete multiple notifications (DELETE /notifications with body { ids: number[] })
   * @param {Array<number|string>} ids - Notification IDs to delete
   * @returns {Promise} API response
   */
  deleteAll: async (ids) => {
    return api.delete("/notifications", { data: { ids: Array.isArray(ids) ? ids : [ids] } });
  },
};

export default NotificationService;
