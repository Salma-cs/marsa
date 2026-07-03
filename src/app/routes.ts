import { createBrowserRouter } from "react-router";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Upload from "./pages/Upload";
import Dashboard from "./pages/Dashboard";
import Insights from "./pages/Insights";
import Decision from "./pages/Decision";
import Recommendations from "./pages/Recommendations";
import Report from "./pages/Report";
import Settings from "./pages/Settings";

export const router = createBrowserRouter([
  { path: "/", Component: Landing },
  { path: "/login", Component: Login },
  { path: "/upload", Component: Upload },
  { path: "/dashboard", Component: Dashboard },
  { path: "/insights", Component: Insights },
  { path: "/decision", Component: Decision },
  { path: "/recommendations", Component: Recommendations },
  { path: "/report", Component: Report },
  { path: "/settings", Component: Settings },
]);
