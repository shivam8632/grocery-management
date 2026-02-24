import { generateMeta } from "@/lib/utils";
import { GroceryDashboard } from "../components";

export async function generateMetadata() {
  return generateMeta({
    title: "Dashboard | Grocery Management",
    description: "Grocery store dashboard with inventory, sales, and revenue overview.",
    canonical: "/dashboard"
  });
}

export default function Page() {
  return <GroceryDashboard />;
}
