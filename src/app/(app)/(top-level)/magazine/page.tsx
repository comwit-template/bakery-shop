import { buildMetadata } from "@/lib/seo";
import Magazine from "@/services/app/page/magazine";

export const metadata = buildMetadata({ title: "매거진", path: "/magazine" });

export default function Page() {
  return <Magazine />;
}
