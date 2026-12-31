import { Navigate, useSearchParams } from "react-router-dom";
import Designer from "../components/Designer.jsx";
import { useTitle } from "../hooks.js";
import { useSite } from "../site.jsx";

export default function Design() {
  const { home, shop, sections } = useSite();
  useTitle(`${home.designer.title} | ${shop.name}`);
  const [params] = useSearchParams();
  if (!sections.designer) return <Navigate to="/" replace />; // switched off in the admin panel
  return <div className="designpage"><Designer key={params.get("type")} startWith={params.get("type") || undefined} heading="h1" /></div>;
}
