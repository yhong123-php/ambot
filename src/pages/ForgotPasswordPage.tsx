import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock: just show success
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary"><Shield className="h-5 w-5 text-primary-foreground" /></div>
          <h1 className="text-lg font-bold">Brgy. San Jose</h1>
        </div>

        {sent ? (
          <div className="text-center">
            <h2 className="text-2xl font-bold">Check your email</h2>
            <p className="mt-2 text-sm text-muted-foreground">We sent a password reset link to <span className="font-medium text-foreground">{email}</span></p>
            <Link to="/" className="inline-flex items-center gap-1 mt-6 text-sm font-medium text-primary hover:underline"><ArrowLeft className="h-4 w-4" /> Back to Login</Link>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-bold">Forgot password?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Enter your email and we'll send you a reset link</p>
            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
              <Button type="submit" className="w-full mt-2">Send Reset Link</Button>
            </form>
            <p className="mt-6 text-center text-xs text-muted-foreground"><Link to="/" className="font-medium text-primary hover:underline">Back to Login</Link></p>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
