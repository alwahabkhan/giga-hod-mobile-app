import { useEffect, useState } from "react";
import { Building2, Check, Eye, EyeOff, HelpCircle, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DEPARTMENT_LIST, DEPARTMENTS } from "@/data/departments";
import { useHod } from "@/context/HodContext";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DepartmentId } from "@/types/hod";

export function SplashAndLogin() {
  const { login, departmentId } = useHod();
  const [showSplash, setShowSplash] = useState(true);
  const [selectedDept, setSelectedDept] = useState<DepartmentId>(departmentId);
  const activeDept = DEPARTMENTS[selectedDept];
  const [identifier, setIdentifier] = useState(activeDept.hod.email);
  const [password, setPassword] = useState("GigaHOD@2026");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectDept = (dept: DepartmentId) => {
    setSelectedDept(dept);
    setIdentifier(DEPARTMENTS[dept].hod.email);
    setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError("Please enter your official email or Employee ID and password.");
      return;
    }
    setError("");
    login(selectedDept);
  };

  if (showSplash) {
    return (
      <button
        type="button"
        onClick={() => setShowSplash(false)}
        className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black text-white"
      >
        <div className="absolute inset-0 bg-navy-gradient" />
        <div className="pointer-events-none absolute left-1/2 top-[38%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/30 blur-3xl" />
        <div className="relative flex flex-col items-center px-8 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-white/10 ring-1 ring-gold/50">
            <Building2 className="h-8 w-8 text-gold" />
          </div>
          <p className="mt-6 font-display text-[13px] font-semibold tracking-[0.22em] text-gold uppercase">Giga Group</p>
          <h1 className="mt-2 font-display text-[32px] font-semibold leading-none text-white">HOD Portal</h1>
          <div className="mt-5 h-px w-14 bg-gold" />
          <p className="mt-4 max-w-[240px] text-[13px] leading-relaxed text-white/75">
            Lead. Manage. Deliver. Department supervision in one place.
          </p>
        </div>
        <div className="absolute bottom-[72px] h-px w-28 overflow-hidden bg-white/15">
          <div className="h-full w-2/3 bg-gold" />
        </div>
      </button>
    );
  }

  return (
    <>
      <div className="flex min-h-screen flex-col px-6 pb-8 pt-[max(env(safe-area-inset-top),24px)]">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary">
            <Building2 className="h-5 w-5 text-gold" />
          </div>
          <span className="font-display text-[15px] font-semibold tracking-tight text-primary">Giga Group</span>
        </div>
        <h1 className="mt-10 text-[26px] font-semibold text-primary">Sign in</h1>
        <p className="mt-1 text-[14px] text-muted-foreground">
          Welcome back. Access your department workspace.
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <p className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Select Demo Department Workspace
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {DEPARTMENT_LIST.map((dept) => {
                const active = dept.id === selectedDept;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => handleSelectDept(dept.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-teal bg-teal text-teal-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                    {dept.shortName}
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-teal-soft/70 px-3 py-2 text-xs text-foreground">
              <ShieldCheck className="h-4 w-4 shrink-0 text-teal" />
              <span>
                Demo HOD: <strong>{activeDept.hod.name}</strong> ({activeDept.hod.employeeId})
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="hod-id" className="text-xs font-semibold text-foreground">
                Official Email / Employee ID
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="hod-id"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="ahmed.khan@gigagroup.com"
                  className="h-12 rounded-xl border-input bg-card pl-9 text-[14.5px] focus-visible:border-gold focus-visible:ring-gold/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hod-password" className="text-xs font-semibold text-foreground">
                Password
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="hod-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl border-input bg-card pr-10 pl-9 text-[14.5px] focus-visible:border-gold focus-visible:ring-gold/20"
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="rounded-lg bg-destructive-soft px-3 py-2 text-xs font-medium text-destructive">{error}</p>}

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
                <Checkbox checked={rememberMe} onCheckedChange={(v) => setRememberMe(v === true)} />
                Remember Me
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-[13px] font-semibold text-accent-foreground"
              >
                Forgot Password?
              </button>
            </div>

            <Button type="submit" className="!mt-2 h-12 w-full rounded-xl bg-gold text-[15px] font-semibold text-black shadow-float hover:bg-gold/90">
              Sign In to {activeDept.shortName} Workspace
            </Button>
          </form>

          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Need access help? Contact IT Support
            </button>
          </div>
        </div>
      </div>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Reset HOD Password</DialogTitle>
            <DialogDescription>
              Password resets for Department Heads are verified via Giga Group IT Desk.
            </DialogDescription>
          </DialogHeader>
          <Button
            onClick={() => {
              setForgotOpen(false);
              toast.success(`Reset instructions sent to ${activeDept.hod.email}`);
            }}
            className="w-full rounded-xl bg-primary text-primary-foreground"
          >
            Send Verification Link
          </Button>
        </DialogContent>
      </Dialog>

      <Dialog open={supportOpen} onOpenChange={setSupportOpen}>
        <DialogContent className="max-w-[360px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>Giga Group IT Support</DialogTitle>
            <DialogDescription>
              Contact Enterprise Support for HOD account provisioning or department access issues.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 rounded-xl bg-muted p-3 text-xs">
            <p><strong>Helpdesk Email:</strong> it.support@gigagroup.com</p>
            <p><strong>Internal Ext:</strong> +92 51 111-444-200 (Ext. 404)</p>
            <p><strong>Hours:</strong> Mon–Sat, 9:00 AM – 6:00 PM PKT</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}