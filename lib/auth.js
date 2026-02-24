import CredentialsProvider from "next-auth/providers/credentials";
import api from "./api";
import env from "./env";

export const authOptions = {
  secret: env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt"
  },
  providers: [
    CredentialsProvider({
      type: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          const { data } = await api.post("/login", credentials);
          const userData = {
            ...data.data,
            id: data.data.id?.toString(),
            isVerified2FA: false,
            // Preserve accessToken if it exists in the response
            accessToken:
              data.data.accessToken ||
              data.data.token ||
              data.data.access_token ||
              data.accessToken ||
              data.token
          };
          console.log("✅ User data with accessToken:", {
            id: userData.id,
            email: userData.email,
            hasAccessToken: !!userData.accessToken
          });
          return userData;
        } catch (error) {
          console.error("❌ Login error:", error);
          return null;
        }
      }
    })
  ],
  pages: {
    signIn: "/login"
  },
  callbacks: {
    // 🔹 Save important fields in token
    async jwt({ token, user, session, trigger }) {
      if (trigger === "update" && session?.user) {
        token.user = session.user;
        if (Array.isArray(session.user.permissions)) token.permissions = session.user.permissions;
      }

      if (user) {
        token.user = user;
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        // Preserve accessToken in token
        token.accessToken = user.accessToken;

        // ✅ Extract and flatten role info for proxy/middleware
        token.roleName = user["roles.name"] || user.roles?.name || user.roleName || "";
        token.roleAccess = user["roles.access"] || user.roles?.access || user.roleAccess || "{}";

        // Permissions for route protection (view/create/edit). Include in login response.
        if (Array.isArray(user.permissions)) token.permissions = user.permissions;
      }

      return token;
    },

    // 🔹 Expose those fields to the client session
    async session({ session, token }) {
      session.user = token.user || {};

      // Ensure consistency
      session.user.id = token.id;
      session.user.name = token.name;
      session.user.email = token.email;
      session.user["roles.name"] = token.roleName;
      session.user["roles.access"] = token.roleAccess;
      // Preserve accessToken in session
      session.user.accessToken = token.accessToken || token.user?.accessToken;
      if (Array.isArray(token.permissions)) session.user.permissions = token.permissions;

      return session;
    }
  }
};
