import { redirect } from "next/navigation";

export default function Page() {
  // The shop context is now in the subdomain; redirect /home → /
  redirect(`/`);
}
