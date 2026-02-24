/**
 * Validation Schemas Module
 *
 * This module exports all validation schemas organized by feature/domain.
 * Each validation file should be imported and re-exported here for easy access.
 */

// User validations
export * from "./user.validation";

// Contact validations (for parents)
export * from "./contact.validation";
// export * from "./product.validation";
// export * from "./order.validation";
