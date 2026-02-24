import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

// Check if we're on the server side
const isServer = typeof window === "undefined";

const PermissionServices = {
  GetAllPermissions: async () => {

    // Use server-side API if on server, otherwise use client-side API
    if (isServer) {
      return serverApiCall("get", "/permissions", null);
    }
    return api.get("/permissions");
  },
};

export default PermissionServices;