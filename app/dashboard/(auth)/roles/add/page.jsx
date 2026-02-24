"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ChevronLeft, Loader2Icon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { toast } from "sonner";
import { useGlobalConstants, usePermissions } from "@/contexts/global-constants-provider";
import { NoPermissionView } from "@/components/NoPermissionView";
import UserServices, { RolesServices } from "@/services/api/user.service";
import RoleForm from "@/components/form-pages/role-form";
import { PERMISSIONS } from "@/components/static-values";
import { roleSchema } from "@/lib/validations/role.validation";
import { zodResolver } from "@hookform/resolvers/zod";
import PermissionServices from "@/services/api/permissions.service";

export default function AddRolePage() {
  const router = useRouter();
  const { refreshConstants } = useGlobalConstants();
  const { can, permissions } = usePermissions();
  const canCreate = Array.isArray(permissions) && permissions.length > 0 && can("roles", "create");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!canCreate) {
      router.replace("/dashboard/roles");
    }
  }, [canCreate, router]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [permissionsData, setPermissionsData] = useState([])
  const [isLoadingPermission, setIsLoadingPermission] = useState(false);

  const form = useForm({
    mode: "onChange",
    resolver: zodResolver(roleSchema),

    defaultValues: {
      roleName: "",
      description: "",
      status: true,
      permissions: []
    }
  });

  const normalizePermissions = (modules) =>
    modules.map((m) => ({
      module: m.module,
      permissions: m.permissions.reduce((acc, p) => {
        acc[p.action] = false;
        return acc;
      }, {})
    }));

  const fetchPermissions = async () => {
    setIsLoadingPermission(true);
    try {
      const response = await PermissionServices.GetAllPermissions();
      const modules = response?.data?.data?.superAdmin || [];

      setPermissionsData(modules);

      form.reset({
        roleName: "",
        description: "",
        status: true,
        permissions: normalizePermissions(modules)
      });
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingPermission(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  // submit add form
  async function onSubmit(data) {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", data.roleName);
      formData.append("description", data.description || "");
      formData.append("status", data.status ? "Active" : "Inactive");
      formData.append("is_active", data.status ? "1" : "0");

      const permissionsPayload = data.permissions.map((perm) => ({
        module: perm.module,
        ...perm.permissions
      }));

      formData.append("permissions", JSON.stringify(permissionsPayload));

      const allPermissions =
        data.permissions.length > 0 &&
        data.permissions.every((perm) =>
          Object.values(perm.permissions).every(Boolean)
        );


      formData.append("all_permissions", allPermissions ? "1" : "0");

      const response = await RolesServices.AddRoles(formData);

      await refreshConstants();
      toast.success(response?.data?.message || "Role created successfully!");
      await new Promise((r) => setTimeout(r, 0));
      router.push("/dashboard/roles");
      router.refresh();
    } catch (error) {
      console.error("Error adding role:", error);
      toast.error(error?.response?.message || error?.message);
    } finally {
      setIsLoading(false);
    }
  }

  if (!canCreate) {
    return (
      <NoPermissionView />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/roles" className="bg-white border shadow-sm">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">Add New Role</h1>
      </div>

      <Card>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <RoleForm form={form} isLoadingPermission={isLoadingPermission} />

              <div className="flex justify-end gap-4 pt-4">
                <Button type="button" variant="outline" asChild disabled={isLoading}>
                  <Link href="/dashboard/roles">Cancel</Link>
                </Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
                      Adding Role...
                    </>
                  ) : (
                    "Add Role"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
