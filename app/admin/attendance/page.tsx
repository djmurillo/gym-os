import { getCurrentUser } from "@/lib/auth/utils";
import { redirect } from "next/navigation";
import {
  getAttendanceStats,
  getActiveMembers,
  getAttendanceLogs,
} from "@/lib/actions/attendance";
import { attendanceHistoryQuerySchema } from "@/lib/validators/attendance";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AttendanceCurrent } from "@/components/admin/attendance-current";
import { AdminCheckInForm } from "@/components/admin/admin-checkin-form";
import { AttendanceHistory } from "@/components/admin/attendance-history";

type AttendancePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AttendancePage({
  searchParams,
}: AttendancePageProps) {
  const params = await searchParams;
  const currentUser = await getCurrentUser();

  if (!currentUser?.profile) {
    redirect("/login");
  }

  const { tenantId, locationId } = currentUser.profile;

  if (!locationId) {
    return (
      <div data-testid="attendance-no-location">
        <h1 className="text-2xl font-semibold tracking-tight">Attendance</h1>
        <p className="mt-2 text-muted-foreground">
          Please configure your location first before tracking attendance.
        </p>
      </div>
    );
  }

  const tab =
    params.tab === "history" ? "history" : "current";

  const [stats, activeMembers] = await Promise.all([
    getAttendanceStats(tenantId, locationId),
    getActiveMembers(tenantId, locationId),
  ]);

  // Parse history filters only if on history tab
  let historyData = null;
  if (tab === "history") {
    const query = attendanceHistoryQuerySchema.safeParse({
      search: typeof params.search === "string" ? params.search : "",
      status: typeof params.status === "string" ? params.status : "all",
      dateFrom: typeof params.dateFrom === "string" ? params.dateFrom : "",
      dateTo: typeof params.dateTo === "string" ? params.dateTo : "",
      page: typeof params.page === "string" ? params.page : "1",
    });

    const filters = query.success
      ? query.data
      : { search: "", status: "all" as const, dateFrom: "", dateTo: "", page: 1, pageSize: 20 };

    historyData = await getAttendanceLogs(tenantId, locationId, filters);
  }

  return (
    <div data-testid="attendance-page">
      <h1 className="text-2xl font-semibold tracking-tight">Attendance</h1>

      <Tabs defaultValue={tab} className="mt-4">
        <TabsList>
          <TabsTrigger
            value="current"
            data-testid="tab-current"
          >
            Current
          </TabsTrigger>
          <TabsTrigger
            value="history"
            data-testid="tab-history"
          >
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="current">
          <div className="mt-4 space-y-4">
            <AttendanceCurrent
              stats={stats}
              activeMembers={activeMembers}
            />
            <AdminCheckInForm />
          </div>
        </TabsContent>

        <TabsContent value="history">
          <div className="mt-4">
            <AttendanceHistory
              data={historyData}
              filters={{
                search: typeof params.search === "string" ? params.search : "",
                status: typeof params.status === "string" ? params.status : "all",
                dateFrom: typeof params.dateFrom === "string" ? params.dateFrom : "",
                dateTo: typeof params.dateTo === "string" ? params.dateTo : "",
              }}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
