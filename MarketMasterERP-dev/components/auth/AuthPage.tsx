import React, { useMemo, useState } from "react";
import { Mail, Lock, User, Info, X, ArrowLeft, Phone } from "lucide-react";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { CardLegacy } from "../ui/CardLegacy";
import { InputLegacy } from "../ui/InputLegacy";
import { ButtonLegacy } from "../ui/ButtonLegacy";
import { UserProfile, UserRole, ApplicationStatus } from "../../types";
import { Header } from "../ui/Header";
import { Footer } from "../ui/Footer";
import { DUMMY_CREDENTIALS } from "../../constants";
import { ApiService } from "../../services/api";
import { useAppForm } from "../form";
import { z } from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";

interface AuthPageProps {
  onSuccess: (user: UserProfile) => void;
}

export const AuthPage = ({ onSuccess }: AuthPageProps) => {
  const suppierTypes = [
    { value: "WHOLESALER", label: "Wholesaler" },
    { value: "DISTRIBUTOR", label: "Distributor" },
    { value: "MANUFACTURER", label: "Manufacturer" },
    { value: "IMPORTER", label: "Importer" },
    { value: "LOCAL_PRODUCER", label: "Local Producer" },
  ];
  const [mode, setMode] = useState<
    "LOGIN" | "SIGNUP" | "MFA" | "FORGOT" | "CONTACT"
  >("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useQueryState(
    "role",
    parseAsStringEnum(Object.values(UserRole)).withDefault(UserRole.VENDOR),
  );
  const [markets, setMarkets] = useState<{ value: string; label: string }[]>(
    [],
  );

  const [loading, setLoading] = useState(false);
  const [showVerificationTooltip, setShowVerificationTooltip] = useState(false);
  const [forgotPasswordSuccess, setForgotPasswordSuccess] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const signupFormScema = useMemo(
    () =>
      z
        .object({
          name: z.string().min(1, "Name is required"),
          phoneNumber: z
            .string()
            .refine(isValidPhoneNumber, "Invalid phone number"),
          email: z.email("Invalid email"),
          password: z
            .string()
            .min(8, "Password should be atleast 8 characters"),
          confirmPassword: z.string(),
          market: z.string().min(1, "Market is required"),
          supplierType:
            selectedRole === UserRole.SUPPLIER
              ? z.string().min(1, "Supplier type is required")
              : z.string(),
          businessName:
            selectedRole === UserRole.SUPPLIER
              ? z.string().min(1, "Business name is required")
              : z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: "Passwords do not match",
          path: ["confirmPassword"],
        }),
    [selectedRole],
  );

  const loginForm = useAppForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onChange: z.object({
        email: z.email("Invalid email"),
        password: z.string("Invalid password"),
      }),
    },
    onSubmit: async ({ value }) => {
      setErrorMsg("");
      try {
        const response = await ApiService.auth.login({
          email: value.email,
          password: value.password,
        });
        const { user } = response.data;

        // User and token are already stored in ApiService.auth.login
        // Create UserProfile object for onSuccess
        const userProfile: UserProfile = {
          id: user.id,
          name: user.name || user.email.split("@")[0],
          email: user.email,
          role: user.role as any,
          isVerified: user.isVerified,
          vendorId: user.vendorId,
          stalls: user.stalls,
          isVendor: user.role === "Vendor",
        };

        console.log("✅ Auth successful, redirecting...");
        onSuccess(userProfile);
        return;
      } catch (apiError: any) {
        const errorMsg =
          apiError.response?.data?.message || apiError.message || "API Error";
        setErrorMsg(errorMsg);
      }
    },
  });
  const signupForm = useAppForm({
    defaultValues: {
      name: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
      market: "",
      supplierType: "",
      businessName: "",
    } satisfies z.infer<typeof signupFormScema>,
    validators: {
      onChange: signupFormScema,
    },
    onSubmit: async ({ value }) => {
      setErrorMsg("");
      try {
        if (selectedRole === UserRole.VENDOR) {
          await ApiService.auth.register({
            name: value.name,
            email: value.email,
            password: value.password,
            phoneNumber: value.phoneNumber,
            marketId: value.market,
            role: selectedRole,
          });
        }

        if (selectedRole === UserRole.SUPPLIER) {
          await ApiService.auth.registerSupplier({
            name: value.name,
            email: value.email,
            password: value.password,
            phoneNumber: value.phoneNumber,
            marketId: value.market,
            role: selectedRole,
            supplierType: value.supplierType,
            businessName: value.businessName,
          });
        }

        setShowVerificationTooltip(true);
      } catch (e: any) {
        setErrorMsg(
          e.response?.data?.message ||
            "Registration failed. Email might be in use.",
        );
      }
    },
  });

  // Handle Token Detection for Reset Password
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const isResetPath = window.location.pathname.includes("reset-password");

    // ONLY auto-switch to FORGOT (reset) mode if we are on the reset-password path
    // This prevents intercepting email verification tokens (which use ?token=)
    if (isResetPath && token) {
      setResetToken(token);
      setMode("FORGOT");
    }
  }, []);

  const handleForgotPassword = async () => {
    if (!email) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    setErrorMsg("");
    setLoading(true);
    try {
      await ApiService.auth.forgotPassword(email);
      setForgotPasswordSuccess(true);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!password) {
      setErrorMsg("Please enter a new password.");
      return;
    }
    if (!resetToken) {
      setErrorMsg("Invalid or missing reset token.");
      return;
    }
    setErrorMsg("");
    setLoading(true);
    try {
      await ApiService.auth.resetPassword(resetToken, password);
      // On success, go back to login
      alert("Password reset successful! Please login with your new password.");
      setMode("LOGIN");
      setResetToken(null);
      // Clean URL
      window.history.replaceState({}, document.title, "/");
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const closeTooltipAndReset = () => {
    setShowVerificationTooltip(false);
    setMode("LOGIN");
  };

  React.useEffect(() => {
    if (mode === "SIGNUP") {
      ApiService.auth
        .getMarkets()
        .then((res) => {
          setMarkets(
            res.data.data.map((m: { id: string; name: string }) => ({
              value: m.id,
              label: m.name,
            })),
          );
        })
        .catch((err) => console.error("Failed to load markets:", err));
    }
  }, [mode]);

  const fillCredential = (cred: (typeof DUMMY_CREDENTIALS)[0]) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setErrorMsg("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 relative">
      <Header
        user={null}
        isSimplified={true}
        onLogoClick={() => setMode("LOGIN")}
      />

      {showVerificationTooltip && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <CardLegacy className="max-w-md w-full relative overflow-hidden rounded-[32px] p-8 border-none shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-2 bg-indigo-600"></div>
            <button
              onClick={closeTooltipAndReset}
              className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={24} />
            </button>
            <div className="text-center py-6">
              <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Mail size={40} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
                Check Email For Verification
              </h3>
              <p className="text-slate-500 text-sm mb-6 leading-relaxed font-medium">
                A secure entry link has been dispatched to{" "}
                <span className="font-black text-indigo-600">{email}</span>.
              </p>

              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex gap-4 text-left mb-8">
                <Info size={20} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-700 leading-relaxed font-bold uppercase tracking-tight">
                  Registry Latency: Check{" "}
                  <span className="underline">Spam or Junk</span> if not visible
                  within 60s. The link is valid for 24 cycles.
                </p>
              </div>

              <ButtonLegacy
                className="w-full h-14 font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100"
                onClick={closeTooltipAndReset}
              >
                Return to Login
              </ButtonLegacy>
            </div>
          </CardLegacy>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 py-12">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter flex items-center justify-center gap-3">
              MMIS{" "}
              <span className="text-indigo-600 bg-indigo-50 px-3 py-1 rounded-2xl">
                HUB
              </span>
            </h1>
            <p className="text-slate-500 mt-3 font-bold uppercase text-[10px] tracking-[0.2em] opacity-60">
              Regional Logistics Intelligence
            </p>
          </div>

          <CardLegacy className="shadow-2xl border-none rounded-[40px] p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-600"></div>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold mb-6 flex gap-2 items-center">
                <Info size={16} /> {errorMsg}
              </div>
            )}

            {mode === "LOGIN" && (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  loginForm.handleSubmit();
                }}
              >
                <h2 className="text-xl font-black mb-8 text-center text-slate-800 tracking-tight">
                  Login
                </h2>

                <loginForm.AppField name="email">
                  {(field) => (
                    <field.InputField
                      label="Email"
                      placeholder="operator@mmis.ug"
                      prefixIcon={Mail}
                      className="bg-slate-50"
                    />
                  )}
                </loginForm.AppField>

                <loginForm.AppField name="password">
                  {(field) => (
                    <field.InputField
                      label="Password"
                      placeholder="••••••••"
                      prefixIcon={Lock}
                      className="bg-slate-50"
                      type="password"
                    />
                  )}
                </loginForm.AppField>

                <div className="flex items-center justify-between mb-8 px-1">
                  <label className="flex items-center text-xs text-slate-500 cursor-pointer font-bold uppercase tracking-widest hover:text-indigo-600 transition-colors">
                    <input
                      type="checkbox"
                      className="mr-2 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />{" "}
                    Remember Me
                  </label>
                  <button
                    onClick={() => setMode("FORGOT")}
                    className="text-xs text-indigo-600 font-bold uppercase tracking-widest hover:underline"
                    type="button"
                  >
                    Forget Password?
                  </button>
                </div>

                <loginForm.AppForm>
                  <loginForm.SubmitButton className="w-full h-12">
                    Login
                  </loginForm.SubmitButton>
                </loginForm.AppForm>

                <div className="mb-6 grid grid-cols-2 gap-2">
                  {/* Render all dummy credentials including Gate Staff and User */}
                  {DUMMY_CREDENTIALS.map((cred) => (
                    <button
                      key={cred.label}
                      onClick={() => fillCredential(cred)}
                      className="text-[10px] text-left px-3 py-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 rounded-lg text-slate-500 transition-colors font-bold uppercase"
                    >
                      {cred.label}
                    </button>
                  ))}
                </div>

                <div className="text-center space-y-4 pt-6 border-t border-slate-50">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <button
                      onClick={() => {
                        setMode("SIGNUP");
                        setSelectedRole(UserRole.VENDOR);
                      }}
                      className="text-indigo-600 hover:underline"
                    >
                      Register Vendor
                    </button>{" "}
                    /{" "}
                    <button
                      onClick={() => {
                        setMode("SIGNUP");
                        setSelectedRole(UserRole.SUPPLIER);
                      }}
                      className="text-indigo-600 hover:underline"
                    >
                      Register Supplier
                    </button>
                  </p>
                  <button
                    onClick={() => setMode("CONTACT")}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors"
                  >
                    Contact Admin
                  </button>
                </div>
              </form>
            )}

            {mode === "SIGNUP" && (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  signupForm.handleSubmit();
                }}
              >
                <h2 className="text-xl font-black mb-8 text-center text-slate-800 tracking-tight">
                  Register {selectedRole}
                </h2>

                <signupForm.AppField name="name">
                  {(field) => (
                    <field.InputField
                      label="Name"
                      placeholder="Mukasa James"
                      prefixIcon={User}
                      className="bg-slate-50"
                    />
                  )}
                </signupForm.AppField>

                <signupForm.AppField name="phoneNumber">
                  {(field) => (
                    <field.PhoneField
                      label="Phone Number"
                      defaultCountry="UG"
                      international
                      className="bg-slate-50"
                      countryCallingCodeEditable={false}
                      countrySelectProps={{ disabled: true }}
                    />
                  )}
                </signupForm.AppField>

                <signupForm.AppField name="email">
                  {(field) => (
                    <field.InputField
                      label="Email"
                      placeholder="name@domain.com"
                      prefixIcon={Mail}
                      className="bg-slate-50"
                    />
                  )}
                </signupForm.AppField>

                <signupForm.AppField name="password">
                  {(field) => (
                    <field.InputField
                      label="Password"
                      placeholder="Secure Passphrase"
                      prefixIcon={Lock}
                      className="bg-slate-50"
                      type="password"
                    />
                  )}
                </signupForm.AppField>

                <signupForm.AppField name="confirmPassword">
                  {(field) => (
                    <field.InputField
                      label="Confirm Password"
                      placeholder="Repeat Passphrase"
                      prefixIcon={Lock}
                      className="bg-slate-50"
                      type="password"
                    />
                  )}
                </signupForm.AppField>

                <signupForm.AppField name="market">
                  {(field) => (
                    <field.SelectField
                      label="Target Market"
                      placeholder="Select a market"
                      className="bg-slate-50"
                      options={markets}
                    />
                  )}
                </signupForm.AppField>

                {[UserRole.SUPPLIER].includes(selectedRole) && (
                  <>
                    <signupForm.AppField name="supplierType">
                      {(field) => (
                        <field.SelectField
                          label="Type of Supplier"
                          placeholder="Select a market"
                          className="bg-slate-50"
                          options={suppierTypes}
                        />
                      )}
                    </signupForm.AppField>

                    <signupForm.AppField name="businessName">
                      {(field) => (
                        <field.InputField
                          label="Business Name"
                          className="bg-slate-50"
                          placeholder="Enter your business name"
                        />
                      )}
                    </signupForm.AppField>
                  </>
                )}

                <signupForm.AppForm>
                  <signupForm.SubmitButton className="w-full h-12">
                    Create Account
                  </signupForm.SubmitButton>
                </signupForm.AppForm>

                <div className="text-center flex flex-col gap-4">
                  <button
                    onClick={() => setMode("LOGIN")}
                    className="flex items-center justify-center gap-2 mx-auto text-xs text-indigo-600 hover:text-indigo-800 font-bold uppercase tracking-wide"
                  >
                    Back to Login
                  </button>
                  <button
                    onClick={() => setMode("CONTACT")}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest transition-colors"
                  >
                    Contact Admin
                  </button>
                </div>
              </form>
            )}

            {mode === "FORGOT" && (
              <>
                <h2 className="text-xl font-black mb-8 text-center text-slate-800 tracking-tight">
                  {resetToken ? "Reset Master Key" : "Account Recovery"}
                </h2>

                {forgotPasswordSuccess ? (
                  <div className="text-center py-6">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Mail size={32} />
                    </div>
                    <p className="text-sm text-slate-600 mb-6 font-medium">
                      If an account exists for{" "}
                      <span className="font-bold">{email}</span>, you will
                      receive reset instructions shortly.
                    </p>
                    <ButtonLegacy
                      className="w-full h-12 font-black uppercase tracking-widest text-xs"
                      onClick={() => setForgotPasswordSuccess(false)}
                    >
                      Try Another Email
                    </ButtonLegacy>
                  </div>
                ) : (
                  <>
                    {resetToken ? (
                      <InputLegacy
                        label="New Master Key"
                        type="password"
                        icon={Lock}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e: any) => setPassword(e.target.value)}
                      />
                    ) : (
                      <InputLegacy
                        label="Registry Email"
                        icon={Mail}
                        placeholder="operator@mmis.ug"
                        value={email}
                        onChange={(e: any) => setEmail(e.target.value)}
                      />
                    )}

                    <ButtonLegacy
                      className="w-full h-14 font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 mb-6"
                      onClick={
                        resetToken ? handleResetPassword : handleForgotPassword
                      }
                      loading={loading}
                    >
                      {resetToken ? "Update Master Key" : "Request Recovery"}
                    </ButtonLegacy>
                  </>
                )}

                <button
                  onClick={() => {
                    setMode("LOGIN");
                    setResetToken(null);
                    setForgotPasswordSuccess(false);
                    window.history.replaceState({}, document.title, "/");
                  }}
                  className="w-full flex items-center justify-center gap-2 text-xs text-indigo-600 hover:text-indigo-800 font-bold uppercase tracking-wide"
                >
                  <ArrowLeft size={12} /> Back to Login
                </button>
              </>
            )}

            {mode === "CONTACT" && (
              <>
                <h2 className="text-xl font-black mb-8 text-center text-slate-800 tracking-tight">
                  Contact Administration
                </h2>

                <div className="space-y-6 mb-8">
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                    <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                      <Mail size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        Email Support
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        support@mmis.tevas.ug
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Response time: 24h
                      </p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-4">
                    <div className="bg-emerald-100 p-2 rounded-lg text-emerald-600">
                      <Phone size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        Helpline
                      </h4>
                      <p className="text-xs text-slate-500 mt-1">
                        +256 800 123 456
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        Mon-Fri, 8am - 5pm
                      </p>
                    </div>
                  </div>
                </div>

                <ButtonLegacy
                  className="w-full h-14 font-black uppercase tracking-widest text-xs shadow-xl shadow-indigo-100 mb-6"
                  onClick={() => setMode("LOGIN")}
                >
                  Return to Login
                </ButtonLegacy>
              </>
            )}
          </CardLegacy>
        </div>
      </main>

      <Footer />
    </div>
  );
};
