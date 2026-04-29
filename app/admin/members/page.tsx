import { getCurrentUser } from "@/lib/auth/utils";
import { getMembers } from "@/lib/actions/member";
import { MemberTable } from "@/components/admin/member-table";
import { redirect } from "next/navigation";

type MembersPageProps = {
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

export default async function MembersPage({ searchParams }: MembersPageProps) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  const params = await searchParams;
  const search = params.search ?? "";
  const status = params.status ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 20;

  const { members, totalCount } = await getMembers(
    currentUser.profile.tenantId,
    { search, status, page, pageSize }
  );

  return (
    <div>
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Members</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your gym members
        </p>
      </div>

      <MemberTable
        members={members}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        search={search}
        status={status}
      />
    </div>
  );
}
