"use client";

import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformLimitsView } from "@/components/platform-admin/PlatformLimitsView";

export default function PlatformAdminLimitsPage() {
  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformLimitsView isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
