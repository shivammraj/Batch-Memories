import { Suspense } from "react";
import { redirect } from "next/navigation";

async function RedirectInner({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactNode> {
  const { id } = await params;
  redirect(`/chapters/${id}`);
}

export default function LegacyChapterRedirect({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={null}>
      <RedirectInner params={params} />
    </Suspense>
  );
}
