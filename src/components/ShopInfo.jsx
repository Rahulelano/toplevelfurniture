import { telLink, useSite } from "../site.jsx";
import Icon from "./Icon.jsx";

export function ShopInfo() {
  const { shop } = useSite();
  return (
    <div className="info">
      <div><Icon name="pin" /><p>{shop.address}</p></div>
      <div><Icon name="clock" /><p>{shop.hours}</p></div>
      <div><Icon name="phone" /><p>{shop.phones.map(p => <a key={p} className="link" style={{ display: "block" }} href={telLink(p)}>+91 {p}</a>)}</p></div>
      {shop.email && <div><Icon name="mail" /><p><a className="link" href={`mailto:${shop.email}`}>{shop.email}</a></p></div>}
    </div>
  );
}
export function ShopMap() {
  const { shop, mapEmbed } = useSite();
  return <iframe title={`Map to ${shop.name}`} loading="lazy" src={mapEmbed} />;
}
