import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

// Check if we're on the server side
const isServer = typeof window === "undefined";

const SettingsServices = {
  // Get general settings
  GetGeneralSettings: async () => {
    if (isServer) {
      return serverApiCall("get", "/settings/general");
    }
    return api.get("/settings/general");
  },

  // Update general settings (FormData sent as multipart/form-data; axios sets Content-Type with boundary automatically)
  UpdateGeneralSettings: (formData) => {
    return api.post("/settings/general", formData);
  },
};

export default SettingsServices;
