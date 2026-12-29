import { Review } from "@/components/sections/recall";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/metadata";

export const metadata = { ...pageMetadata("Review", "Recall the lessons you have read, one question at a time.", "/review"), robots: { index: false } };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Review">Remembering is what makes a lesson stay. Each lesson you have read comes back here with one question.</PageHeader>
      <Review />
    </>
  );
}
