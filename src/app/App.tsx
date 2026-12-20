import { BrowserRouter, Route, Routes } from "react-router-dom";
import { RequireRole } from "@/components/RequireRole";
import { ActivatePage } from "@/pages/ActivatePage";
import { LandingPage } from "@/pages/LandingPage";
import { LoginPage } from "@/pages/LoginPage";
import { SystemStatusPage } from "@/pages/SystemStatusPage";
import { AdminPage } from "@/pages/admin/AdminPage";
import { GuardianPage } from "@/pages/guardian/GuardianPage";
import { HubPage } from "@/pages/student/HubPage";
import { StudentHome } from "@/pages/student/StudentHome";
import { TeacherPage } from "@/pages/teacher/TeacherPage";
import { AuthProvider } from "./AuthProvider";

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/activate" element={<ActivatePage />} />
          <Route path="/status" element={<SystemStatusPage />} />
          <Route
            path="/student"
            element={
              <RequireRole roles={["student"]}>
                <StudentHome />
              </RequireRole>
            }
          />
          <Route
            path="/hub"
            element={
              <RequireRole roles={["student", "teacher", "schoolAdmin", "superAdmin"]}>
                <HubPage />
              </RequireRole>
            }
          />
          <Route
            path="/teacher"
            element={
              <RequireRole roles={["teacher"]}>
                <TeacherPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireRole roles={["schoolAdmin", "superAdmin"]}>
                <AdminPage />
              </RequireRole>
            }
          />
          <Route
            path="/guardian"
            element={
              <RequireRole roles={["guardian"]}>
                <GuardianPage />
              </RequireRole>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
