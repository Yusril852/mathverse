import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LandingPage } from "@/pages/LandingPage";
import { HubPage } from "@/pages/student/HubPage";
import { SystemStatusPage } from "@/pages/SystemStatusPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/hub" element={<HubPage />} />
        <Route path="/status" element={<SystemStatusPage />} />
      </Routes>
    </BrowserRouter>
  );
}
