import { Component, useEffect, useState } from "react";
import Home from "./components/Home/Home";
import ShopPage from "./components/ShopPage/ShopPage";
import CartDrawer from "./components/CartDrawer/CartDrawer";
import CustomerAccountDrawer from "./components/CustomerAccountDrawer/CustomerAccountDrawer";
import { captureReferralFromUrl } from "./utils/referralTracker";
import useSmoothScroll from "./hooks/useSmoothScroll";

class StorefrontErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#f7faf4] p-8 font-sans text-[#243f2a]">
          <h1 className="text-2xl font-bold">Storefront Error</h1>
          <pre className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-800 whitespace-pre-wrap">
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const App = () => {
  useSmoothScroll();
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
    <StorefrontErrorBoundary>
      {activePage === "shop" ? (
        <ShopPage onNavigateHome={openHome} />
      ) : (
        <Home onOpenShop={openShop} />
      )}
      <CartDrawer />
      <CustomerAccountDrawer />
    </StorefrontErrorBoundary>
  );
};

export default App;
