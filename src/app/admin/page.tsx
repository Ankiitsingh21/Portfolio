"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban,
  Code2,
  Plus,
  Trash2,
  ExternalLink,
  Github,
  Check,
  AlertCircle,
  X,
  ArrowLeft,
  User,
  Wrench,
  Settings,
  Lock,
  Pencil,
  LogOut,
} from "lucide-react";

type Tab = "projects" | "platforms" | "skills" | "profile" | "settings";

interface Project {
  _id: string;
  title: string;
  description: string;
  liveUrl: string;
  repoUrl: string;
  tags: string[];
}

interface Platform {
  _id: string;
  name: string;
  username: string;
  profileUrl: string;
  manualCount: number;
}

interface SkillItem {
  _id: string;
  name: string;
  category: string;
}

interface PersonalInfo {
  name: string;
  headline: string;
  about: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  resume: string;
}

function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 40, scale: 0.95 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl text-sm font-medium shadow-2xl border ${
        type === "success"
          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
          : "bg-red-500/10 border-red-500/30 text-red-400"
      }`}
    >
      {type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
      {message}
    </motion.div>
  );
}

function TagInput({
  tags,
  onChange,
}: {
  tags: string[];
  onChange: (t: string[]) => void;
}) {
  const [input, setInput] = useState("");
  const addTag = () => {
    const t = input.trim();
    if (t && !tags.includes(t)) onChange([...tags, t]);
    setInput("");
  };
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-300 mb-1.5">
        Tech Stack
      </label>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium border border-blue-500/20"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(tags.filter((t) => t !== tag))}
              className="hover:text-red-400 transition-colors"
            >
              <X size={12} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder="e.g. Next.js, TypeScript..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-800/60 border border-neutral-700 text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-4 py-2.5 rounded-xl bg-neutral-800/60 border border-neutral-700 text-sm text-neutral-400 hover:text-neutral-200 hover:border-neutral-600 transition-all"
        >
          Add
        </button>
      </div>
    </div>
  );
}

const inp =
  "w-full px-4 py-2.5 rounded-xl bg-neutral-800/60 border border-neutral-700 text-sm text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all";
const btnPrimary =
  "flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium transition-colors";
const btnSecondary =
  "px-5 py-2.5 rounded-xl border border-neutral-700 text-sm text-neutral-400 hover:text-neutral-200 hover:border-neutral-600 transition-all";

const platformOptions = [
  "LeetCode",
  "GeeksforGeeks",
  "Codeforces",
  "CodeChef",
  "HackerRank",
  "HackerEarth",
  "AtCoder",
  "Codolio",
];
const categoryOptions = ["language", "framework", "database", "other"];

const tabItems: { key: Tab; label: string; icon: typeof FolderKanban }[] = [
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "platforms", label: "Platforms", icon: Code2 },
  { key: "skills", label: "Skills", icon: Wrench },
  { key: "profile", label: "Profile", icon: User },
  { key: "settings", label: "Settings", icon: Settings },
];

function AdminPageContent() {
  const [auth, setAuth] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab") as Tab | null;
  const [tab, setTabState] = useState<Tab>(
    tabParam &&
      ["projects", "platforms", "skills", "profile", "settings"].includes(
        tabParam,
      )
      ? tabParam
      : "projects",
  );
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const setTab = useCallback(
    (t: Tab) => {
      setTabState(t);
      router.replace(`/admin?tab=${t}`, { scroll: false });
    },
    [router],
  );

  const [projects, setProjects] = useState<Project[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [personal, setPersonal] = useState<PersonalInfo>({
    name: "",
    headline: "",
    about: "",
    email: "",
    phone: "",
    linkedin: "",
    github: "",
    resume: "",
  });
  const [loading, setLoading] = useState(true);

  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    liveUrl: "",
    repoUrl: "",
    tags: [] as string[],
  });
  const [editingProject, setEditingProject] = useState<string | null>(null);

  const [showPlatformForm, setShowPlatformForm] = useState(false);
  const [platformForm, setPlatformForm] = useState({
    name: "",
    username: "",
    profileUrl: "",
    manualCount: 0,
  });
  const [editingPlatform, setEditingPlatform] = useState<string | null>(null);

  const [showSkillForm, setShowSkillForm] = useState(false);
  const [skillForm, setSkillForm] = useState({
    name: "",
    category: "language",
  });

  const [pwForm, setPwForm] = useState({ current: "", next: "", confirm: "" });

  const headers = useCallback(
    () => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("admin_pwd") || ""}`,
    }),
    [],
  );

  const showToast = useCallback(
    (m: string, t: "success" | "error") => setToast({ message: m, type: t }),
    [],
  );

  useEffect(() => {
    const pwd = localStorage.getItem("admin_pwd");
    if (!pwd) {
      setAuthLoading(false);
      return;
    }
    fetch("/api/auth", { headers: { Authorization: `Bearer ${pwd}` } })
      .then((r) => r.json())
      .then((d) => setAuth(d.authenticated))
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const fetchAll = useCallback(async () => {
    try {
      const [proj, plat, sk, info] = await Promise.all([
        fetch("/api/projects").then((r) => r.json()),
        fetch("/api/platforms").then((r) => r.json()),
        fetch("/api/skills").then((r) => r.json()),
        fetch("/api/personal").then((r) => r.json()),
      ]);
      setProjects(proj);
      setPlatforms(plat);
      setSkills(sk);
      if (info?.name) setPersonal(info);
    } catch {
      showToast("Failed to load data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (auth) fetchAll();
  }, [auth, fetchAll]);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (data.authenticated) {
        localStorage.setItem("admin_pwd", password);
        setAuth(true);
      } else {
        setAuthError("Invalid password");
      }
    } catch {
      setAuthError("Connection failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("admin_pwd");
    setAuth(false);
    setPassword("");
    router.push("/");
  };

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProject) {
        const res = await fetch("/api/projects", {
          method: "PUT",
          headers: headers(),
          body: JSON.stringify({ _id: editingProject, ...projectForm }),
        });
        if (!res.ok) throw new Error();
        const updated = await res.json();
        setProjects((p) =>
          p.map((x) => (x._id === editingProject ? updated : x)),
        );
        showToast(`"${updated.title}" updated`, "success");
      } else {
        const res = await fetch("/api/projects", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(projectForm),
        });
        if (!res.ok) throw new Error();
        const created = await res.json();
        setProjects((p) => [...p, created]);
        showToast(`"${created.title}" added`, "success");
      }
      setProjectForm({
        title: "",
        description: "",
        liveUrl: "",
        repoUrl: "",
        tags: [],
      });
      setShowProjectForm(false);
      setEditingProject(null);
    } catch {
      showToast("Failed to save project", "error");
    }
  };

  const deleteProject = async (id: string, title: string) => {
    try {
      await fetch(`/api/projects?id=${id}`, {
        method: "DELETE",
        headers: headers(),
      });
      setProjects((p) => p.filter((x) => x._id !== id));
      showToast(`"${title}" removed`, "success");
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const editProject = (p: Project) => {
    setProjectForm({
      title: p.title,
      description: p.description,
      liveUrl: p.liveUrl,
      repoUrl: p.repoUrl,
      tags: p.tags,
    });
    setEditingProject(p._id);
    setShowProjectForm(true);
  };

  const addPlatform = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPlatform) {
        const res = await fetch("/api/platforms", {
          method: "PUT",
          headers: headers(),
          body: JSON.stringify({ _id: editingPlatform, ...platformForm }),
        });
        if (!res.ok) throw new Error();
        const updated = await res.json();
        setPlatforms((p) =>
          p.map((x) => (x._id === editingPlatform ? updated : x)),
        );
        showToast(`${updated.name} updated`, "success");
      } else {
        const res = await fetch("/api/platforms", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify(platformForm),
        });
        if (!res.ok) throw new Error();
        const created = await res.json();
        setPlatforms((p) => [...p, created]);
        showToast(`${created.name} added`, "success");
      }
      setPlatformForm({
        name: "",
        username: "",
        profileUrl: "",
        manualCount: 0,
      });
      setShowPlatformForm(false);
      setEditingPlatform(null);
    } catch {
      showToast("Failed to save platform", "error");
    }
  };

  const deletePlatform = async (id: string, name: string) => {
    try {
      await fetch(`/api/platforms?id=${id}`, {
        method: "DELETE",
        headers: headers(),
      });
      setPlatforms((p) => p.filter((x) => x._id !== id));
      showToast(`${name} removed`, "success");
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const editPlatform = (p: Platform) => {
    setPlatformForm({
      name: p.name,
      username: p.username,
      profileUrl: p.profileUrl,
      manualCount: p.manualCount,
    });
    setEditingPlatform(p._id);
    setShowPlatformForm(true);
  };

  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify(skillForm),
      });
      if (!res.ok) throw new Error();
      const created = await res.json();
      setSkills((s) => [...s, created]);
      setSkillForm({ name: "", category: "language" });
      setShowSkillForm(false);
      showToast(`"${created.name}" added`, "success");
    } catch {
      showToast("Failed to add skill", "error");
    }
  };

  const deleteSkill = async (id: string, name: string) => {
    try {
      await fetch(`/api/skills?id=${id}`, {
        method: "DELETE",
        headers: headers(),
      });
      setSkills((s) => s.filter((x) => x._id !== id));
      showToast(`"${name}" removed`, "success");
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/personal", {
        method: "PUT",
        headers: headers(),
        body: JSON.stringify(personal),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setPersonal(updated);
      showToast("Profile saved", "success");
    } catch {
      showToast("Failed to save", "error");
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.next !== pwForm.confirm) {
      showToast("Passwords don't match", "error");
      return;
    }
    try {
      const res = await fetch("/api/auth", {
        method: "PUT",
        headers: headers(),
        body: JSON.stringify({
          currentPassword: pwForm.current,
          newPassword: pwForm.next,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        showToast(d.error || "Failed", "error");
        return;
      }
      localStorage.setItem("admin_pwd", pwForm.next);
      setPwForm({ current: "", next: "", confirm: "" });
      showToast("Password changed", "success");
    } catch {
      showToast("Failed to change password", "error");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-neutral-400 text-sm"
        >
          Loading...
        </motion.div>
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b] px-6">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={login}
          className="w-full max-w-sm p-8 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-6"
        >
          <div className="text-center">
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-400 mx-auto mb-4">
              <Lock size={24} />
            </div>
            <h1 className="text-xl font-bold text-white">Admin Access</h1>
            <p className="text-neutral-500 text-sm mt-1">
              Enter your password to continue
            </p>
          </div>
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className={inp}
              autoFocus
            />
            {authError && (
              <p className="text-red-400 text-xs mt-2">{authError}</p>
            )}
          </div>
          <button
            type="submit"
            className={`${btnPrimary} w-full justify-center`}
          >
            Sign In
          </button>
        </motion.form>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-neutral-400 text-sm"
        >
          Loading data...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-neutral-100">
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-12">
        <div className="relative z-10 flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-300 transition-colors"
            >
              <ArrowLeft size={14} />
              Back
            </Link>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-neutral-500 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>

        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">
            Admin<span className="text-blue-500">.</span>
          </h1>
          <p className="text-neutral-500 text-sm mt-1">
            Manage your portfolio content
          </p>
        </div>

        <div className="flex gap-1 mb-8 p-1 bg-neutral-900 rounded-xl border border-neutral-800 overflow-x-auto">
          {tabItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                tab === key
                  ? "text-white"
                  : "text-neutral-500 hover:text-neutral-300"
              }`}
            >
              {tab === key && (
                <motion.div
                  layoutId="tab"
                  className="absolute inset-0 bg-neutral-800 rounded-lg border border-neutral-700"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon size={15} />
                {label}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tab === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">
                  Projects{" "}
                  <span className="text-neutral-600 font-normal ml-1 text-sm">
                    {projects.length}
                  </span>
                </h2>
                <button
                  onClick={() => {
                    setShowProjectForm(!showProjectForm);
                    setEditingProject(null);
                    setProjectForm({
                      title: "",
                      description: "",
                      liveUrl: "",
                      repoUrl: "",
                      tags: [],
                    });
                  }}
                  className={btnPrimary}
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>
              <AnimatePresence>
                {showProjectForm && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={addProject}
                    className="overflow-hidden mb-6"
                  >
                    <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Title
                          </label>
                          <input
                            required
                            value={projectForm.title}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                title: e.target.value,
                              })
                            }
                            placeholder="Project name"
                            className={inp}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Live URL
                          </label>
                          <input
                            value={projectForm.liveUrl}
                            onChange={(e) =>
                              setProjectForm({
                                ...projectForm,
                                liveUrl: e.target.value,
                              })
                            }
                            placeholder="https://..."
                            className={inp}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                          Description
                        </label>
                        <textarea
                          required
                          rows={3}
                          value={projectForm.description}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              description: e.target.value,
                            })
                          }
                          placeholder="What does it do..."
                          className={`${inp} resize-none`}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                          GitHub
                        </label>
                        <input
                          value={projectForm.repoUrl}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              repoUrl: e.target.value,
                            })
                          }
                          placeholder="https://github.com/..."
                          className={inp}
                        />
                      </div>
                      <TagInput
                        tags={projectForm.tags}
                        onChange={(tags) =>
                          setProjectForm({ ...projectForm, tags })
                        }
                      />
                      <div className="flex gap-3 pt-2">
                        <button type="submit" className={btnPrimary}>
                          {editingProject ? "Update" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowProjectForm(false);
                            setEditingProject(null);
                          }}
                          className={btnSecondary}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                <AnimatePresence>
                  {projects.map((p) => (
                    <motion.div
                      key={p._id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group flex items-start gap-4 p-5 rounded-2xl border border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm mb-1">
                          {p.title}
                        </h3>
                        <p className="text-xs text-neutral-500 line-clamp-2 mb-3">
                          {p.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {p.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[11px] px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400 border border-neutral-700"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-neutral-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                        {p.repoUrl && (
                          <a
                            href={p.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-300 hover:bg-neutral-800 transition-all"
                          >
                            <Github size={14} />
                          </a>
                        )}
                        <button
                          onClick={() => editProject(p)}
                          className="p-2 rounded-lg text-neutral-600 hover:text-blue-400 hover:bg-blue-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deleteProject(p._id, p.title)}
                          className="p-2 rounded-lg text-neutral-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {tab === "platforms" && (
            <motion.div
              key="platforms"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">
                  Platforms{" "}
                  <span className="text-neutral-600 font-normal ml-1 text-sm">
                    {platforms.length}
                  </span>
                </h2>
                <button
                  onClick={() => {
                    setShowPlatformForm(!showPlatformForm);
                    setEditingPlatform(null);
                    setPlatformForm({
                      name: "",
                      username: "",
                      profileUrl: "",
                      manualCount: 0,
                    });
                  }}
                  className={btnPrimary}
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>
              <AnimatePresence>
                {showPlatformForm && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={addPlatform}
                    className="overflow-hidden mb-6"
                  >
                    <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                          Platform
                        </label>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {platformOptions.map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setPlatformForm({ ...platformForm, name: opt })
                              }
                              className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${platformForm.name === opt ? "bg-blue-600/20 border-blue-500/40 text-blue-400" : "bg-neutral-800/60 border-neutral-700 text-neutral-400 hover:text-neutral-200 hover:border-neutral-600"}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        <input
                          required
                          value={platformForm.name}
                          onChange={(e) =>
                            setPlatformForm({
                              ...platformForm,
                              name: e.target.value,
                            })
                          }
                          placeholder="Or type a custom name..."
                          className={inp}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Username
                          </label>
                          <input
                            required
                            value={platformForm.username}
                            onChange={(e) =>
                              setPlatformForm({
                                ...platformForm,
                                username: e.target.value,
                              })
                            }
                            placeholder="your_username"
                            className={inp}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Profile URL
                          </label>
                          <input
                            required
                            value={platformForm.profileUrl}
                            onChange={(e) =>
                              setPlatformForm({
                                ...platformForm,
                                profileUrl: e.target.value,
                              })
                            }
                            placeholder="https://..."
                            className={inp}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                          Solved Count{" "}
                          <span className="text-neutral-500 font-normal">
                            (fallback when API unavailable)
                          </span>
                        </label>
                        <input
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={platformForm.manualCount || ""}
                          onChange={(e) =>
                            setPlatformForm({
                              ...platformForm,
                              manualCount:
                                parseInt(e.target.value.replace(/\D/g, "")) ||
                                0,
                            })
                          }
                          placeholder="e.g. 643"
                          className={inp}
                        />
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button type="submit" className={btnPrimary}>
                          {editingPlatform ? "Update" : "Save"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPlatformForm(false);
                            setEditingPlatform(null);
                          }}
                          className={btnSecondary}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
              <div className="space-y-3">
                <AnimatePresence>
                  {platforms.map((p) => (
                    <motion.div
                      key={p._id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group flex items-center gap-4 p-5 rounded-2xl border border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 transition-colors"
                    >
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 shrink-0">
                        <Code2 size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm">{p.name}</h3>
                        <p className="text-xs text-neutral-500">
                          @{p.username}{" "}
                          {p.manualCount > 0 && (
                            <span className="text-neutral-600">
                              · {p.manualCount} problems (manual)
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={p.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-neutral-500 hover:text-blue-400 hover:bg-blue-500/10 transition-all"
                        >
                          <ExternalLink size={14} />
                        </a>
                        <button
                          onClick={() => editPlatform(p)}
                          className="p-2 rounded-lg text-neutral-600 hover:text-blue-400 hover:bg-blue-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deletePlatform(p._id, p.name)}
                          className="p-2 rounded-lg text-neutral-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {tab === "skills" && (
            <motion.div
              key="skills"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">
                  Skills{" "}
                  <span className="text-neutral-600 font-normal ml-1 text-sm">
                    {skills.length}
                  </span>
                </h2>
                <button
                  onClick={() => setShowSkillForm(!showSkillForm)}
                  className={btnPrimary}
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>
              <AnimatePresence>
                {showSkillForm && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={addSkill}
                    className="overflow-hidden mb-6"
                  >
                    <div className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Skill Name
                          </label>
                          <input
                            required
                            value={skillForm.name}
                            onChange={(e) =>
                              setSkillForm({
                                ...skillForm,
                                name: e.target.value,
                              })
                            }
                            placeholder="e.g. React"
                            className={inp}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                            Category
                          </label>
                          <select
                            value={skillForm.category}
                            onChange={(e) =>
                              setSkillForm({
                                ...skillForm,
                                category: e.target.value,
                              })
                            }
                            className={inp}
                          >
                            {categoryOptions.map((c) => (
                              <option
                                key={c}
                                value={c}
                                className="bg-neutral-900"
                              >
                                {c.charAt(0).toUpperCase() + c.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-2">
                        <button type="submit" className={btnPrimary}>
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowSkillForm(false)}
                          className={btnSecondary}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
              <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                  {skills.map((s) => (
                    <motion.div
                      key={s._id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 transition-colors"
                    >
                      <span className="text-sm">{s.name}</span>
                      <span className="text-[10px] text-neutral-600 capitalize">
                        {s.category}
                      </span>
                      <button
                        onClick={() => deleteSkill(s._id, s.name)}
                        className="text-neutral-600 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {tab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <h2 className="text-lg font-semibold mb-6">Profile</h2>
              <form
                onSubmit={saveProfile}
                className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Name
                    </label>
                    <input
                      value={personal.name}
                      onChange={(e) =>
                        setPersonal({ ...personal, name: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Headline
                    </label>
                    <input
                      value={personal.headline}
                      onChange={(e) =>
                        setPersonal({ ...personal, headline: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    About Me
                  </label>
                  <textarea
                    rows={5}
                    value={personal.about}
                    onChange={(e) =>
                      setPersonal({ ...personal, about: e.target.value })
                    }
                    className={`${inp} resize-none`}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Email
                    </label>
                    <input
                      value={personal.email}
                      onChange={(e) =>
                        setPersonal({ ...personal, email: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      Phone
                    </label>
                    <input
                      value={personal.phone}
                      onChange={(e) =>
                        setPersonal({ ...personal, phone: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      LinkedIn
                    </label>
                    <input
                      value={personal.linkedin}
                      onChange={(e) =>
                        setPersonal({ ...personal, linkedin: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                      GitHub
                    </label>
                    <input
                      value={personal.github}
                      onChange={(e) =>
                        setPersonal({ ...personal, github: e.target.value })
                      }
                      className={inp}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Resume Link
                  </label>
                  <input
                    value={personal.resume}
                    onChange={(e) =>
                      setPersonal({ ...personal, resume: e.target.value })
                    }
                    className={inp}
                  />
                </div>
                <div className="pt-2">
                  <button type="submit" className={btnPrimary}>
                    Save Profile
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {tab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              <h2 className="text-lg font-semibold mb-6">Change Password</h2>
              <form
                onSubmit={changePassword}
                className="p-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 space-y-4 max-w-md"
              >
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.current}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, current: e.target.value })
                    }
                    className={inp}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.next}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, next: e.target.value })
                    }
                    className={inp}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={pwForm.confirm}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, confirm: e.target.value })
                    }
                    className={inp}
                  />
                </div>
                <div className="pt-2">
                  <button type="submit" className={btnPrimary}>
                    <Lock size={14} />
                    Update Password
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#09090b]">
          <div className="text-neutral-400 text-sm">Loading...</div>
        </div>
      }
    >
      <AdminPageContent />
    </Suspense>
  );
}
