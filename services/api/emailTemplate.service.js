import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

// Check if we're on the server side
const isServer = typeof window === "undefined";

const EmailTemplateServices = {
  AddEmailTemplate: (formData) => {
    return api.post(`/addEmailTemplate`, formData);
  },

  UpdateEmailTemplate: (editId, formData) => {
    return api.put(`/updateEmailTemplateById/${editId}`, formData);
  },

  GetAllEmailTemplates: async (page, length, searchValue) => {
    const params = {};

    if (page !== undefined && length !== undefined) {
      params.page = page;
      params.per_page = length;
    }

    if (searchValue) {
      params.search = searchValue;
      params.take_all = "all";
    }

    // Use server-side API if on server, otherwise use client-side API
    if (isServer) {
      return serverApiCall("get", "/email-templates", null, params);
    }
    return api.get("/email-templates", { params });
  },

  DeleteEmailTemplate: (deleteId) => {
    return api.delete(`/deleteEmailTemplate/${deleteId}`);
  },

  GetEmailTemplateById: async (editId) => {
    if (isServer) {
      return serverApiCall("get", `/getEmailTemplateById/${editId}`);
    }
    return api.get(`/getEmailTemplateById/${editId}`);
  },
};

export default EmailTemplateServices;
