"use client";

import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformInvoicesView } from "@/components/platform-admin/PlatformInvoicesView";

export default function PlatformAdminInvoicesPage() {
  return (
    <PlatformAdminShell>
      {({ isRtl }) => <PlatformInvoicesView isRtl={isRtl} />}
    </PlatformAdminShell>
  );
}
