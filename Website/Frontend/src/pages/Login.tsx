
import { useEffect, useRef, useState } from "react";
import {
  X,
  UserRound,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Headset,
  Truck,
} from "lucide-react";

type LoginProps = {
  // Optional so <Login /> works without TypeScript prop errors.
  // Pass these props from your navbar for click-to-open behavior.
  isOpen?: boolean;
  onClose?: () => void;
  onLoginSuccess?: (phone: string) => void;
};

type AuthMode = "login" | "register";
type AuthStep = "phone" | "otp";

export default function Login({
  isOpen = true,
  onClose = () => {},
  onLoginSuccess,
}: LoginProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [step, setStep] = useState<AuthStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isOpen || step !== "otp" || seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOpen, step, seconds]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setStep("phone");
      setOtp(["", "", "", "", "", ""]);
      setError("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendOtp = async () => {
    setError("");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Demo UI only. Connect your OTP API here.
    setStep("otp");
    setSeconds(30);
    setOtp(["", "", "", "", "", ""]);

    window.setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[index] = digit;

    setOtp(updated);
    setError("");

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (
    event: React.ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();

    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!digits) return;

    const updated = [...otp];
    digits.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  const handleVerifyOtp = async () => {
    setError("");

    if (otp.join("").length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      // TODO: Verify OTP using your backend/auth provider.
      // Do not treat the UI-only OTP as authenticated.
      setError(
        "Connect your OTP verification API to complete authentication."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (seconds > 0) return;

    setError("");
    setSeconds(30);
    setOtp(["", "", "", "", "", ""]);

    // TODO: Call your backend to send a new OTP.
  };

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setStep("phone");
    setError("");
    setOtp(["", "", "", "", "", ""]);
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center
                 overflow-y-auto bg-black/60 p-3 backdrop-blur-[2px]
                 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative my-auto grid w-full max-w-[850px]
                   overflow-hidden rounded-2xl bg-[#fffdf9] shadow-2xl
                   md:min-h-[540px] md:grid-cols-[0.85fr_1.15fr]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login"
          className="absolute right-4 top-4 z-20 rounded-full
                     p-2 text-stone-600 transition hover:bg-stone-100"
        >
          <X size={22} />
        </button>

        {/* Brand panel */}
        <aside
          className="relative hidden flex-col items-center justify-center
                     overflow-hidden bg-[#f1e4d3] px-8 py-12 text-center
                     md:flex"
        >
          <div
            className="pointer-events-none absolute -left-20 -top-20
                       h-60 w-60 rounded-full border border-[#c5a37d]/30"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-16
                       h-64 w-64 rounded-full border border-[#c5a37d]/40"
          />

          <div className="relative z-10">
            <div
              className="mx-auto mb-5 flex h-16 w-16 items-center
                         justify-center rounded-full border border-[#8a5b32]/40
                         text-3xl text-[#754520]"
            >
              ❋
            </div>

            <p
              className="font-serif text-2xl tracking-[0.16em]
                         text-[#59371f]"
            >
              SRISHTIMANTRA
            </p>

            <p
              className="mt-2 text-[9px] tracking-[0.36em]
                         text-[#866548]"
            >
              HANDMADE WITH A STORY
            </p>

            <div className="mx-auto my-7 h-px w-16 bg-[#b38b5e]" />

            <h2
              className="font-serif text-3xl italic leading-snug
                         text-[#754520]"
            >
              More than jewellery,
              <br />
              it&apos;s a story.
            </h2>

            <p className="mx-auto mt-5 max-w-[220px] text-sm leading-6 text-[#80674f]">
              Discover handcrafted pieces made with love, tradition and meaning.
            </p>

            <div className="mt-10 flex justify-center gap-5 text-[#754520]">
              <div className="flex flex-col items-center gap-2">
                <ShieldCheck size={23} strokeWidth={1.4} />
                <span className="text-xs">Secure Login</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Truck size={23} strokeWidth={1.4} />
                <span className="text-xs">Easy Ordering</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Authentication panel */}
        <div className="px-5 pb-7 pt-16 sm:px-10 md:px-9 md:pt-12">
          <div className="mb-8 grid grid-cols-2 border-b border-stone-200">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`border-b-2 px-3 pb-3 text-sm font-semibold transition ${
                mode === "login"
                  ? "border-[#754520] text-[#59371f]"
                  : "border-transparent text-stone-400 hover:text-stone-700"
              }`}
            >
              LOGIN
            </button>

            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`border-b-2 px-3 pb-3 text-sm font-semibold transition ${
                mode === "register"
                  ? "border-[#754520] text-[#59371f]"
                  : "border-transparent text-stone-400 hover:text-stone-700"
              }`}
            >
              REGISTER
            </button>
          </div>

          <div className="text-center">
            <div
              className="mx-auto mb-3 flex h-12 w-12 items-center
                         justify-center rounded-full bg-[#f4eadf] text-[#754520]"
            >
              <UserRound size={23} strokeWidth={1.5} />
            </div>

            <h1
              id="auth-title"
              className="font-serif text-3xl text-stone-900"
            >
              {step === "phone"
                ? mode === "login"
                  ? "Welcome Back"
                  : "Create Account"
                : "Verify OTP"}
            </h1>

            <p className="mt-2 text-sm leading-6 text-stone-500">
              {step === "phone"
                ? mode === "login"
                  ? "Login with OTP to continue"
                  : "Register with your mobile number"
                : `Enter the 6-digit OTP sent to +91 ${phone}`}
            </p>
          </div>

          {step === "phone" ? (
            <form
              className="mt-8 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void handleSendOtp();
              }}
            >
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-stone-600"
              >
                Mobile number <span className="text-red-500">*</span>
              </label>

              <div
                className="flex h-14 overflow-hidden rounded-lg border
                           border-stone-300 bg-white transition
                           focus-within:border-[#8b5b35]
                           focus-within:ring-2 focus-within:ring-[#8b5b35]/10"
              >
                <div
                  className="flex shrink-0 items-center gap-2 border-r
                             border-stone-200 px-3 text-sm text-stone-700"
                >
                  <span>🇮🇳</span>
                  <span>+91</span>
                </div>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={10}
                  value={phone}
                  onChange={(event) =>
                    setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="Enter mobile number"
                  className="min-w-0 flex-1 bg-transparent px-3 text-sm
                             text-stone-800 outline-none placeholder:text-stone-400"
                  required
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="flex h-14 w-full items-center justify-center
                           gap-3 rounded-lg bg-[#754520] px-5 font-semibold
                           text-white transition hover:bg-[#5d351b]
                           focus:outline-none focus:ring-2
                           focus:ring-[#754520] focus:ring-offset-2"
              >
                Send OTP <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <div className="mt-8 space-y-5">
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError("");
                }}
                className="flex items-center gap-2 text-sm text-stone-500
                           hover:text-[#754520]"
              >
                <ArrowLeft size={16} /> Change mobile number
              </button>

              <div className="flex justify-between gap-1.5 sm:gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    aria-label={`OTP digit ${index + 1}`}
                    maxLength={1}
                    value={digit}
                    onChange={(event) =>
                      handleOtpChange(index, event.target.value)
                    }
                    onKeyDown={(event) => handleOtpKeyDown(index, event)}
                    onPaste={handlePasteOtp}
                    className="h-12 w-full min-w-0 rounded-lg border
                               border-stone-300 bg-white text-center text-lg
                               font-semibold text-[#754520] outline-none
                               transition focus:border-[#754520]
                               focus:ring-2 focus:ring-[#754520]/10"
                  />
                ))}
              </div>

              {error && (
                <p role="alert" className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => void handleVerifyOtp()}
                className="flex h-14 w-full items-center justify-center
                           gap-2 rounded-lg bg-[#754520] font-semibold
                           text-white transition hover:bg-[#5d351b]
                           disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify OTP"}
                {!loading && <ArrowRight size={18} />}
              </button>

              <div className="text-center text-sm text-stone-500">
                Didn&apos;t receive the OTP?{" "}
                {seconds > 0 ? (
                  <span className="font-medium text-[#754520]">
                    Resend in 00:{String(seconds).padStart(2, "0")}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    className="font-semibold text-[#754520] underline underline-offset-4"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="mt-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-stone-200" />
            <span className="text-xs text-stone-400">YOUR SHOPPING, SIMPLIFIED</span>
            <div className="h-px flex-1 bg-stone-200" />
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-stone-500">
            <Headset size={17} className="text-[#754520]" />
            <span>Need help? We&apos;re here for you.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
