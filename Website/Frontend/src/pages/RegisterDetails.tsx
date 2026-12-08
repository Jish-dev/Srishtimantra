
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowRight, LockKeyhole, X } from "lucide-react";

type RegisterDetailsProps = {
  isOpen: boolean;
  phone: string;
  verificationToken: string;
  onClose: () => void;
  onComplete: (phone: string) => void;
};

export default function RegisterDetails({
  isOpen,
  phone,
  verificationToken,
  onClose,
  onComplete,
}: RegisterDetailsProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    if (!verificationToken || !/^[6-9]\d{9}$/.test(phone)) {
      setError("Please verify your mobile number first.");
      return;
    }

    setLoading(true);

    try {
      // TODO: Send registration details to backend:
      //
      // POST /api/auth/register/complete
      //
      // {
      //   name: name.trim(),
      //   email: email.trim().toLowerCase(),
      //   verificationToken
      // }
      //
      // Backend must validate the token and derive
      // the verified phone number from it.
      //
      // Only call onComplete(phone) after the backend
      // confirms registration and establishes a session.

      setError("Registration API is not connected yet.");
    } finally {
      setLoading(false);
    }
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
        aria-labelledby="register-details-title"
        className="relative w-full max-w-[380px] rounded-[20px] border border-[#eee5da] bg-[#fffdf9] shadow-2xl"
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
              id="register-details-title"
              className="font-serif text-[27px] text-[#3c291c]"
            >
              Complete Your Profile
            </h1>
            <p className="mt-2 text-[12px] text-[#9a8777]">
              Just a few details to get started.
            </p>
          </div>

          <form onSubmit={(event) => void handleSubmit(event)}>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-2 block text-[12px] font-medium text-[#685445]"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  maxLength={100}
                  required
                  className="h-[49px] w-full rounded-lg border border-[#e2d7ca] bg-white px-3 text-[13px] outline-none focus:border-[#8a6244]"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="mb-2 block text-[12px] font-medium text-[#685445]"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  maxLength={254}
                  required
                  className="h-[49px] w-full rounded-lg border border-[#e2d7ca] bg-white px-3 text-[13px] outline-none focus:border-[#8a6244]"
                />
              </div>

              <div>
                <label
                  htmlFor="register-phone"
                  className="mb-2 block text-[12px] font-medium text-[#685445]"
                >
                  Mobile Number
                </label>

                <div className="relative">
                  <input
                    id="register-phone"
                    type="text"
                    value={`+91 ${phone}`}
                    readOnly
                    className="h-[49px] w-full rounded-lg border border-[#e2d7ca] bg-[#f7f1e9] px-3 pr-10 text-[13px] text-[#76604e] outline-none"
                  />
                  <LockKeyhole
                    size={16}
                    className="absolute right-3 top-4 text-[#927b66]"
                  />
                </div>

                <p className="mt-1.5 text-[11px] text-[#8a9b76]">
                  Mobile number verified
                </p>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 text-xs text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-[#754520] text-[13px] font-semibold text-white transition hover:bg-[#5b351c] disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Complete Registration"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
