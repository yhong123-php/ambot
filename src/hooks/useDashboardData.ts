import { localDb } from "@/lib/localDb";
import { useAuth } from "./useAuth";

export function useDashboardData() {
  const { user, userRole } = useAuth();
  const isAdmin = userRole === "admin";
  const isStaff = userRole === "staff";

  const allRequests = localDb.getAll('service_requests');
  const requests = (isAdmin || isStaff) ? allRequests : allRequests.filter((r) => r.user_id === user?.id);

  const total = requests.length;
  const pending = requests.filter((r) => r.status === "Pending").length;
  const completed = requests.filter((r) => r.status === "Completed").length;
  const inProgress = requests.filter((r) => r.status === "In Progress").length;

  const now = new Date();
  const monthlyRequests = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const monthStr = d.toLocaleString("default", { month: "short" });
    const count = requests.filter((r: any) => {
      const rd = new Date(r.created_at);
      return rd.getMonth() === d.getMonth() && rd.getFullYear() === d.getFullYear();
    }).length;
    return { month: monthStr, count };
  });

  const typeCounts: Record<string, number> = {};
  requests.forEach((r: any) => {
    typeCounts[r.type] = (typeCounts[r.type] || 0) + 1;
  });
  const requestsByType = Object.entries(typeCounts).map(([type, count]) => ({ type, count }));

  const allComplaints = localDb.getAll('complaints');
  const complaints = (isAdmin || isStaff) ? allComplaints : allComplaints.filter((c) => c.user_id === user?.id);
  const complaintCount = complaints.length;

  const residentCount = (isAdmin || isStaff) ? localDb.count('residents') : 0;

  const recentRequests = requests
    .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4);

  return {
    requestStats: { total, pending, completed, inProgress, monthlyRequests, requestsByType },
    complaintCount,
    residentCount,
    recentRequests,
    isLoading: false,
  };
}
