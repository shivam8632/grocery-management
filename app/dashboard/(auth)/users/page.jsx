import { Suspense } from "react";
import Users from "./Users";
import { generateMeta } from "@/lib/utils";

export async function generateMetadata() {
  return generateMeta({
    title: "Admin Users",
    description: "Manage admin users, roles, and permissions.",
    canonical: "/users"
  });
}

export default function UsersPage() {
  return (
    <Suspense fallback={<div className="p-4">Loading...</div>}>
      <Users />
    </Suspense>
  );
}
