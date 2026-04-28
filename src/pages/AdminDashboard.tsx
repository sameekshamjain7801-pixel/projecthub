import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { clearAdminSession, getAdminSession, hashPassword } from "@/utils/auth";
import AppHeader from "@/components/AppHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, KeyRound, RotateCcw, Users, FolderKanban, CheckCircle2, Loader2, Settings } from "lucide-react";
import { toast } from "sonner";

type Project = { id: string; title: string; description: string | null; is_selected: boolean };
type Student = { id: string; name: string; section: string; usn: string; contact: string; email: string };
type SelectionRow = {
  id: string; created_at: string;
  students: Student | null;
  projects: { id: string; title: string } | null;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const admin = getAdminSession();
  
  const [editProj, setEditProj] = useState<Project | null>(null);
  const [newProjOpen, setNewProjOpen] = useState(false);
  const [newProj, setNewProj] = useState({ title: "", description: "" });
  const [pwStudent, setPwStudent] = useState<Student | null>(null);
  const [newPw, setNewPw] = useState("");
  const [working, setWorking] = useState(false);
  
  const [adminEmail, setAdminEmail] = useState(admin?.email || "");
  const [adminNewPw, setAdminNewPw] = useState("");

  useEffect(() => {
    if (!admin) navigate("/admin");
  }, [admin, navigate]);

  // Use React Query for data fetching
  const { data: students = [], isLoading: loadingStudents } = useQuery({
    queryKey: ["admin-students"],
    queryFn: async () => {
      const { data } = await supabase.from("students").select("*").order("created_at", { ascending: false });
      return (data as Student[]) || [];
    },
  });

  const { data: projects = [], isLoading: loadingProjects } = useQuery({
    queryKey: ["admin-projects"],
    queryFn: async () => {
      const { data } = await supabase.from("projects").select("*").order("title");
      return (data as Project[]) || [];
    },
  });

  const { data: selections = [], isLoading: loadingSelections } = useQuery({
    queryKey: ["admin-selections"],
    queryFn: async () => {
      const { data } = await supabase.from("selections")
        .select("id, created_at, students(*), projects(id,title)")
        .order("created_at", { ascending: false });
      return (data as unknown as SelectionRow[]) || [];
    },
  });

  const isLoading = loadingStudents || loadingProjects || loadingSelections;

  const logout = () => { clearAdminSession(); navigate("/"); };

  // Helper to invalidate all admin queries
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-students"] });
    queryClient.invalidateQueries({ queryKey: ["admin-projects"] });
    queryClient.invalidateQueries({ queryKey: ["admin-selections"] });
  };

  // ---- project actions
  const addProject = async () => {
    if (!newProj.title.trim()) { toast.error("Title required"); return; }
    setWorking(true);
    const { error } = await supabase.from("projects").insert({
      title: newProj.title.trim(),
      description: newProj.description.trim() || null,
    });
    setWorking(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Project added");
    setNewProj({ title: "", description: "" });
    setNewProjOpen(false);
    refresh();
  };

  const updateProject = async () => {
    if (!editProj) return;
    setWorking(true);
    const { error } = await supabase.from("projects")
      .update({ title: editProj.title, description: editProj.description })
      .eq("id", editProj.id);
    setWorking(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Project updated");
    setEditProj(null);
    refresh();
  };

  const deleteProject = async (id: string) => {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Project deleted");
    refresh();
  };

  // ---- selection actions
  const removeSelection = async (sel: SelectionRow) => {
    const { error } = await supabase.from("selections").delete().eq("id", sel.id);
    if (error) { toast.error(error.message); return; }
    if (sel.projects?.id) {
      await supabase.from("projects").update({ is_selected: false }).eq("id", sel.projects.id);
    }
    toast.success("Selection removed — project freed");
    refresh();
  };

  // ---- password change
  const changePassword = async () => {
    if (!pwStudent || newPw.length < 6) { toast.error("Min 6 chars"); return; }
    setWorking(true);
    const hashed = await hashPassword(newPw);
    const { error } = await supabase.from("students").update({ password: hashed }).eq("id", pwStudent.id);
    setWorking(false);
    if (error) { toast.error(error.message); return; }
    toast.success(`Password updated for ${pwStudent.name}`);
    setPwStudent(null);
    setNewPw("");
  };

  const updateAdminProfile = async () => {
    if (!adminEmail.trim()) { toast.error("Email required"); return; }
    setWorking(true);
    try {
      const updates: any = { email: adminEmail.trim() };
      if (adminNewPw.trim()) {
        if (adminNewPw.length < 6) { toast.error("Password must be at least 6 characters"); return; }
        updates.password = await hashPassword(adminNewPw.trim());
      }
      
      const { error } = await supabase.from("admin").update(updates).eq("id", admin!.id);
      if (error) { toast.error(error.message); return; }
      
      toast.success("Admin profile updated! Please log in again.");
      logout();
    } finally {
      setWorking(false);
    }
  };

  const stats = {
    students: students.length,
    projects: projects.length,
    selected: projects.filter((p) => p.is_selected).length,
    available: projects.filter((p) => !p.is_selected).length,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <AppHeader title="Admin Dashboard" subtitle={admin?.email} onLogout={logout} />
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AppHeader title="Admin Dashboard" subtitle={admin?.email} onLogout={logout} />
      <main className="container py-6 sm:py-10 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard icon={<Users className="h-5 w-5" />} label="Students" value={stats.students} />
          <StatCard icon={<FolderKanban className="h-5 w-5" />} label="Projects" value={stats.projects} />
          <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Selected" value={stats.selected} />
          <StatCard icon={<FolderKanban className="h-5 w-5" />} label="Available" value={stats.available} />
        </div>

        <Tabs defaultValue="selections" className="w-full">
          <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex h-auto sm:h-10">
            <TabsTrigger value="selections">Selections</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* SELECTIONS */}
          <TabsContent value="selections" className="space-y-3 mt-4">
            {selections.length === 0 && <EmptyMsg text="No selections yet" />}
            {selections.map((s) => (
              <Card key={s.id}>
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{s.projects?.title ?? "—"}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {s.students?.name} • {s.students?.usn} • {s.students?.section}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{s.students?.email}</p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="w-full sm:w-auto">
                        <RotateCcw className="h-4 w-4 sm:mr-2" />
                        <span className="sm:inline">Remove</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove this selection?</AlertDialogTitle>
                        <AlertDialogDescription>
                          The project will become available again and the student can re-select.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => removeSelection(s)}>Remove</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* PROJECTS */}
          <TabsContent value="projects" className="space-y-3 mt-4">
            <div className="flex justify-end">
              <Dialog open={newProjOpen} onOpenChange={setNewProjOpen}>
                <DialogTrigger asChild>
                  <Button className="gradient-primary border-0">
                    <Plus className="h-4 w-4 mr-2" /> Add Project
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>New Project</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input value={newProj.title}
                        onChange={(e) => setNewProj({ ...newProj, title: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Description (optional)</Label>
                      <Textarea value={newProj.description}
                        onChange={(e) => setNewProj({ ...newProj, description: e.target.value })} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={addProject} disabled={working} className="gradient-primary border-0">
                      {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {projects.map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold leading-snug">{p.title}</p>
                      {p.is_selected ? (
                        <Badge variant="secondary" className="shrink-0">Taken</Badge>
                      ) : (
                        <Badge className="shrink-0 bg-success text-success-foreground">Free</Badge>
                      )}
                    </div>
                    {p.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                    )}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => setEditProj(p)}>
                        <Pencil className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Edit</span>
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Delete</span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete "{p.title}"?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will also remove any selection of this project.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => deleteProject(p.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* STUDENTS */}
          <TabsContent value="students" className="space-y-3 mt-4">
            {students.length === 0 && <EmptyMsg text="No students registered" />}
            {students.map((st) => (
              <Card key={st.id}>
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{st.name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {st.usn} • Section {st.section}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{st.email} • {st.contact}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setPwStudent(st)} className="w-full sm:w-auto">
                    <KeyRound className="h-4 w-4 sm:mr-2" />
                    <span className="sm:inline">Change Password</span>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* SETTINGS */}
          <TabsContent value="settings" className="space-y-4 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Settings className="h-5 w-5" /> Admin Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input 
                    type="email" 
                    value={adminEmail} 
                    onChange={(e) => setAdminEmail(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label>New Password (leave blank to keep current)</Label>
                  <Input 
                    type="password" 
                    placeholder="Min 6 characters"
                    value={adminNewPw} 
                    onChange={(e) => setAdminNewPw(e.target.value)} 
                  />
                </div>
                <Button 
                  onClick={updateAdminProfile} 
                  disabled={working}
                  className="gradient-primary border-0 w-full sm:w-auto"
                >
                  {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit project */}
      <Dialog open={!!editProj} onOpenChange={(o) => !o && setEditProj(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Project</DialogTitle></DialogHeader>
          {editProj && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Title</Label>
                <Input value={editProj.title}
                  onChange={(e) => setEditProj({ ...editProj, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={editProj.description ?? ""}
                  onChange={(e) => setEditProj({ ...editProj, description: e.target.value })} />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={updateProject} disabled={working} className="gradient-primary border-0">
              {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change password */}
      <Dialog open={!!pwStudent} onOpenChange={(o) => { if (!o) { setPwStudent(null); setNewPw(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>For {pwStudent?.name} ({pwStudent?.email})</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>New Password</Label>
            <Input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          </div>
          <DialogFooter>
            <Button onClick={changePassword} disabled={working} className="gradient-primary border-0">
              {working && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const StatCard = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) => (
  <Card className="shadow-soft">
    <CardHeader className="pb-2">
      <div className="flex items-center justify-between">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <div className="text-primary">{icon}</div>
      </div>
    </CardHeader>
    <CardContent>
      <p className="text-2xl sm:text-3xl font-bold">{value}</p>
    </CardContent>
  </Card>
);

const EmptyMsg = ({ text }: { text: string }) => (
  <Card><CardContent className="p-8 text-center text-muted-foreground">{text}</CardContent></Card>
);

export default AdminDashboard;
