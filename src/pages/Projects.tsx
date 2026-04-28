import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { clearStudentSession, getStudentSession } from "@/utils/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import AppHeader from "@/components/AppHeader";
import { CheckCircle2, Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Project = {
  id: string;
  title: string;
  description: string | null;
  is_selected: boolean;
};

const Projects = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = getStudentSession();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!session) navigate("/login");
  }, [session, navigate]);

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const { data } = await supabase.from("projects").select("*").order("title");
      return (data as Project[]) || [];
    },
  });

  const { data: mySelectionData, isLoading: loadingMySelection } = useQuery({
    queryKey: ["my-selection", session?.id],
    queryFn: async () => {
      if (!session) return null;
      const { data } = await supabase.from("selections").select("project_id").eq("student_id", session.id).maybeSingle();
      return data?.project_id ?? null;
    },
    enabled: !!session,
  });

  const isLoading = loadingProjects || loadingMySelection;
  const mySelection = mySelectionData;

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["projects"] });
    queryClient.invalidateQueries({ queryKey: ["my-selection", session?.id] });
  };

  const logout = () => {
    clearStudentSession();
    navigate("/");
  };

  const confirmSelect = async () => {
    if (!confirmId || !session) return;
    setSubmitting(true);
    try {
      // Re-check that project is still available
      const { data: proj } = await supabase
        .from("projects").select("is_selected").eq("id", confirmId).maybeSingle();
      if (!proj) { toast.error("Project not found"); return; }
      if (proj.is_selected) {
        toast.error("Sorry — already taken by someone else");
        setConfirmId(null);
        refresh();
        return;
      }
      const { error: insErr } = await supabase.from("selections").insert({
        student_id: session.id, project_id: confirmId,
      });
      if (insErr) {
        if (insErr.code === "23505") {
          toast.error("This project was just taken — please refresh");
        } else {
          toast.error(insErr.message);
        }
        refresh();
        return;
      }
      await supabase.from("projects").update({ is_selected: true }).eq("id", confirmId);
      toast.success("✅ Project Selected Successfully");
      setConfirmId(null);
      refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const selectedProject = projects.find((p) => p.id === mySelection);
  const confirmingProject = projects.find((p) => p.id === confirmId);

  return (
    <div className="min-h-screen">
      <AppHeader
        title="Project Portal"
        subtitle={session ? `${session.name} • ${session.usn}` : ""}
        onLogout={logout}
      />
      <main className="container py-6 sm:py-10">
        {mySelection && selectedProject && (
          <Card className="mb-6 border-2 border-primary/40 shadow-glow"
            style={{ background: "var(--gradient-card-selected)" }}>
            <CardHeader>
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl gradient-primary">
                  <CheckCircle2 className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                    Your Selected Project
                  </p>
                  <CardTitle className="text-xl sm:text-2xl mt-1">
                    {selectedProject.title}
                  </CardTitle>
                </div>
              </div>
            </CardHeader>
          </Card>
        )}

        <div className="mb-5 flex items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold">
            {mySelection ? "All Projects" : "Choose Your Project"}
          </h2>

        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {projects.map((p) => {
              const isMine = p.id === mySelection;
              const taken = p.is_selected && !isMine;
              const disabled = !!mySelection || taken;
              return (
                <Card
                  key={p.id}
                  className={`flex flex-col transition-all ${
                    isMine
                      ? "border-2 border-primary shadow-elegant"
                      : taken
                      ? "opacity-60"
                      : "hover:shadow-elegant hover:-translate-y-0.5"
                  }`}
                  style={isMine ? { background: "var(--gradient-card-selected)" } : undefined}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-snug">{p.title}</CardTitle>
                      {isMine && (
                        <Badge className="shrink-0 gradient-primary border-0 text-primary-foreground">
                          Your Project
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto pt-0">
                    {isMine ? (
                      <div className="flex items-center gap-2 text-sm font-medium text-primary">
                        <CheckCircle2 className="h-4 w-4" /> Selected
                      </div>
                    ) : taken ? (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Lock className="h-4 w-4" /> Already Selected
                      </div>
                    ) : (
                      <Button
                        onClick={() => setConfirmId(p.id)}
                        disabled={disabled}
                        className="w-full gradient-primary border-0"
                      >
                        Select
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <AlertDialog open={!!confirmId} onOpenChange={(o) => !o && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm your selection</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to select <strong>{confirmingProject?.title}</strong>.
              This is final — you cannot change your project later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSelect} disabled={submitting}
              className="gradient-primary border-0">
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Projects;
