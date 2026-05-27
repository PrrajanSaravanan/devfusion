import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/client")({
  beforeLoad: () => {
    const role = useAuth.getState().user?.role;
    if (role === "freelancer") {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: () => <Outlet />,
});
