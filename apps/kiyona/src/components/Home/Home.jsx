import Hero from "../Hero/Hero";
import TraditionSection from "../TraditionSection/TraditionSection";
import FeaturedProducts from "../FeaturedProducts/FeaturedProducts";
import AboutSection from "../AboutSection/AboutSection";
import AllProducts from "../AllProducts/AllProducts";
import SkinDiagnosis from "../SkinDiagnosis/SkinDiagnosis";
import Testimonials from "../Testimonials/Testimonials";
import PerksSection from "../PerksSection/PerksSection";
import DistributorSection from "../DistributorSection/DistributorSection";
import Footer from "../../components/Footer/Footer";
import RitualsSection from "../RitualsSection/RitualsSection";

const Home = ({ onOpenShop }) => {
  return (
    <main className="beauty-page">
      {/* ==================== Hero Section ==================== */}
      <Hero onOpenShop={onOpenShop} />

      {/* ==================== Tradition Section ==================== */}
      <TraditionSection />

      {/* ==================== Featured Products Section ==================== */}
      <FeaturedProducts onOpenShop={onOpenShop} />

      {/* ==================== About Section ==================== */}
      <AboutSection />

      {/* ==================== All Products Section ==================== */}
      <AllProducts onOpenShop={onOpenShop} />

      <RitualsSection />

      {/* ==================== Skin Diagnosis Section ==================== */}
      <SkinDiagnosis />

      {/* ==================== Testimonials Section ==================== */}
      <Testimonials />

      {/* ==================== Perks Section ==================== */}
      <PerksSection />

      {/* ==================== Become a Distributor Section ==================== */}
      <DistributorSection />

      {/* ==================== Footer ==================== */}
      <Footer />
    </main>
  );
};

export default Home;
