import {
  RouterProvider,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Route as rootRoute } from "./routes/__root";
import { DiaryPage } from "./routes/diary";
import { HomePage } from "./routes/index";
import ProjectPlannerPage from "./routes/project-planner";
import { RankingPage } from "./routes/ranking";
import { StatsPage } from "./routes/stats";
import { TodoPage } from "./routes/todo";

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const statsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/stats",
  component: StatsPage,
});

const rankingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/ranking",
  component: RankingPage,
});

const diaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/diary",
  component: DiaryPage,
});
const todoRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/todo",
  component: TodoPage,
});

const projectPlannerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/project-planner",
  component: ProjectPlannerPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  statsRoute,
  rankingRoute,
  diaryRoute,
  todoRoute,
  projectPlannerRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
