import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Catalogue from "./pages/Catalogue.jsx";
import Product from "./pages/Product.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Design from "./pages/Design.jsx";
import Account from "./pages/Account.jsx";
import NotFound from "./pages/NotFound.jsx";

const Admin = lazy(() => import("./admin/Admin.jsx")); // visitors never download the admin panel

export default function App() {
  const { pathname, search } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [pathname, search]);
  if (/^\/admin(\/|$)/.test(pathname)) return <Suspense fallback={<p className="wrap" style={{ paddingBlock: 40 }}>Loading</p>}><Admin /></Suspense>;
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header key={pathname + search} />
      <main id="main" tabIndex={-1} style={{ outline: "none" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home-interiors" element={<Catalogue room="home" />} />
          <Route path="/commercial" element={<Catalogue room="commercial" />} />
          <Route path="/products" element={<Catalogue />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/design" element={<Design />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
