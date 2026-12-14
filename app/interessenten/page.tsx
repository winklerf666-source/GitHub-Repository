import { redirect } from "next/navigation";
import { getCurrentUser } from "../../lib/auth";
import InteressentenClient from "./InteressentenClient";

export default async function InteressentenPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return <InteressentenClient />;
}
