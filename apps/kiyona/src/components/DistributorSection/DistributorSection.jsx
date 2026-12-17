import { useEffect, useRef, useState } from "react";
import { BRAND_INFO } from "../../data/products";
import {
  buildReferralLink,
  getStoredReferralId,
  registerDistributor,
} from "../../utils/referralTracker";

const containerClass =
  "mx-auto w-[min(calc(100%_-_128px),1380px)] max-[1600px]:w-[min(calc(100%_-_112px),1320px)] max-[1440px]:w-[min(calc(100%_-_96px),1240px)] max-[1280px]:w-[min(calc(100%_-_96px),1180px)] max-[1024px]:w-[calc(100%_-_72px)] max-[880px]:w-[calc(100%_-_48px)] max-[767px]:w-[calc(100%_-_30px)] max-[360px]:w-[calc(100%_-_26px)]";

const inputClass =
  "h-[50px] w-full rounded-[12px] border border-[#8fa58d]/45 bg-[#f7faf4] px-[16px] font-['Inter',sans-serif] text-[15px] text-[#243f2a] outline-none transition placeholder:text-[#8fa58d] focus:border-[#243f2a] focus:bg-white";

const labelClass =
  "mb-[7px] block font-['Inter',sans-serif] text-[13px] font-semibold uppercase tracking-[0.08em] text-[#243f2a]";

const initialFormState = {
  name: "",
  address: "",
  nic: "",
  contactNumber: "",
  email: "",
  password: "",
  termsAccepted: false,
};

const DistributorSection = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [formData, setFormData] = useState(initialFormState);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);
  const [copied, setCopied] = useState(false);
  const [referredBy] = useState(() => getStoredReferralId());

  useEffect(() => {
    const currentSection = sectionRef.current;
    if (!currentSection) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(currentSection);
    return () => observer.disconnect();
  }, []);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError("");

    const trimmedName = formData.name.trim();
    const trimmedAddress = formData.address.trim();
    const trimmedNic = formData.nic.trim();
    const trimmedContact = formData.contactNumber.trim();
    const trimmedEmail = formData.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }
    if (!trimmedAddress) {
      setError("Please enter your address.");
      return;
    }
    if (!trimmedNic) {
      setError("Please enter your NIC number.");
      return;
    }
    if (!trimmedContact) {
      setError("Please enter your contact number.");
      return;
    }
    if (!trimmedEmail || !emailPattern.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!formData.termsAccepted) {
      setError("Please accept the Terms and Conditions to submit.");
      return;
    }

    const activeReferral = getStoredReferralId();

    setIsSubmitting(true);

    try {
      const result = await registerDistributor({
        fullName: trimmedName,
        address: trimmedAddress,
        nic: trimmedNic,
        contactNumber: trimmedContact,
        email: trimmedEmail,
        password: formData.password.trim() || undefined,
        referredByCode: activeReferral || "",
        termsAccepted: true,
      });

      const distributorId = result.distributorCode;
      const referralLink = buildReferralLink(distributorId);
      const application = {
        distributorId,
        referralLink,
        referredBy: result.referredByCode || activeReferral || "",
        name: trimmedName,
        email: result.email || trimmedEmail,
        generatedPassword: result.generatedPassword || "",
        portalUrl: result.portalUrl || "http://localhost:5174/login",
      };

      setSubmittedApp(application);
      setFormData(initialFormState);
    } catch (err) {
      setError(
        err?.message ||
          "Unable to submit right now. Please check your connection or call +94 74 133 7548."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyReferralLink = async () => {
    if (!submittedApp?.referralLink) return;
    try {
      await navigator.clipboard.writeText(submittedApp.referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback not needed
    }
  };

  return (
    <section
      ref={sectionRef}
      id="distributor"
      className="relative z-0 w-full overflow-hidden border-b border-[#8fa58d]/35 bg-[#e6eee2]/60 py-[clamp(72px,5.8vw,108px)] max-[767px]:py-[54px]"
    >
      <div
        className={`${containerClass} grid grid-cols-[44%_1fr] items-start gap-[clamp(44px,5vw,88px)] max-[1024px]:grid-cols-1 max-[1024px]:gap-[40px]`}
      >
        {/* ==================== Left Info Column ==================== */}
        <div
          className={`transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${isVisible
              ? "translate-x-0 opacity-100 blur-0"
              : "-translate-x-[32px] opacity-0 blur-[8px]"
            }`}
        >
          <p className="mb-[18px] mt-0 font-['Inter',sans-serif] text-[clamp(18px,1.35vw,24px)] font-normal leading-none tracking-[-0.03em] text-[#6d8b69]">
            Partner With Us
          </p>

          <h2 className="m-0 font-['Cormorant_Garamond',serif] text-[clamp(46px,4vw,74px)] font-light leading-[1.06] tracking-[-0.045em] text-[#243f2a]">
            Become a KIYONI
            <span className="block">Distributor</span>
          </h2>

          <p className="mb-0 mt-[22px] max-w-[520px] font-['Inter',sans-serif] text-[16px] leading-[1.6] text-[#4f744e]">
            Join our growing islandwide network distributing{" "}
            <strong className="text-[#243f2a]">KIYONI</strong> skin &amp; hair
            essentials and{" "}
            <strong className="text-[#243f2a]">Aarya Ayurveda</strong>{" "}
            products. Register your interest and our team will reach out with
            wholesale pricing and territory details.
          </p>

          <div className="mt-[28px] space-y-[12px] rounded-[18px] border border-[#8fa58d]/35 bg-white/80 p-[22px]">
            <p className="m-0 font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.14em] text-[#6d8b69]">
              Distributor Support Desk
            </p>
            <p className="m-0 font-['Inter',sans-serif] text-[15px] text-[#243f2a]">
              <strong>Marketed by:</strong> {BRAND_INFO.marketer}
            </p>
            <p className="m-0 font-['Inter',sans-serif] text-[15px] text-[#243f2a]">
              <strong>Hotline:</strong>{" "}
              <a
                href={`tel:${BRAND_INFO.hotlineRaw}`}
                className="font-semibold text-[#243f2a] underline"
              >
                {BRAND_INFO.hotline}
              </a>
            </p>
            <p className="m-0 font-['Inter',sans-serif] text-[15px] text-[#243f2a]">
              <strong>Email:</strong>{" "}
              <a
                href={`mailto:${BRAND_INFO.email}`}
                className="font-semibold text-[#243f2a] underline"
              >
                {BRAND_INFO.email}
              </a>
            </p>
          </div>
        </div>

        {/* ==================== Right Form Card ==================== */}
        <div
          className={`rounded-[24px] border border-[#8fa58d]/35 bg-white p-[36px] shadow-[0_18px_50px_rgba(36,63,42,0.08)] transition-all delay-[120ms] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] max-[767px]:p-[24px] ${isVisible
              ? "translate-x-0 opacity-100 blur-0"
              : "translate-x-[32px] opacity-0 blur-[8px]"
            }`}
        >
          {submittedApp ? (
            <div className="py-[18px] text-center">
              <div className="mx-auto flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#e6eee2] text-[28px] text-[#243f2a]">
                ✓
              </div>
              <h3 className="mb-0 mt-[16px] font-['Cormorant_Garamond',serif] text-[36px] font-normal leading-tight text-[#243f2a]">
                Distributor Registered
              </h3>
              <p className="mx-auto mb-0 mt-[10px] max-w-[440px] font-['Inter',sans-serif] text-[15px] leading-[1.6] text-[#4f744e]">
                Welcome, <strong className="text-[#243f2a]">{submittedApp.name}</strong>!
                Your Distributor ID and personal referral link are ready:
              </p>

              <div className="mt-[20px] rounded-[16px] border border-[#8fa58d]/35 bg-[#f7faf4] p-[18px] text-left">
                <p className="m-0 font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6d8b69]">
                  Your Distributor ID
                </p>
                <p className="mb-0 mt-[4px] font-['Inter',sans-serif] text-[24px] font-bold tracking-[0.04em] text-[#243f2a]">
                  {submittedApp.distributorId}
                </p>

                <p className="mb-0 mt-[14px] font-['Inter',sans-serif] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6d8b69]">
                  Your Referral Link
                </p>
                <div className="mt-[6px] flex items-center gap-[8px] max-[520px]:flex-col max-[520px]:items-stretch">
                  <input
                    type="text"
                    readOnly
                    value={submittedApp.referralLink}
                    className="h-[42px] min-w-0 flex-1 rounded-[10px] border border-[#8fa58d]/40 bg-white px-[12px] font-['Inter',sans-serif] text-[13px] text-[#243f2a] outline-none"
                    aria-label="Your referral link"
                  />
                  <button
                    type="button"
                    onClick={handleCopyReferralLink}
                    className="h-[42px] shrink-0 cursor-pointer rounded-[10px] border-0 bg-[#243f2a] px-[16px] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#1a2f1f]"
                  >
                    {copied ? "Copied!" : "Copy Link"}
                  </button>
                </div>
              </div>

              <div className="mt-[14px] rounded-[14px] border border-[#8fa58d]/35 bg-[#f7faf4] p-[14px] text-[13px] text-[#243f2a]">
                <p className="m-0 font-semibold">Distributor Portal Login</p>
                <p className="mb-0 mt-[4px] text-[#4f744e]">
                  Email: <strong className="text-[#243f2a]">{submittedApp.email}</strong>
                  {submittedApp.generatedPassword && (
                    <>
                      {" "}• Temp Password:{" "}
                      <strong className="font-mono text-[#243f2a]">{submittedApp.generatedPassword}</strong>
                    </>
                  )}
                </p>
                <a
                  href={submittedApp.portalUrl || "http://localhost:5174/login"}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-[6px] inline-block font-semibold text-[#243f2a] underline"
                >
                  Open Distributor Dashboard →
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSubmittedApp(null);
                  setCopied(false);
                }}
                className="mt-[20px] h-[44px] cursor-pointer rounded-[12px] border border-[#243f2a] bg-transparent px-[22px] font-['Inter',sans-serif] text-[12px] font-semibold uppercase tracking-[0.1em] text-[#243f2a] transition hover:bg-[#243f2a] hover:text-white"
              >
                Register Another Distributor
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-[18px]">
              {referredBy && (
                <div className="rounded-[12px] border border-[#8fa58d]/40 bg-[#e6eee2]/80 px-[14px] py-[10px] font-['Inter',sans-serif] text-[13px] text-[#243f2a]">
                  Referred by Distributor:{" "}
                  <strong className="font-semibold">{referredBy}</strong>
                </div>
              )}
              <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
                <div>
                  <label htmlFor="dist-name" className={labelClass}>
                    Name
                  </label>
                  <input
                    id="dist-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="Full name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="dist-nic" className={labelClass}>
                    NIC
                  </label>
                  <input
                    id="dist-nic"
                    type="text"
                    value={formData.nic}
                    onChange={(e) => handleChange("nic", e.target.value)}
                    placeholder="National Identity Card No."
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dist-address" className={labelClass}>
                  Address
                </label>
                <input
                  id="dist-address"
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="Street address, city, district"
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-[16px] max-[640px]:grid-cols-1">
                <div>
                  <label htmlFor="dist-contact" className={labelClass}>
                    Contact Number
                  </label>
                  <input
                    id="dist-contact"
                    type="tel"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      handleChange("contactNumber", e.target.value)
                    }
                    placeholder="07X XXX XXXX"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="dist-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="dist-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dist-password" className={labelClass}>
                  Portal Password (Optional)
                </label>
                <input
                  id="dist-password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="Leave blank to auto-generate a temporary password"
                  className={inputClass}
                />
              </div>

              <label className="flex cursor-pointer items-start gap-[12px] rounded-[12px] border border-[#8fa58d]/30 bg-[#f7faf4] p-[14px]">
                <input
                  type="checkbox"
                  checked={formData.termsAccepted}
                  onChange={(e) =>
                    handleChange("termsAccepted", e.target.checked)
                  }
                  className="mt-[3px] h-[18px] w-[18px] shrink-0 cursor-pointer accent-[#243f2a]"
                  required
                />
                <span className="font-['Inter',sans-serif] text-[13.5px] leading-[1.5] text-[#4f744e]">
                  I agree to the{" "}
                  <strong className="text-[#243f2a]">
                    Terms and Conditions
                  </strong>{" "}
                  and confirm that the information provided above is accurate
                  for distributor registration with KIYONI &amp; Opulux Ayurveda
                  (Pvt) Ltd.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="m-0 rounded-[10px] border border-red-200 bg-red-50 px-[14px] py-[10px] font-['Inter',sans-serif] text-[13px] font-medium text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="h-[54px] w-full cursor-pointer rounded-[12px] border-0 bg-[#243f2a] font-['Inter',sans-serif] text-[14px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#1a2f1f] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default DistributorSection;

