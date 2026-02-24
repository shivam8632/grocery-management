import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

// Check if we're on the server side
const isServer = typeof window === "undefined";

const ConstantsService = {
  /**
   * Fetch global constants from the API
   * @returns {Promise} API response with constants data
   */
  getGlobalConstants: async () => {
    if (isServer) {
      return serverApiCall("get", "/getGlobalConstant");
    }
    return api.get("/getGlobalConstant");
  }
};

export default ConstantsService;
