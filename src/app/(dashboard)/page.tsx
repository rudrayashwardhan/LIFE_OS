import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { PrioritiesWidget } from "@/components/dashboard/PrioritiesWidget";
import { DeadlinesWidget } from "@/components/dashboard/DeadlinesWidget";
import { GoalProgressWidget } from "@/components/dashboard/GoalProgressWidget";
import { CalendarPreviewWidget } from "@/components/dashboard/CalendarPreviewWidget";
import { HabitsTodayWidget } from "@/components/dashboard/HabitsTodayWidget";

export default function TodayPage() {
  return (
    <div className="space-y-6">
      <WelcomeBanner />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PrioritiesWidget />
        </div>
        <div className="space-y-5 lg:col-span-5">
          <CalendarPreviewWidget />
          <HabitsTodayWidget />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <DeadlinesWidget />
        </div>
        <div className="lg:col-span-6">
          <GoalProgressWidget />
        </div>
      </div>
    </div>
  );
}
