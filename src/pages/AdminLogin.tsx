import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { setAdminSession, verifyPassword, hashPassword } from "@/utils/auth";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error: fetchError } = await supabase.from("admin")
        .select("id, email, password")
        .eq("email", email.trim().toLowerCase())
        .maybeSingle();
      
      if (fetchError) {
        toast.error("Database error: " + fetchError.message + " (" + fetchError.code + ")");
        console.error(fetchError);
        return;
      }

      if (!data) { 
        toast.error("No admin found with this email. Please check your Supabase table."); 
        return; 
      }

      const ok = await verifyPassword(password, data.password);
      if (!ok) { 
        toast.error("Password mismatch. Please check the 'password' column in your Supabase table."); 
        return; 
      }

      setAdminSession({ id: data.id, email: data.email });
      toast.success("Welcome, Admin");
      navigate("/admin/dashboard");
    } catch (err: any) {
      toast.error("Unexpected error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md shadow-elegant">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Admin Login</CardTitle>
          <CardDescription>Manage students and projects</CardDescription>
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
              Login as Admin
            </Button>

          </form>
        </CardContent>
      </Card>
    </main>
  );
};

export default AdminLogin;
