import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      photo?: string | null;
      avatar?: string | null;
      accessToken?: string;
      "roles.name"?: string;
      "roles.access"?: string;
      /** Permissions: [{ module, view, create, edit, delete }, ...] */
      permissions?: Array<{ module: string; view?: boolean; create?: boolean; edit?: boolean; delete?: boolean }>;
      // Nested user object if the API returns user data nested
      user?: {
        id?: string;
        name?: string | null;
        email?: string | null;
        [key: string]: any;
      };
      [key: string]: any;
    };
  }

  interface User {
    id?: string;
    name?: string | null;
    email?: string | null;
    accessToken?: string;
    "roles.name"?: string;
    "roles.access"?: string;
    [key: string]: any;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    name?: string | null;
    email?: string | null;
    accessToken?: string;
    roleName?: string;
    roleAccess?: string;
    permissions?: Array<{ module: string; view?: boolean; create?: boolean; edit?: boolean; delete?: boolean }>;
    user?: {
      id?: string;
      name?: string | null;
      email?: string | null;
      [key: string]: any;
    };
    [key: string]: any;
  }
}
