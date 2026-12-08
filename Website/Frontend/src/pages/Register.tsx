
import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

type RegisterProps = {
  isOpen: boolean;
  onClose: () => void;
  onBack: () => void;
  onVerified: (phone: string, verificationToken: string) => void;
};

const emptyOtp = () => ["", "", "", "", "", ""];

export default function Register({
  isOpen,
  onClose,
  onBack,
  onVerified,
}: RegisterProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(emptyOtp);
  const [seconds, setSeconds] = useState(30);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!isOpen || step !== "otp" || seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((value) => value - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [isOpen, step, seconds]);

  useEffect(() => {
    if (!isOpen) {
      setStep("phone");
      setPhone("");
      setOtp(emptyOtp());
      setError("");
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const sendOtp = async () => {
    setError("");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }

    // TODO: Call the real send-OTP API.
    // For now, display the OTP UI only.
    setStep("otp");
    setSeconds(30);
    setOtp(emptyOtp());

    window.setTimeout(() => otpRefs.current[0]?.focus(), 100);
  };

  const verifyOtp = async () => {
    if (otp.join("").length !== 6) {
      setError("Enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // TODO:
      // POST the phone and OTP to your backend.
      //
      // The backend must validate the OTP and return
      // a short-lived, one-time registration token.
      //
      // Only then call:
      // onVerified(phone, verificationToken);

      setError("OTP verification API is not connected yet.");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (seconds > 0 || loading) return;

    // TODO: Call the real resend-OTP API.
    // Reset the timer only after successful delivery.
    setError("OTP delivery API is not connected yet.");
  };

  const updateOtp = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[index] = digit;

    setOtp(updated);
    setError("");

    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();

    const digits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    const updated = emptyOtp();

    digits.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    setError("");
    otpRefs.current[Math.min(digits.length, 5)]?.focus();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 px-4 py-5 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-title"
        className="relative w-full max-w-[360px] rounded-[20px] border border-[#eee5da] bg-[#fffdf9] shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close registration"
          className="absolute right-3 top-3 rounded-full p-2 text-[#8d7b6c] hover:bg-[#f4ede5]"
        >
          <X size={18} />
        </button>

        <div className="px-7 pb-8 pt-9">
          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f7efe6]">
              <img
                src="/logo.png"
                alt="Srishtimantra"
                className="h-full w-full object-contain p-2"
              />
            </div>
          </div>

          <div className="mb-7 text-center">
            <h1
              id="register-title"
              className="font-serif text-[27px] text-[#3c291c]"
            >
              {step === "phone" ? "Create Account" : "Verify OTP"}
            </h1>

            <p className="mt-2 text-[12px] text-[#9a8777]">
              {step === "phone"
                ? "Register with your mobile number"
                : `Enter the code sent to +91 ${phone}`}
            </p>
          </div>

          {step === "phone" ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendOtp();
              }}
            >
              <div className="flex h-[49px] overflow-hidden rounded-lg border border-[#e2d7ca] bg-white focus-within:border-[#8a6244]">
                <div className="flex items-center gap-2 border-r border-[#eee5da] bg-[#faf6f1] px-3 text-[12px]">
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
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    );
                    setError("");
                  }}
                  placeholder="Mobile number"
                  className="min-w-0 flex-1 px-3 text-[13px] outline-none"
                  required
                />
              </div>

              {error && (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-4 flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#754520] text-[13px] font-semibold text-white hover:bg-[#5b351c] disabled:opacity-60"
              >
                Continue <ArrowRight size={16} />
              </button>

              <p className="mt-6 text-center text-[12px] text-[#948274]">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={onBack}
                  className="font-semibold text-[#754520] underline underline-offset-4"
                >
                  Sign In
                </button>
              </p>
            </form>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => {
                  setStep("phone");
                  setError("");
                }}
                className="mb-5 flex items-center gap-2 text-[12px] text-[#8c7767]"
              >
                <ArrowLeft size={15} />
                Change number
              </button>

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
                      updateOtp(index, event.target.value)
                    }
                    onKeyDown={(event) =>
                      handleKeyDown(index, event)
                    }
                    onPaste={handlePaste}
                    className="h-[45px] w-full min-w-0 rounded-lg border border-[#e3d8ca] bg-white text-center text-lg font-semibold text-[#754520] outline-none focus:border-[#967150]"
                  />
                ))}
              </div>

              {error && (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {error}
                </p>
              )}

              <button
                type="button"
                disabled={loading}
                onClick={() => void verifyOtp()}
                className="mt-5 flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#754520] text-[13px] font-semibold text-white hover:bg-[#5b351c] disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify & Continue"}
                {!loading && <ArrowRight size={16} />}
              </button>

              <div className="mt-5 text-center text-[12px] text-[#938071]">
                {seconds > 0 ? (
                  <span>
                    Resend in{" "}
                    <strong className="text-[#754520]">
                      00:{String(seconds).padStart(2, "0")}
                    </strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void resendOtp()}
                    className="font-semibold text-[#754520] underline"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
