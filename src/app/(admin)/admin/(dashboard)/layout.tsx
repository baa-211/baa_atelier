import { redirect } from "next/navigation";
import { isOpenDevMode, isSignedIn } from "@/lib/admin/auth";
import { isContentWritable } from "@/content/store";
import { AdminSidebar } from "@/components/admin/sidebar";

/** The admin reads the session cookie and the filesystem on every request. */
export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  if (!(await isSignedIn())) redirect("/admin/login");

  const [openDev, writable] = [isOpenDevMode(), await isContentWritable()];

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar />

      <div className="flex-1 lg:min-w-0">
        {openDev && (
          <p className="bg-clay/25 px-5 py-2.5 text-center text-sm text-ink sm:px-8">
            No <code>ADMIN_PASSWORD</code> is set, so the admin is unlocked for local
            development. Set one before deploying.
          </p>
        )}
        {!writable && (
          <p className="bg-[#a33b2a]/15 px-5 py-2.5 text-center text-sm text-ink sm:px-8">
            The content files are read-only in this environment, so saving will fail.
            Run the admin locally to make edits.
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
