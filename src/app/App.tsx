import { WorldAudio } from "@/components/AudioMenu";
import { Shop } from "@/marketplace/Shop";
import { AlgebraPage } from "@/pages/AlgebraPage";
import { LeaderboardPage } from "@/pages/LeaderboardPage";
import { AchievementsPage } from "@/pages/student/AchievementsPage";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { RequireHome } from "@/components/RequireHome";
import { InactivePage } from "@/pages/InactivePage";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { SystemStatusPage } from "@/pages/SystemStatusPage";
import { AdminPage } from "@/pages/admin/AdminPage";
import { HubPage } from "@/pages/student/HubPage";
import { StudentHome } from "@/pages/student/StudentHome";
import { AuthProvider } from "./AuthProvider";
import { ROUTES } from "./routes";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WorldAudio />
        <Routes>
          <Route
            path={ROUTES.shop}
            element={
              <RequireHome allow={["/student"]}>
                <Shop />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.statistics}
            element={
              <RequireHome allow={["/student", "/admin"]}>
                <AlgebraPage key="statistics" statistics />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.geometry}
            element={
              <RequireHome allow={["/student", "/admin"]}>
                <AlgebraPage key="geometry" geometry />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.algebra}
            element={
              <RequireHome allow={["/student", "/admin"]}>
                <AlgebraPage />
              </RequireHome>
            }
          />
          <Route path={ROUTES.landing} element={<LandingPage />} />
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path="/activate" element={<Navigate to="/login" replace />} />
          <Route path={ROUTES.status} element={<SystemStatusPage />} />
          <Route path={ROUTES.onboarding} element={<OnboardingPage />} />
          <Route
            path={ROUTES.inactive}
            element={
              <RequireHome allow={["/inactive"]}>
                <InactivePage />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.student}
            element={
              <RequireHome allow={["/student"]}>
                <StudentHome />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.achievements}
            element={
              <RequireHome allow={["/student"]}>
                <AchievementsPage />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.leaderboard}
            element={
              <RequireHome allow={["/student", "/admin"]}>
                <LeaderboardPage />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.hub}
            element={
              <RequireHome allow={["/student", "/admin"]}>
                <HubPage />
              </RequireHome>
            }
          />
          <Route
            path={ROUTES.admin}
            element={
              <RequireHome allow={["/admin"]}>
                <AdminPage />
              </RequireHome>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
