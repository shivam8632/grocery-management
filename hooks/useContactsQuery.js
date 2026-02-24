"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ContactServices from "@/services/api/contact.service";

// Query keys
export const contactKeys = {
  all: ["contacts"],
  list: (page, perPage, search, type) =>
    ["contacts", "list", page, perPage, search, type],
  detail: (id) => ["contacts", "detail", id],
};

/**
 * GET contacts list with pagination and filters
 */
export function useContactsQuery(page, perPage, search, type, ids = undefined) {
  return useQuery({
    queryKey: contactKeys.list(page, perPage, search, type),
    queryFn: async () => {
      const response = await ContactServices.GetAllContact(
        page,
        perPage,
        search,
        type,
        ids
      );
      const apiData = response?.data;
      const responseData = apiData?.data ?? [];
      const meta = apiData?.meta ?? {};
      return {
        data: Array.isArray(responseData) ? responseData : [],
        pagination: {
          total: meta.total ?? 0,
          total_pages: meta.last_page ?? 1,
          page: meta.current_page ?? page,
          per_page: meta.per_page ?? perPage,
        },
      };
    },
    enabled: typeof window !== "undefined", // only run on client (service uses client api)
  });
}

/**
 * GET single contact by id
 */
export function useContactByIdQuery(contactId) {
  return useQuery({
    queryKey: contactKeys.detail(contactId),
    queryFn: async () => {
      const response = await ContactServices.GetContactById(contactId);
      return response?.data?.data ?? null;
    },
    enabled: !!contactId && typeof window !== "undefined",
  });
}

/**
 * POST - Add new contact
 */
export function useAddContactMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData) => ContactServices.AddContact(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: contactKeys.all });
    },
  });
}

/**
 * PUT - Update existing contact
 */
export function useUpdateContactMutation(contactId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ editId, formData }) =>
      ContactServices.UpdateContact(editId, formData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: contactKeys.all });
      if (variables?.editId) {
        queryClient.invalidateQueries({
          queryKey: contactKeys.detail(variables.editId),
        });
      }
    },
  });
}
