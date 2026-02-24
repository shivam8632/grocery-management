"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import { User, Lock, Shield, Check, X } from "lucide-react";
import {
  FormCheckboxController,
  FormInputController,
  FormSelectController,
  FormProfilePhotoController
} from "@/components/form";
import { useGlobalConstantsHelpers } from "@/hooks/use-global-constants";
import { RolesServices } from "@/services/api";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// ============================================
// Constants
// ============================================

const FALLBACK_ROLES = [
  { value: "1", label: "Super Admin" },
  { value: "2", label: "Manager" },
  { value: "3", label: "Agent" }
];

// ============================================
// Helper Functions
// ============================================

const transformRolesToOptions = (roles) => {
  return roles
    .map((role) => ({
      value: (role.id ?? role.roleId ?? "").toString(),
      label: role.name ?? role.roleName ?? ""
    }))
    .filter((role) => role.value.trim() !== "" && role.label.trim() !== "");
};

const transformUserTypesToOptions = (userTypes) => {
  if (!userTypes || userTypes.length === 0) {
    return [];
  }

  if (typeof userTypes[0] === "object" && "value" in userTypes[0]) {
    return userTypes.map((type) => ({
      value: type.value,
      label: type.label
    }));
  }

  return userTypes.map((type) => {
    const formattedLabel = type
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim();

    return {
      value: type,
      label: formattedLabel
    };
  });
};

// ============================================
// Sub Components
// ============================================

const SectionHeader = ({ icon, title, description }) => (
  <div className="flex items-center gap-3 mb-4">
    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
      {icon}
    </div>
    <div>
      <h3 className="font-semibold text-base">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
    </div>
  </div>
);

const PasswordStrength = ({ password }) => {
  const requirements = [
    { label: "8+ characters", regex: /.{8,}/, met: false },
    { label: "Uppercase", regex: /[A-Z]/, met: false },
    { label: "Lowercase", regex: /[a-z]/, met: false },
    { label: "Number", regex: /[0-9]/, met: false },
    { label: "Special char", regex: /[^A-Za-z0-9]/, met: false }
  ].map((req) => ({ ...req, met: req.regex.test(password) }));

  const strength = requirements.filter((r) => r.met).length;
  const strengthPercent = (strength / requirements.length) * 100;

  const getStrengthColor = () => {
    if (strength <= 1) return "bg-red-500";
    if (strength <= 2) return "bg-orange-500";
    if (strength <= 3) return "bg-yellow-500";
    if (strength <= 4) return "bg-lime-500";
    return "bg-green-500";
  };

  const getStrengthLabel = () => {
    if (strength <= 1) return "Very Weak";
    if (strength <= 2) return "Weak";
    if (strength <= 3) return "Fair";
    if (strength <= 4) return "Good";
    return "Strong";
  };

  if (!password) return null;

  return (
    <div className="mt-3 space-y-3">
      {/* Strength Bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Password Strength</span>
          <span className={cn(
            "font-medium",
            strength <= 2 ? "text-red-600" : strength <= 3 ? "text-yellow-600" : "text-green-600"
          )}>
            {getStrengthLabel()}
          </span>
        </div>
        <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
          <div
            className={cn("h-full transition-all duration-300 rounded-full", getStrengthColor())}
            style={{ width: `${strengthPercent}%` }}
          />
        </div>
      </div>

      {/* Requirements Checklist */}
      <div className="flex flex-wrap gap-2">
        {requirements.map((req) => (
          <div
            key={req.label}
            className={cn(
              "flex items-center gap-1 text-xs px-2 py-1 rounded-full transition-colors",
              req.met
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-muted text-muted-foreground"
            )}
          >
            {req.met ? (
              <Check className="h-3 w-3" />
            ) : (
              <X className="h-3 w-3" />
            )}
            {req.label}
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================
// Main Component
// ============================================

const UserForm = ({ form, userId, initialProfilePhoto = null }) => {
  const [roles, setRoles] = useState([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);

  const { userTypes: userTypesFromAPI, isLoading: isLoadingConstants } = useGlobalConstantsHelpers();

  const userTypes = useMemo(
    () => transformUserTypesToOptions(userTypesFromAPI || []),
    [userTypesFromAPI]
  );

  // Watch password for strength indicator
  const watchedPassword = form.watch("password") || "";
  const watchedName = form.watch("name") || "";

  // Fetch roles on mount
  const fetchRoles = useCallback(async () => {
    setIsLoadingRoles(true);
    try {
      const response = await RolesServices.roles();
      const rolesData = response?.data?.data || response?.data || [];
      const processedRoles = transformRolesToOptions(rolesData);
      setRoles(processedRoles.length > 0 ? processedRoles : FALLBACK_ROLES);
    } catch {
      setRoles(FALLBACK_ROLES);
    } finally {
      setIsLoadingRoles(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    if (userTypes.length === 0) return;
    const currentValue = form.getValues("userType");
    const isValidValue = userTypes.some((opt) => opt.value === currentValue);
    if (currentValue && isValidValue) {
      form.setValue("userType", currentValue, {
        shouldDirty: false,
        shouldTouch: false
      });
    }
  }, [userTypes, form]);

  const isEditMode = Boolean(userId);
  const rolesPlaceholder = isLoadingRoles ? "Loading roles..." : "Select Role";

  return (
    <div className="space-y-8">
      {/* Profile Section - Two Column Layout */}
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Left Column - Profile Photo */}
        <div className="flex flex-col items-center rounded-xl border bg-muted/30 p-6">
          <FormProfilePhotoController
            name="profilePhoto"
            form={form}
            accept="image/png,image/jpeg,image/jpg"
            maxSize={5 * 1024 * 1024}
            initialValue={initialProfilePhoto}
            fallbackText={watchedName}
          />
        </div>

        {/* Right Column - Basic Info */}
        <div className="space-y-6">
          <SectionHeader
            icon={<User className="h-5 w-5" />}
            title="Basic Information"
            description="Enter the user's personal details"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInputController
              name="name"
              form={form}
              label="Full Name"
              placeholder="John Doe"
              required
            />
            <FormInputController
              name="phone"
              form={form}
              label="Phone Number"
              type="tel"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <FormInputController
            name="email"
            form={form}
            label="Email Address"
            type="email"
            placeholder="john.doe@example.com"
            required
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelectController
              name="userType"
              form={form}
              label="User Type"
              placeholder={isLoadingConstants ? "Loading..." : "Select user type"}
              options={userTypes}
              disabled={isLoadingConstants}
              required
            />
            {isEditMode && (
              <FormSelectController
                name="roleId"
                form={form}
                label="Role"
                placeholder={rolesPlaceholder}
                options={roles}
                required
                disabled={isLoadingRoles || roles.length === 0}
              />
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* Security Section */}
      <div className="space-y-6">
        <SectionHeader
          icon={<Lock className="h-5 w-5" />}
          title={isEditMode ? "Change Password" : "Set Password"}
          description={isEditMode ? "Leave blank to keep the current password" : "Create a secure password for the account"}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FormInputController
              name="password"
              form={form}
              label={isEditMode ? "New Password" : "Password"}
              type="password"
              placeholder="Enter password"
              required={!isEditMode}
            />
          </div>
          <div>
            <FormInputController
              name="confirmPassword"
              form={form}
              label="Confirm Password"
              type="password"
              placeholder="Confirm password"
              required={!isEditMode}
              onChange={(value) => {
                const password = form.getValues("password");
                if (value && password && value !== password) {
                  form.setError("confirmPassword", {
                    type: "manual",
                    message: "Passwords do not match."
                  });
                } else if (value && password && value === password) {
                  const error = form.formState.errors.confirmPassword;
                  if (error?.message === "Passwords do not match.") {
                    form.clearErrors("confirmPassword");
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Password Strength Indicator (only for add mode or when password is being changed) */}
        {(!isEditMode || watchedPassword) && (
          <PasswordStrength password={watchedPassword} />
        )}
      </div>

      <Separator />

      {/* Account Status Section */}
      <div className="space-y-6">
        <SectionHeader
          icon={<Shield className="h-5 w-5" />}
          title="Account Status"
          description="Control whether this account is active"
        />

        <label className="flex items-center justify-between rounded-lg border p-4 bg-muted/30 cursor-pointer" id="status">
          <div className="space-y-0.5">
            <span className="text-sm font-medium">Account Active</span>
            <p className="text-sm text-muted-foreground">
              Inactive accounts cannot log in to the system
            </p>
          </div>
          <FormCheckboxController
            name="status"
            form={form}
            label=""
          />
        </label>
      </div>
    </div>
  );
};

export default UserForm;
