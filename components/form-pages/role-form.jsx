"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  FormInputController,
  FormTextAreaController,
  FormCheckboxController
} from "@/components/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWatch } from "react-hook-form";

const RoleForm = ({ form, isLoadingPermission }) => {
  const permissions = useWatch({
    control: form.control,
    name: "permissions",
  }) || [];

  const isPermissionChecked = (value) => value !== false;

  const VISIBLE_ACTIONS = ["view", "create", "edit", "delete"];

const isModuleAllChecked = (perm) =>
  VISIBLE_ACTIONS.every(
    (action) => perm.permissions[action] === true
  );

  const isGlobalAllChecked =
    permissions.length > 0 &&
    permissions.every(isModuleAllChecked);

  // Toggle ALL modules
  const handleGlobalAllChange = (checked) => {
  form.setValue(
    "permissions",
    permissions.map((mod) => ({
      ...mod,
      permissions: Object.fromEntries(
        Object.keys(mod.permissions).map((a) => [a, checked])
      ),
    })),
    { shouldDirty: true }
  );
};

const handleModuleAllChange = (index, checked) => {
  form.setValue(
    `permissions.${index}.permissions`,
    Object.fromEntries(
      Object.keys(permissions[index].permissions).map((a) => [a, checked])
    ),
    { shouldDirty: true }
  );
};

  return (
    <div className="space-y-6">
      {/* BASIC INFO */}
      <div className="space-y-4">
        <FormInputController
          name="roleName"
          form={form}
          label="Name*"
          placeholder="Role name"
          required
        />

        <FormTextAreaController
          name="description"
          form={form}
          label="Description"
          placeholder="Short description"
        />

        <FormCheckboxController
          name="status"
          form={form}
          label="Is Active?"
        />
      </div>

      {/* PERMISSIONS */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Permission Flags</CardTitle>

          <div className="flex items-center gap-2">
            <Checkbox
              checked={isGlobalAllChecked}
              onCheckedChange={(checked) =>
                handleGlobalAllChange(checked === true)
              }
            />
            <span className="text-sm font-medium">All Permissions</span>
          </div>
        </CardHeader>

        <CardContent>
          <div className="text-muted-foreground mb-4 grid grid-cols-6 text-sm font-medium">
            <div>Module</div>
            <div>View</div>
            <div>Create</div>
            <div>Edit</div>
            <div>Delete</div>
          </div>

          <div className="divide-y">
            {isLoadingPermission && (
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading permissions...</p>
                </div>
              </div>
            )}
            {permissions.map((perm, idx) => (
              <div key={perm.module} className="grid grid-cols-6 items-center py-3">
                {/* MODULE + SELECT ALL */}
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isModuleAllChecked(perm)}
                    onCheckedChange={(checked) =>
                      handleModuleAllChange(idx, checked)
                    }
                  />
                  <span className="font-medium capitalize">
                    {perm.module}
                  </span>
                </div>

                {/* ACTION CHECKBOXES */}
                {["view", "create", "edit", "delete"].map((action) => (
                  <FormCheckboxController
                    key={action}
                    name={`permissions.${idx}.permissions.${action}`}
                    form={form}
                    transform={{
                      input: (value) => value !== false,
                      output: (checked, field) =>
                        checked ? field.value ?? true : false
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoleForm;
