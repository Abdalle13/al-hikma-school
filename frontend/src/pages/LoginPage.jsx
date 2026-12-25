import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { ArrowLeft, Eye, EyeOff, GraduationCap } from "lucide-react";
import { Input } from "../components/ui/Input.jsx";
import { Button } from "../components/ui/Button.jsx";
import { login } from "../redux/slices/authSlice.js";
import { roleHome } from "../utils/roles.js";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const status = useSelector((s) => s.auth.status);
  const currentUser = useSelector((s) => s.auth.user);
  const { schoolName, tagline, logo } = useSelector((s) => s.settings.data);

  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // already signed in — go straight to that account's portal
  if (currentUser) {
    return <Navigate to={roleHome(currentUser.role)} replace />;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!loginId.trim()) {
      setError("Enter your email or admission number");
      return;
    }
    if (!password) {
      setError("Enter your password");
      return;
    }
    const result = await dispatch(login({ loginId: loginId.trim(), password }));
    if (login.fulfilled.match(result)) {
      const { user } = result.payload;
      toast.success(`Welcome, ${user.name.split(" ")[0]}`);
      navigate(location.state?.from?.pathname || roleHome(user.role), { replace: true });
    } else {
      setError(result.payload || "Could not log you in, please try again");
    }
  }

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* Left Brand Showcase Panel (Desktop) */}
      <aside className="hidden lg:flex flex-col justify-between min-h-screen bg-[#0F172A] text-white px-12 xl:px-16 py-12 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-3">
            {logo ? (
              <img src={logo} alt={schoolName} className="h-9 w-auto rounded-lg" />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-white">
                <GraduationCap className="h-5 w-5" />
              </span>
            )}
            <span className="font-heading text-lg font-bold tracking-tight text-white">
              {schoolName || "Al Hikma School"}
            </span>
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            School Portal
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6 my-auto py-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">
            Unified Academic Portal
          </p>
          <h2 className="font-heading text-4xl xl:text-5xl font-bold tracking-tight leading-[1.15] text-white">
            Connected learning for families, teachers &amp; students.
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            {tagline || "Follow attendance, exam results, timetables, report cards, and fee statements online from any device."}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2 max-w-md">
            {[
              { label: "Admin & Staff", desc: "Classes, exams & fees" },
              { label: "Parents & Students", desc: "Grades & attendance" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-xs font-semibold text-white">{item.label}</p>
                <p className="text-[11px] text-slate-400 mt-1">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-6">
          <span>&copy; {new Date().getFullYear()} {schoolName || "Al Hikma School"}</span>
          <span>
            Built by{" "}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-400 hover:text-white transition-colors"
            >
              Abdalle Hussein
            </a>
          </span>
        </div>
      </aside>

      {/* Right Form Column */}
      <div className="flex flex-col min-h-screen bg-bg">
        <header className="w-full px-6 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-fg shadow-xs hover:bg-surface-2 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-5 py-8 gap-6">
          <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-7 sm:p-10 shadow-sm">
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="lg:hidden mb-3">
                {logo ? (
                  <img src={logo} alt={schoolName} className="h-10 w-auto mx-auto" />
                ) : (
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary mx-auto">
                    <GraduationCap className="h-6 w-6" />
                  </span>
                )}
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-fg">Portal login</h1>
              <p className="mt-1.5 text-sm text-muted">
                Staff and parents use their email. Students use their admission number.
              </p>
            </div>

            <form className="mt-7 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
              {error ? (
                <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-sm text-danger">
                  {error}
                </p>
              ) : null}

              <Input
                label="Email or admission number"
                placeholder="e.g. john@example.com or ADM-101"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                autoComplete="username"
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-[34px] text-muted hover:text-fg p-1"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <Button type="submit" size="lg" disabled={status === "loading"} className="mt-1">
                {status === "loading" ? "Logging in..." : "Log in"}
              </Button>
            </form>

            <p className="mt-7 border-t border-border pt-5 text-center text-xs leading-relaxed text-muted">
              Accounts are created by the school; there is no public sign up. If you forgot your password,
              ask the school office to reset it.
            </p>
          </div>

          <p className="lg:hidden text-xs text-muted text-center">
            Built by{" "}
            <a
              href="https://abdalle-portfolio.netlify.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary hover:underline"
            >
              Abdalle Hussein
            </a>
          </p>
        </main>
      </div>
    </div>
  );
}
