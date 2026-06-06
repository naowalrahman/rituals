import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Layout } from "./components/Layout";
import { TodayPage } from "./pages/TodayPage";
import { InsightsPage } from "./pages/InsightsPage";
import { RoutinesPage } from "./pages/RoutinesPage";

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: "/", element: <TodayPage /> },
      { path: "/insights", element: <InsightsPage /> },
      { path: "/routines", element: <RoutinesPage /> },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
