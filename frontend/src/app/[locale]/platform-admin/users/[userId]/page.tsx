"use client";

import { useParams } from "next/navigation";
import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformUserDetailView } from "@/components/platform-admin/PlatformUserDetailView";

export default function PlatformUserDetailPage() {
  const params = useParams<{ userId: string }>();
  const userId = String(params?.userId || "");

  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformUserDetailView userId={userId} isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
