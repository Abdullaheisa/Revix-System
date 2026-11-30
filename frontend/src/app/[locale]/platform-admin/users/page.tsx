"use client";

import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformUsersView } from "@/components/platform-admin/PlatformUsersView";

export default function PlatformUsersPage() {
  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformUsersView isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
