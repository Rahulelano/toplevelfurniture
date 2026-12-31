import { Link } from "react-router-dom";
import { useSite } from "../site.jsx";

// Shop name styled like the visiting card: the last word goes on the second line
export default function Brand() {
  const { shop } = useSite(), words = shop.name.split(" "), last = words.length > 1 ? words.pop() : "";
  return (
    <Link className="brand" to="/" aria-label={`${shop.name}, home`}>
      <img src="/logo.png" alt="" width="63" height="58" />
      <span className="name"><span>{words.join(" ")}</span> <span>{last}</span></span>
    </Link>
  );
}
