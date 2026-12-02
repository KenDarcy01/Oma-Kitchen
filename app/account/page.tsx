import type { Metadata } from "next";
import { Account } from "@/components/Account";

export const metadata: Metadata = { title: "Admin sign in" };

export default function Page() {
  return (
    <div className="wrap">
      <Account />
    </div>
  );
}
