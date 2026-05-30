import { Outlet, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Layout } from "../components/Layout";
import { UserSelector } from "../components/UserSelector";
import { useRanking } from "../hooks/useRanking";
import { useUserStore } from "../store/userStore";

function RootComponent() {
  const activeUserId = useUserStore((s) => s.activeUserId);
  const { applyMonthlyDecay } = useRanking();

  // Apply monthly decay on app load
  useEffect(() => {
    if (activeUserId) {
      applyMonthlyDecay();
    }
  }, [activeUserId, applyMonthlyDecay]);

  if (!activeUserId) {
    return <UserSelector />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
