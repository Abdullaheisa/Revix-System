"use client";

import { useParams } from "next/navigation";
import { PlatformAdminShell } from "@/components/platform-admin/PlatformAdminShell";
import { PlatformCompanyDetailView } from "@/components/platform-admin/PlatformCompanyDetailView";

export default function PlatformAdminCompanyPage() {
  const params = useParams<{ companyId: string }>();
  const companyId = typeof params?.companyId === "string" ? params.companyId : "";

  return (
    <PlatformAdminShell>
      {({ isRtl }) => (
        <PlatformCompanyDetailView companyId={companyId} isRtl={isRtl} />
      )}
    </PlatformAdminShell>
  );
}
