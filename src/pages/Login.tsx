import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { setStudentSession, verifyPassword } from "@/utils/auth";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Enter email and password");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("students")
        .select("id, name, email, usn, section, password")
        .eq("email", email.trim().toLowerCase())
        .maybeSingle();
      if (error) { toast.error(error.message); return; }
      if (!data) { toast.error("Invalid email or password"); return; }
      const ok = await verifyPassword(password, data.password);
      if (!ok) { toast.error("Invalid email or password"); return; }
      setStudentSession({
        id: data.id, name: data.name, email: data.email,
        usn: data.usn, section: data.section,
      });
      toast.success(`Welcome, ${data.name}`);
      navigate("/projects");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md shadow-elegant">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Student Login</CardTitle>
          <CardDescription>Access your project portal</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full gradient-primary border-0">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              No account?{" "}
              <Link to="/register" className="text-primary font-semibold hover:underline">Register</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default Login;
