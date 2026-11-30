"use client";

import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformResourcesView } from "@/components/platform-admin/PlatformResourcesView";

export default function PlatformAdminResourcesPage() {
  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformResourcesView isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
