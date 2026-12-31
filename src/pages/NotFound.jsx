import { Link } from "react-router-dom";
import { useSite } from "../site.jsx";
import { useTitle } from "../hooks.js";

export default function NotFound() {
  useTitle(`Page not found | ${useSite().shop.name}`);
  return (
    <div className="wrap"><div className="empty">
      <h1>We could not find that page</h1>
      <p>The link may be old, or the design may have moved.</p>
      <div className="actions"><Link className="btn" to="/products">See all furniture</Link><Link className="btn line" to="/">Go to home page</Link></div>
    </div></div>
  );
}
