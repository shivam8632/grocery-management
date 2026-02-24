import { generateMeta } from "@/lib/utils";

export async function generateMetadata() {
  return generateMeta({
    title: "Authentication",
    description: "Login, register, and manage your account",
    canonical: "/login"
  });
}

export default function AuthLayout({ children }) {
  return <>{children}</>;
}
