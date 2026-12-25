import { DetailScreen } from "@/lib/components/ui/app-screen";
import { buildMetadata } from "@/lib/seo";
import Notices from "@/services/app/page/notices";

export const metadata = buildMetadata({ title: "공지", path: "/notices" });

export default function Page() {
  return (
    <DetailScreen fallback="/account" title="공지">
      <Notices />
    </DetailScreen>
  );
}
