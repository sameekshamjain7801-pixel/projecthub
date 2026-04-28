import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getStudentSession } from "@/utils/auth";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (getStudentSession()) navigate("/projects");
  }, [navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl text-center space-y-8">

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight">
          <span className="text-gradient">Project</span>
          <br />
          Selection Portal
        </h1>
        <p className="mx-auto max-w-md text-base sm:text-lg text-muted-foreground">
          Choose your final project. One student, one project. Lock it in before
          someone else does.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Button size="lg" className="w-full sm:w-auto gradient-primary border-0 shadow-elegant" onClick={() => navigate("/login")}>
            Student Login
          </Button>
          <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => navigate("/register")}>
            Register
          </Button>
        </div>
      </div>
    </main>
  );
};

export default Index;
