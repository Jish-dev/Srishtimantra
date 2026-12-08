
import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { X, ArrowLeft, ArrowRight } from "lucide-react";

// ========================================
// TYPES
// ========================================

type LoginProps = {
  isOpen?: boolean;
  onClose?: () => void;
  onLoginSuccess?: (phone: string) => void;
  onCreateAccount?: () => void;
};

type AuthStep = "phone" | "otp";

const emptyOtp = () => ["", "", "", "", "", ""];

// ========================================
// LOGIN COMPONENT
// ========================================

export default function Login({
  isOpen = true,
  onClose = () => {},
  onLoginSuccess,
  onCreateAccount,
}: LoginProps) {
  const [step, setStep] = useState<AuthStep>("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(emptyOtp);
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(30);
  const [loading, setLoading] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // ========================================
  // OTP COUNTDOWN
  // ========================================

  useEffect(() => {
    if (!isOpen || step !== "otp" || seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((previous) => previous - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOpen, step, seconds]);

  // ========================================
  // ESCAPE KEY
  // ========================================

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // ========================================
  // RESET ON CLOSE
  // ========================================

  useEffect(() => {
    if (!isOpen) {
      setStep("phone");
      setOtp(emptyOtp());
      setError("");
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // ========================================
  // SEND OTP
  // ========================================

  const handleSendOtp = async () => {
    setError("");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    // UI preview only.
    // Connect the real send-OTP API here.
    setStep("otp");
    setSeconds(30);
    setOtp(emptyOtp());

    window.setTimeout(() => {
      otpRefs.current[0]?.focus();
    }, 100);
  };

  // ========================================
  // OTP INPUT
  // ========================================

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
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();

    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!digits) return;

    const updated = emptyOtp();

    digits.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setError("");

    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  // ========================================
  // VERIFY OTP
  // ========================================

  const handleVerifyOtp = async () => {
    setError("");

    if (otp.join("").length !== 6) {
      setError("Enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      // TODO: Connect real OTP verification API.
      //
      // After successful backend authentication,
      // invoke the callback:
      //
      // onLoginSuccess?.(phone);
      //
      // Do not call it before verification succeeds.

      setError("OTP verification is not connected yet.");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // RESEND OTP
  // ========================================

  const handleResendOtp = async () => {
    if (seconds > 0 || loading) return;

    // TODO: Connect real resend-OTP API.
    setError("OTP delivery is not connected yet.");
  };

  // ========================================
  // GOOGLE LOGIN
  // ========================================

  const handleGoogleLogin = () => {
    // TODO: Connect Google Identity Services.
    // Verify Google's ID token on the backend.
    setError("Google authentication is not connected yet.");
  };

  // ========================================
  // CREATE ACCOUNT
  // ========================================

  const handleCreateAccount = () => {
    setError("");
    setStep("phone");
    setOtp(emptyOtp());

    // Navbar will open Register.tsx.
    onCreateAccount?.();
  };

  // ========================================
  // JSX
  // ========================================

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/55 px-4 py-5 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="relative my-auto w-full max-w-[360px] rounded-[20px] border border-[#eee5da] bg-[#fffdf9] shadow-[0_24px_70px_rgba(0,0,0,0.18)]"
      >
        {/* CLOSE BUTTON */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-[#8d7b6c] transition hover:bg-[#f4ede5]"
        >
          <X size={18} />
        </button>

        <div className="px-7 pb-8 pt-9">
          {/* BRAND LOGO */}
          <div className="mb-5 flex justify-center">
            <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full bg-[#f7efe6]">
              <img
                src="/logo.png"
                alt="Srishtimantra logo"
                className="h-full w-full object-contain p-2"
              />
            </div>
          </div>

          {/* HEADING */}
          <div className="mb-7 text-center">
            <h1
              id="auth-title"
              className="font-serif text-[27px] font-medium text-[#3c291c]"
            >
              {step === "phone" ? "Welcome Back" : "Verify OTP"}
            </h1>

            <p className="mt-2 text-[12px] text-[#9a8777]">
              {step === "phone"
                ? "Login with your mobile number"
                : `Enter the code sent to +91 ${phone}`}
            </p>
          </div>

          {/* PHONE STEP */}
          {step === "phone" ? (
            <>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void handleSendOtp();
                }}
              >
                {/* MOBILE INPUT */}
                <div className="flex h-[49px] overflow-hidden rounded-lg border border-[#e2d7ca] bg-white transition focus-within:border-[#8a6244]">
                  <div className="flex items-center gap-1.5 border-r border-[#eee5da] bg-[#faf6f1] px-3 text-[12px] font-medium text-[#5c4332]">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>

                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={phone}
                    onChange={(event) => {
                      setPhone(
                        event.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10)
                      );
                      setError("");
                    }}
                    placeholder="Mobile number"
                    className="min-w-0 flex-1 bg-transparent px-3 text-[13px] text-[#3c291c] outline-none placeholder:text-[#b6a89c]"
                    required
                  />
                </div>

                {/* ERROR */}
                {error && (
                  <p
                    role="alert"
                    className="mt-3 text-xs text-red-600"
                  >
                    {error}
                  </p>
                )}

                {/* CONTINUE */}
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#754520] text-[13px] font-semibold text-white transition hover:bg-[#5b351c] disabled:opacity-60"
                >
                  {loading ? "Please wait..." : "Continue"}

                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>

              {/* DIVIDER */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#ece4db]" />
                <span className="text-[11px] text-[#aa9b8d]">
                  or
                </span>
                <div className="h-px flex-1 bg-[#ece4db]" />
              </div>

              {/* GOOGLE LOGIN */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="flex h-[49px] w-full items-center justify-center gap-3 rounded-lg border border-[#e3d8ca] bg-white text-[13px] font-medium text-[#4e3a2b] transition hover:bg-[#faf6f1]"
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 48 48"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.27 5.48-4.8 7.18l7.73 6C44.38 38.03 46.98 31.88 46.98 24.55z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 A0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>

                Continue with Google
              </button>

              {/* CREATE ACCOUNT */}
              <div className="mt-6 text-center">
                <p className="text-[12px] text-[#948274]">
                  New here?{" "}
                  <button
                    type="button"
                    onClick={handleCreateAccount}
                    className="font-semibold text-[#754520] underline underline-offset-4 transition hover:text-[#593318]"
                  >
                    Create account
                  </button>
                </p>
              </div>
            </>
          ) : (
            /* OTP STEP */
            <div>
              {/* BACK */}
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError("");
                }}
                className="mb-5 flex items-center gap-2 text-[12px] text-[#8c7767] hover:text-[#754520]"
              >
                <ArrowLeft size={15} />
                Change number
              </button>

              {/* OTP INPUTS */}
              <div className="flex gap-1.5">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      otpRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={
                      index === 0 ? "one-time-code" : "off"
                    }
                    aria-label={`OTP digit ${index + 1}`}
                    maxLength={1}
                    value={digit}
                    onChange={(event) =>
                      handleOtpChange(index, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleOtpKeyDown(index, event)
                    }
                    onPaste={handlePasteOtp}
                    className="h-[45px] w-full min-w-0 rounded-lg border border-[#e3d8ca] bg-white text-center text-lg font-semibold text-[#754520] outline-none focus:border-[#967150]"
                  />
                ))}
              </div>

              {/* ERROR */}
              {error && (
                <p
                  role="alert"
                  className="mt-3 text-xs text-red-600"
                >
                  {error}
                </p>
              )}

              {/* VERIFY BUTTON */}
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleVerifyOtp()}
                className="mt-5 flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#754520] text-[13px] font-semibold text-white transition hover:bg-[#5b351c] disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify & Continue"}

                {!loading && <ArrowRight size={16} />}
              </button>

              {/* RESEND OTP */}
              <div className="mt-5 text-center text-[12px] text-[#938071]">
                {seconds > 0 ? (
                  <span>
                    Resend OTP in{" "}
                    <strong className="text-[#754520]">
                      00:{String(seconds).padStart(2, "0")}
                    </strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleResendOtp()}
                    disabled={loading}
                    className="font-semibold text-[#754520] underline underline-offset-4 disabled:opacity-50"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}

          {/* FOOTER */}
          <p className="mt-7 text-center text-[10px] leading-5 text-[#a99a8d]">
            By continuing, you agree to our Terms & Privacy Policy.
          </p>
        </div>
      </section>
    </div>
  );
}
