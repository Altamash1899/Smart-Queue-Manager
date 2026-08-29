import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard — Smart Queue Manager" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
