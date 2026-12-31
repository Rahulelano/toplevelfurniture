import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Customers() {
  const [list, setList] = useState(null), [error, setError] = useState("");
  useEffect(() => { api("/admin/customers").then(setList, e => setError(e.message)); }, []);
  return (
    <>
      <h1>Customer accounts</h1>
      {error && <p className="err">{error}</p>}
      {list?.length === 0 && <p className="none">No one has created an account yet.</p>}
      {list?.length > 0 && <div className="tablebox"><table><thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Enquiries</th><th>Joined</th></tr></thead>
        <tbody>{list.map(u => <tr key={u.id}><td>{u.name}</td><td>{u.phone}</td><td>{u.email}</td><td>{u.quotes}</td><td>{new Date(u.createdAt).toLocaleDateString("en-IN")}</td></tr>)}</tbody></table></div>}
    </>
  );
}
