import env from "@/lib/env";
import axios from "axios";
import { getPermissionsStore } from "@/lib/permissions-store";
import { can, getModuleFromDeleteUrl } from "@/lib/permissions";
export const baseURL = `${env.NEXT_PUBLIC_API_URL}`;

const api = axios.create({ baseURL });

// Only set up client-side interceptors if we're in the browser
if (typeof window !== "undefined") {
  // Cache session token to avoid calling getSession() on every request (was causing 5+ session calls per page)
  let sessionCache = { token: null, expiresAt: 0 };
  const SESSION_CACHE_MS = 60 * 1000; // 1 minute
  let isLoggingOut = false;
  const setupInterceptors = async () => {
    const { getSession, signOut } = await import("next-auth/react");

    // Request interceptor
    api.interceptors.request.use(
      async (config) => {
        try {
          const method = (config.method || "").toLowerCase();
          if (method === "delete") {
            const module = config.permissionModule ?? getModuleFromDeleteUrl(config.url);
            const permissions = getPermissionsStore();
            if (module && Array.isArray(permissions) && permissions.length > 0) {
              if (!can(permissions, module, "delete")) {
                import("@/lib/toast").then(({ showErrorToast }) => {
                });
                const err = new Error("You don't have permission to delete.");
                err.code = "PERMISSION_DENIED";
                return Promise.reject(err);
              }
            }
          }

          const now = Date.now();
          if (sessionCache.token && sessionCache.expiresAt > now) {
            config.headers.Authorization = `Bearer ${sessionCache.token.trim()}`;
            return config;
          }
          const session = await getSession();
          const token = session?.user?.accessToken;
          if (token) {
            sessionCache = { token, expiresAt: now + SESSION_CACHE_MS };
            config.headers.Authorization = `Bearer ${token.trim()}`;
          }
          return config;
        } catch (error) {
          console.error("Request interceptor error:", error);
          return Promise.reject(error);
        }
      },
      (error) => {
        console.error("Request interceptor error:", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    api.interceptors.response.use(
      (response) => {
        if (response.data?.errorCode === 601) {
          sessionCache = { token: null, expiresAt: 0 };
          signOut();
        }
        return response;
      },
      async (error) => {
        const status = error?.response?.status;
        const message = error?.response?.data?.message || error?.response?.data?.error || "";

        console.log("API Error:", status, message);

        // 🔐 AUTH FAILURE HANDLING
        if (
          status === 401 &&
          typeof message === "string" &&
          message.toLowerCase().includes("token")
        ) {
          // Always clear cache so we don't reuse a bad token
          sessionCache = { token: null, expiresAt: 0 };

          // Skip redirect if already on login page to avoid infinite refresh loop
          // (e.g. session cleared, user on /login, stray request gets 401 → redirect → reload → 401 again)
          const pathname = typeof window !== "undefined" ? window.location.pathname : "";
          const isLoginPage = pathname === "/login" || pathname.startsWith("/login/");
          if (isLoginPage) {
            return Promise.reject(error);
          }

          if (!isLoggingOut) {
            isLoggingOut = true;

            try {
              await signOut({ redirect: false });
            } catch (e) {
              console.error("Signout failed:", e);
            }

            // Hard redirect avoids router issues inside interceptors
            window.location.href = "/login";
          }
        }

        // IMPORTANT: reject the ORIGINAL axios error
        return Promise.reject(error);
      }
    );
  };

  // Set up interceptors immediately (non-blocking)
  setupInterceptors().catch((err) => {
    console.error("Failed to set up API interceptors:", err);
  });
}

export default api;
