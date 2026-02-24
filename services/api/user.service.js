import api from "@/lib/api";
import { serverApiCall } from "@/lib/api-server";

// ============================================
// Helpers
// ============================================

const isServer = typeof window === "undefined";

/**
 * Build params object for getAllUsers API call
 */
const buildGetAllUsersParams = (page, length, searchValue, type, ids) => {
  const params = {};

  if (page !== undefined && length !== undefined) {
    params.page = page;
    params.per_page = length;
  }

  if (searchValue) {
    params.search = searchValue;
    params.take_all = "all";
  }

  if (type) {
    params.type = type;
  }

  if (Array.isArray(ids) && ids.length > 0) {
    params.ids = `[${ids.join(",")}]`;
  } else if (ids) {
    params.id = `${ids}`;
  }

  return params;
};

// ============================================
// User Services
// ============================================

const UserServices = {
  /**
   * Add a new user
   */
  AddUser: (formData) => {
    return api.post("/addUser", formData);
  },

  /**
   * Update an existing user
   */
  UpdateUser: (editId, formData) => {
    return api.post(`/updateUser/${editId}`, formData);
  },

  /**
   * Get all users with pagination and filters
   */
  GetAllUser: async (page, length, searchValue, type, ids) => {
    const params = buildGetAllUsersParams(page, length, searchValue, type, ids);

    if (isServer) {
      return serverApiCall("get", "/users", null, params);
    }
    return api.get("/users", { params });
  },

  /**
   * Send forgot password email
   */
  ForgotPassword: (data) => {
    return api.post("/forgot-password", data);
  },

  /**
   * Reset password using token and email from reset link
   * @param {{ email: string, password: string, token: string }} data
   */
  ResetPassword: (data) => {
    return api.post("/reset-password", data);
  },

  /**
   * Delete a user by ID
   */
  deleteUserById: (deleteId) => {
    return api.delete(`/deleteUser/${deleteId}`);
  },

  /**
   * Update user status (activate/deactivate)
   * @param {string|number} userId - User ID
   * @param {number} status - 0 for inactive, 1 for active
   */
  updateUserStatus: (userId, status) => {
    return api.put(`/updateUserStatus/${userId}`, { status });
  },

  /**
   * Get a single user by ID
   */
  getUserById: async (editId) => {
    if (isServer) {
      return serverApiCall("get", `/getUserById/${editId}`);
    }
    return api.get(`/getUserById/${editId}`);
  },

  /**
   * Add a new user role
   */
  AddUserRole: (formData) => {
    return api.post("/role/addRole", formData);
  },

  /**
   * Update an existing user role
   */
  UpdateUserRole: (editId, formData) => {
    return api.put(`/role/updateRole?roleId=${editId}`, formData);
  },

  /**
   * Get all user roles with pagination
   */
  GetAllUserRoles: async (page, length) => {
    const endpoint = `/role/getAllRoles?sort_column=id&sort_direction=asc&per_page=${length}&page=${page}`;

    if (isServer) {
      return serverApiCall("get", endpoint);
    }
    return api.get(endpoint);
  },

  /**
   * Get all modules (for permissions)
   */
  getAllModule: async () => {
    if (isServer) {
      return serverApiCall("get", "/getAllModule");
    }
    return api.get("/getAllModule");
  },

  /**
   * Delete a user role by ID
   */
  deleteUserRoleById: (deleteId) => {
    return api.delete(`/role/deleteRole?roleId=${deleteId}`);
  }
};

export default UserServices;

// ============================================
// Roles Services (Separate export)
// ============================================

export const RolesServices = {
  /**
   * Get all roles with optional pagination and search
   */
  roles: async (page, length, searchValue) => {
    const params = {};

    if (page !== undefined && length !== undefined) {
      params.page = page;
      params.per_page = length;
    }

    if (searchValue) {
      params.search = searchValue;
      params.take_all = "all";
    }

    if (isServer) {
      return serverApiCall("get", "/roles", null, params);
    }
    return api.get("/roles", { params });
  },

  /**
   * Add a new role
   */
  AddRoles: (formData) => {
    return api.post("/addRole", formData);
  },

  /**
   * Update an existing role
   */
  UpdateRoles: (editId, formData) => {
    return api.post(`/updateRole/${editId}`, formData);
  },

  /**
   * Get a role by ID
   */
  getRolesById: async (editId) => {
    return api.get(`/getRoleById/${editId}`);
  },

  /**
   * Delete a role by ID
   */
  DeleteRolesById: (deleteId) => {
    return api.delete(`/deleteRole/${deleteId}`);
  }
};

// ============================================
// Simple Users Service (for dropdowns, etc.)
// ============================================

export const UsersServices = {
  /**
   * Get all users (simple list without pagination)
   */
  users: () => {
    return api.get("/users");
  }
};
