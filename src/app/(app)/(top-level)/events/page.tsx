import { buildMetadata } from "@/lib/seo";
import Events from "@/services/app/page/events";

export const metadata = buildMetadata({ title: "이벤트", path: "/events" });

export default function Page() {
  return <Events />;
}
