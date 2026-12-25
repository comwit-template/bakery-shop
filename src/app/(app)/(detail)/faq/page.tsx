import { DetailScreen } from "@/lib/components/ui/app-screen";
import { buildMetadata } from "@/lib/seo";
import Faq from "@/services/app/page/faq";

export const metadata = buildMetadata({ title: "자주 묻는 것", path: "/faq" });

export default function Page() {
  return (
    <DetailScreen fallback="/account" title="자주 묻는 것">
      <Faq />
    </DetailScreen>
  );
}
