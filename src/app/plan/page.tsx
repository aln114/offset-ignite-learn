import { Plan } from "@/components/sections/plan";
import { PlanSettings, StreakCard, TodayCard, WeekList } from "@/components/sections/study-days";
import { PageHeader } from "@/components/ui/page-header";
import { planWeeks } from "@/data/tracks";
import { boardPaths, scheduleData, toBoardTrack } from "@/lib/board";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Study plan", "A daily and weekly study plan that fits the time you have, with a streak, reviews and the whole course at a glance.", "/plan");

export default function PlanPage() {
  return (
    <>
      <PageHeader title="Study plan">Choose what to follow and how long you have. The plan fills your days, ticks itself off as you study, and moves along when you miss one.</PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4">
          <TodayCard data={scheduleData} />
          <WeekList data={scheduleData} />
        </div>
        <div className="grid gap-4">
          <StreakCard />
          <PlanSettings data={scheduleData} />
        </div>
      </div>
      <Plan paths={boardPaths} weeks={planWeeks.map((week) => week.map((track) => ({ track: toBoardTrack(track), questionIds: track.questions.map((question) => question.id) })))} />
    </>
  );
}
