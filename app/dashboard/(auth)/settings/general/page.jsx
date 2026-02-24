
import { generateMeta } from "@/lib/utils";
import GeneralSettingsPage from "./generalPage";

export async function generateMetadata() {
  return generateMeta({
    title: "General Settings",
    description: "Add a new admin user to the system.",
    robots: {
      index: false,
      follow: false
    }
  });
}

export default function GeneralSettingsPageWrapper() {
  return <GeneralSettingsPage />;
}