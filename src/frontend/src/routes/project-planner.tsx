import { Button } from "@/components/ui/button";
import { useProjectStore } from "@/store/projectStore";
import { useUserStore } from "@/store/userStore";
import type { Project } from "@/types";
import {
  ArrowLeft,
  FolderOpen,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

// ─── Rich Text Editor ──────────────────────────────────────────────────────────
type FormatCommand =
  | "bold"
  | "italic"
  | "underline"
  | "strikeThrough"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "formatBlock";

interface EditorProps {
  value: string;
  onChange: (html: string) => void;
}

function RichEditor({ value, onChange }: EditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  const exec = useCallback(
    (cmd: FormatCommand, val?: string) => {
      document.execCommand(cmd, false, val);
      if (editorRef.current) onChange(editorRef.current.innerHTML);
      editorRef.current?.focus();
    },
    [onChange],
  );

  const toolbarButtons = [
    { label: "H1", title: "Heading", action: () => exec("formatBlock", "h1") },
    {
      label: "H2",
      title: "Subheading",
      action: () => exec("formatBlock", "h2"),
    },
    { label: "B", title: "Bold", action: () => exec("bold"), bold: true },
    { label: "I", title: "Italic", action: () => exec("italic"), italic: true },
    {
      label: "U",
      title: "Underline",
      action: () => exec("underline"),
      underline: true,
    },
    {
      label: "S",
      title: "Strikethrough",
      action: () => exec("strikeThrough"),
      line: true,
    },
    {
      label: "\u2022",
      title: "Bullet List",
      action: () => exec("insertUnorderedList"),
    },
    {
      label: "1.",
      title: "Numbered List",
      action: () => exec("insertOrderedList"),
    },
  ];

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 border-b border-border bg-muted/30">
        {toolbarButtons.map((btn) => (
          <button
            key={btn.title}
            type="button"
            title={btn.title}
            onMouseDown={(e) => {
              e.preventDefault();
              btn.action();
            }}
            className={[
              "px-2 py-1 rounded-lg text-xs font-medium transition-colors duration-150",
              "hover:bg-primary/15 hover:text-primary text-foreground/70",
              btn.bold ? "font-bold" : "",
              btn.italic ? "italic" : "",
              btn.underline ? "underline" : "",
              btn.line ? "line-through" : "",
            ].join(" ")}
          >
            {btn.label}
          </button>
        ))}
      </div>
      {/* Content area */}
      <div
        ref={(el) => {
          (editorRef as React.MutableRefObject<HTMLDivElement | null>).current =
            el;
          if (el && !initializedRef.current) {
            el.innerHTML = value;
            initializedRef.current = true;
          }
        }}
        contentEditable
        suppressContentEditableWarning
        id="project-body-editor"
        data-ocid="project.editor"
        className={[
          "min-h-[200px] p-3 text-sm text-foreground outline-none",
          "[&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-2 [&_h1]:text-foreground",
          "[&_h2]:text-base [&_h2]:font-semibold [&_h2]:mb-1 [&_h2]:text-foreground",
          "[&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4",
          "[&_strong]:font-bold [&_em]:italic [&_u]:underline [&_s]:line-through",
        ].join(" ")}
        onInput={() => {
          if (editorRef.current) onChange(editorRef.current.innerHTML);
        }}
      />
    </div>
  );
}

// ─── Add/Edit Modal ─────────────────────────────────────────────────────────
interface ProjectModalProps {
  initial?: Project;
  onSave: (name: string, description: string, body: string) => void;
  onClose: () => void;
}

function ProjectModal({ initial, onSave, onClose }: ProjectModalProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [body, setBody] = useState(initial?.body ?? "");

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), description.trim(), body);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{
        backdropFilter: "blur(6px)",
        background: "oklch(0.15 0.04 220 / 0.45)",
      }}
    >
      <div
        data-ocid="project.dialog"
        className="w-full max-w-2xl bg-card rounded-t-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300"
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">
            {initial ? "Edit Project" : "New Project"}
          </h2>
          <button
            type="button"
            data-ocid="project.close_button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Form */}
        <div className="px-5 py-4 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Name */}
          <div className="space-y-1">
            <label
              htmlFor="project-name-input"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Project Name *
            </label>
            <input
              id="project-name-input"
              data-ocid="project.name_input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My awesome project..."
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label
              htmlFor="project-description-input"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Description
            </label>
            <textarea
              id="project-description-input"
              data-ocid="project.description_input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this project..."
              rows={2}
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition resize-none"
            />
          </div>

          {/* Rich Body */}
          <div className="space-y-1">
            <label
              htmlFor="project-body-editor"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
            >
              Full Project Details
            </label>
            <RichEditor value={body} onChange={setBody} />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1 pb-2">
            <Button
              type="button"
              data-ocid="project.cancel_button"
              variant="outline"
              className="flex-1"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              data-ocid="project.submit_button"
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handleSave}
              disabled={!name.trim()}
            >
              Save Project
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Project Card ─────────────────────────────────────────────────────────────
interface ProjectCardProps {
  project: Project;
  index: number;
  onOpen: () => void;
}

function ProjectCard({ project, index, onOpen }: ProjectCardProps) {
  const preview = project.description
    ? project.description.slice(0, 90) +
      (project.description.length > 90 ? "..." : "")
    : "No description";

  return (
    <div
      data-ocid={`project.item.${index}`}
      className="bg-card rounded-2xl border border-border shadow-sm p-4 flex flex-col gap-3 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display font-semibold text-base text-foreground truncate">
            {project.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
            {preview}
          </p>
        </div>
        <FolderOpen className="w-5 h-5 text-primary/60 flex-shrink-0 mt-0.5" />
      </div>
      <Button
        type="button"
        data-ocid={`project.open_button.${index}`}
        size="sm"
        className="self-end bg-primary/10 text-primary hover:bg-primary/20 border-0"
        onClick={onOpen}
      >
        Open
      </Button>
    </div>
  );
}

// ─── Detail View ──────────────────────────────────────────────────────────────
interface DetailViewProps {
  project: Project;
  userId: string;
  onBack: () => void;
  onEdit: () => void;
  updateProject: (
    userId: string,
    projectId: string,
    updates: Partial<Project>,
  ) => void;
  deleteProject: (userId: string, projectId: string) => void;
}

function DetailView({
  project,
  userId,
  onBack,
  onEdit,
  updateProject,
  deleteProject,
}: DetailViewProps) {
  const [progressDraft, setProgressDraft] = useState(project.progressReport);
  const [saved, setSaved] = useState(false);

  const handleSaveProgress = () => {
    updateProject(userId, project.id, { progressReport: progressDraft });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    if (confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      deleteProject(userId, project.id);
      onBack();
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card sticky top-0 z-10">
        <button
          type="button"
          data-ocid="project.back_button"
          onClick={onBack}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="font-display font-bold text-lg text-foreground truncate flex-1">
          {project.name}
        </h1>
        <button
          type="button"
          data-ocid="project.edit_button"
          onClick={onEdit}
          className="p-2 rounded-xl hover:bg-primary/10 text-primary transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          data-ocid="project.delete_button"
          onClick={handleDelete}
          className="p-2 rounded-xl hover:bg-destructive/10 text-destructive transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
        {/* Description */}
        {project.description && (
          <p className="text-muted-foreground text-sm leading-relaxed">
            {project.description}
          </p>
        )}

        {/* Body HTML */}
        {project.body && (
          <div
            data-ocid="project.body_section"
            className={[
              "bg-card rounded-2xl border border-border p-4 text-sm text-foreground leading-relaxed",
              "[&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-2 [&_h1]:text-foreground",
              "[&_h2]:text-base [&_h2]:font-semibold [&_h2]:mb-1 [&_h2]:mt-3 [&_h2]:text-foreground",
              "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2",
              "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2",
              "[&_strong]:font-bold [&_em]:italic [&_u]:underline [&_s]:line-through",
              "[&_li]:mb-0.5",
            ].join(" ")}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: user-authored project body
            dangerouslySetInnerHTML={{ __html: project.body }}
          />
        )}

        {/* Progress Report */}
        <div className="space-y-2">
          <label
            htmlFor="project-progress-input"
            className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
          >
            Progress Report
          </label>
          <textarea
            id="project-progress-input"
            data-ocid="project.progress_input"
            value={progressDraft}
            onChange={(e) => {
              setProgressDraft(e.target.value);
              setSaved(false);
            }}
            placeholder="Track your progress here — update anytime..."
            rows={4}
            className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition resize-none"
          />
          <Button
            type="button"
            data-ocid="project.save_progress_button"
            size="sm"
            className={
              saved
                ? "bg-chart-1/20 text-chart-1 border-chart-1/40"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }
            onClick={handleSaveProgress}
          >
            <Save className="w-4 h-4 mr-1.5" />
            {saved ? "Saved!" : "Save Progress"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function ProjectPlannerPage() {
  const activeUserId = useUserStore((s) => s.activeUserId);
  const { addProject, updateProject, deleteProject, getProjects } =
    useProjectStore();

  const userId = activeUserId ?? "";
  const projects = getProjects(userId);

  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleSave = (name: string, description: string, body: string) => {
    if (editingProject) {
      updateProject(userId, editingProject.id, { name, description, body });
      // Refresh selected project in detail view
      setSelectedProject((prev) =>
        prev?.id === editingProject.id
          ? { ...prev, name, description, body }
          : prev,
      );
    } else {
      addProject(userId, name, description, body);
    }
    setShowModal(false);
    setEditingProject(null);
  };

  const openEdit = () => {
    if (selectedProject) {
      setEditingProject(selectedProject);
      setShowModal(true);
    }
  };

  if (selectedProject) {
    // Sync from store in case of updates
    const freshProject =
      projects.find((p) => p.id === selectedProject.id) ?? selectedProject;
    return (
      <div className="flex flex-col h-full">
        <DetailView
          project={freshProject}
          userId={userId}
          onBack={() => setSelectedProject(null)}
          onEdit={openEdit}
          updateProject={updateProject}
          deleteProject={deleteProject}
        />
        {showModal && (
          <ProjectModal
            initial={editingProject ?? undefined}
            onSave={handleSave}
            onClose={() => {
              setShowModal(false);
              setEditingProject(null);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h1 className="font-display font-bold text-2xl text-foreground">
          Project Planner
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Organise and track your projects
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        {projects.length === 0 ? (
          /* Empty state */
          <div
            data-ocid="project.empty_state"
            className="flex flex-col items-center justify-center h-full min-h-[60vh] gap-4 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center">
              <FolderOpen className="w-10 h-10 text-primary/60" />
            </div>
            <div>
              <p className="font-display font-bold text-xl text-foreground">
                Create Your First Project
              </p>
              <p className="text-muted-foreground text-sm mt-1">
                Plan, document and track your ideas
              </p>
            </div>
            <Button
              type="button"
              data-ocid="project.create_first_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-6"
              onClick={() => {
                setEditingProject(null);
                setShowModal(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Project
            </Button>
          </div>
        ) : (
          /* Project list */
          <div data-ocid="project.list" className="grid gap-3 pt-2">
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={i + 1}
                onOpen={() => setSelectedProject(project)}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      {projects.length > 0 && (
        <button
          type="button"
          data-ocid="project.open_modal_button"
          onClick={() => {
            setEditingProject(null);
            setShowModal(true);
          }}
          className="fixed bottom-24 right-5 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all duration-200 hover:scale-105 active:scale-95 z-40"
          aria-label="Add project"
        >
          <Plus className="w-7 h-7" />
        </button>
      )}

      {/* Modal */}
      {showModal && (
        <ProjectModal
          initial={editingProject ?? undefined}
          onSave={handleSave}
          onClose={() => {
            setShowModal(false);
            setEditingProject(null);
          }}
        />
      )}
    </div>
  );
}
