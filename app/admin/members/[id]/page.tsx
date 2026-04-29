import { getCurrentUser } from "@/lib/auth/utils";
import { getMember } from "@/lib/actions/member";
import { MemberDetails } from "@/components/admin/member-details";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type MemberDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function MemberDetailPage({
  params,
}: MemberDetailPageProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  const { id } = await params;
  const member = await getMember(id, currentUser.profile.tenantId);

  if (!member) {
    notFound();
  }

  return (
    <div>
      <Link
        href="/admin/members"
        className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        data-testid="back-to-members"
      >
        <ChevronLeft className="mr-0.5 size-4" />
        Back to Members
      </Link>

      <MemberDetails member={member} />
    </div>
  );
}
