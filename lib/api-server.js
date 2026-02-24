import axios from "axios";
import env from "./env";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth.js";

export const baseURL = `${env.NEXT_PUBLIC_API_URL}`;

/**
 * Create an API instance for server-side use
 * This function should be called within a server component or server action
 */
export async function createServerApi() {
  // Get the session from NextAuth
  let session = null;
  try {
    session = await getServerSession(authOptions);
  } catch (error) {
    console.error("Error getting server session:", error);
  }

  // Extract access token from session
  // The accessToken should be in session.user.accessToken (from login API response)
  const accessToken = session?.user?.accessToken;

  // Log if accessToken is missing (for debugging)
  if (!accessToken && session) {
    console.warn(
      "⚠️  AccessToken not found in session. Available user keys:",
      Object.keys(session.user || {})
    );
  }

  // Create axios instance
  const api = axios.create({
    baseURL
  });

  // Add request interceptor to include access token
  api.interceptors.request.use(
    (config) => {
      if (accessToken) {
        config.headers["x-access-token"] = accessToken;
      } else {
        console.warn("⚠️  Making API request without access token");
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Add response interceptor for error handling
  api.interceptors.response.use(
    (response) => {
      // Handle success responses
      if (response.data?.errorCode === 601) {
        // Session expired - this will be handled by the calling code
        console.error("Session expired");
      }
      return response;
    },
    (error) => {
      // Handle error responses
      console.error("API Error:", error?.response?.data || error.message);
      return Promise.reject(error);
    }
  );

  return api;
}

/**
 * Helper function to make API calls from server components
 */
export async function serverApiCall(method, endpoint, data = null, params = {}) {
  try {
    const api = await createServerApi();

    const config = {
      params,
      ...(data && { data })
    };

    let response;
    switch (method.toLowerCase()) {
      case "get":
        response = await api.get(endpoint, config);
        break;
      case "post":
        response = await api.post(endpoint, data, config);
        break;
      case "put":
        response = await api.put(endpoint, data, config);
        break;
      case "delete":
        response = await api.delete(endpoint, config);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    console.log(`✅ [Server API] ${method.toUpperCase()} ${endpoint} success:`, {
      status: response?.status,
      hasData: !!response?.data
    });
    return response;
  } catch (error) {
    console.error(`❌ [Server API] ${method.toUpperCase()} ${endpoint} error:`, {
      message: error?.message,
      status: error?.response?.status,
      data: error?.response?.data,
      url: error?.config?.url
    });
    throw error;
  }
}
