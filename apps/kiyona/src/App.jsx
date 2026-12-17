import { useEffect, useState } from "react";
import Home from "./components/Home/Home";
import ShopPage from "./components/ShopPage/ShopPage";
import CartDrawer from "./components/CartDrawer/CartDrawer";
import CustomerAccountDrawer from "./components/CustomerAccountDrawer/CustomerAccountDrawer";
import { captureReferralFromUrl } from "./utils/referralTracker";

const App = () => {
  const [activePage, setActivePage] = useState(() =>
    window.location.hash === "#/shop" ? "shop" : "home"
  );

  useEffect(() => {
    captureReferralFromUrl();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(window.location.hash === "#/shop" ? "shop" : "home");
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const openShop = () => {
    window.location.hash = "#/shop";
    setActivePage("shop");
  };

  const openHome = () => {
    if (window.location.hash === "#/shop") {
      window.location.hash = "#home";
    }
    setActivePage("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {activePage === "shop" ? (
        <ShopPage onNavigateHome={openHome} />
      ) : (
        <Home onOpenShop={openShop} />
      )}
      <CartDrawer />
      <CustomerAccountDrawer />
    </>
  );
};

export default App;
