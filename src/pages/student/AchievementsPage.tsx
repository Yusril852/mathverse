import { AppShell } from "@/components/AppShell";
import { ProgressPanel } from "@/components/ProgressPanel";

export function AchievementsPage() {
  return (
    <AppShell>
      <h1>Prestasi</h1>
      <ProgressPanel detailed />
    </AppShell>
  );
}
