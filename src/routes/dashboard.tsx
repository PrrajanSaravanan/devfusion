import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAuth } from "@/store/auth";
import { isFreelancerOnlyDashboardPath } from "@/lib/dashboard-variant";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: ({ location }) => {
    const role = useAuth.getState().user?.role;
    if (role === "client" && isFreelancerOnlyDashboardPath(location.pathname)) {
      throw redirect({ to: "/client" });
    }
  },
  component: () => <Outlet />,
});
