"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus, Star } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteProject,
  saveProject,
  toggleProjectPublished,
  type ProjectInput,
} from "@/lib/actions/admin";
import type { Project } from "@/lib/db/schema";
import { ConfirmDelete } from "./confirm-delete";

export function ProjectsManager({ projects }: { projects: Project[] }) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus /> Add project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No projects yet. The Work section stays hidden until you add one.
        </div>
      ) : (
        <ul className="grid gap-3">
          {projects.map((p) => (
            <ProjectRow
              key={p.id}
              project={p}
              onEdit={() => {
                setEditing(p);
                setOpen(true);
              }}
            />
          ))}
        </ul>
      )}

      <ProjectDialog
        key={editing?.id ?? "new"}
        open={open}
        onOpenChange={setOpen}
        project={editing}
        nextOrder={projects.length}
      />
    </>
  );
}

function ProjectRow({ project: p, onEdit }: { project: Project; onEdit: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4">
      <div className="min-w-0 flex-1 basis-60">
        <p className="flex items-center gap-2 font-medium">
          {p.title}
          {p.featured && (
            <Badge variant="secondary">
              <Star /> Featured
            </Badge>
          )}
        </p>
        <p className="truncate text-sm text-muted-foreground">{p.description}</p>
        {p.tags.length > 0 && (
          <p className="mt-1 text-xs text-muted-foreground">{p.tags.join(" · ")}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-label="Saving" />
        ) : (
          <Switch
            aria-label={`Show ${p.title} on the website`}
            checked={p.published}
            onCheckedChange={(v) => startTransition(async () => void (await toggleProjectPublished(p.id, v)))}
          />
        )}
        <span className="hidden w-14 text-sm text-muted-foreground sm:inline">
          {p.published ? "Visible" : "Hidden"}
        </span>
        <Button variant="ghost" size="icon" aria-label={`Edit ${p.title}`} onClick={onEdit}>
          <Pencil />
        </Button>
        <ConfirmDelete
          name={p.title}
          onConfirm={async () => {
            const res = await deleteProject(p.id);
            if (res.ok) toast.success(res.message ?? "Deleted");
          }}
        />
      </div>
    </li>
  );
}

function ProjectDialog({
  open,
  onOpenChange,
  project,
  nextOrder,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  project: Project | null;
  nextOrder: number;
}) {
  const [values, setValues] = useState<ProjectInput>(
    project
      ? {
          title: project.title,
          description: project.description,
          tags: project.tags.join(", "),
          url: project.url ?? "",
          repoUrl: project.repoUrl ?? "",
          featured: project.featured,
          sortOrder: project.sortOrder,
          published: project.published,
        }
      : {
          title: "",
          description: "",
          tags: "",
          url: "",
          repoUrl: "",
          featured: false,
          sortOrder: nextOrder,
          published: true,
        },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const text = (key: "title" | "tags" | "url" | "repoUrl", label: string, opts: { placeholder?: string; hint?: string; type?: string } = {}) => (
    <div className="grid gap-2">
      <Label htmlFor={`prj-${key}`}>{label}</Label>
      <Input
        id={`prj-${key}`}
        type={opts.type ?? "text"}
        placeholder={opts.placeholder}
        value={String(values[key] ?? "")}
        onChange={(e) => setValues({ ...values, [key]: e.target.value })}
        aria-invalid={!!errors[key] || undefined}
      />
      {errors[key] ? (
        <p className="text-sm text-destructive">{errors[key]}</p>
      ) : (
        opts.hint && <p className="text-sm text-muted-foreground">{opts.hint}</p>
      )}
    </div>
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveProject(project?.id ?? null, values);
      if (res.ok) {
        toast.success(res.message ?? "Saved");
        onOpenChange(false);
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(res.error);
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <form onSubmit={submit} className="grid gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{project ? "Edit project" : "Add project"}</DialogTitle>
            <DialogDescription>Shown as a card in the Work section.</DialogDescription>
          </DialogHeader>
          {text("title", "Title")}
          <div className="grid gap-2">
            <Label htmlFor="prj-desc">Description</Label>
            <Textarea id="prj-desc" rows={3} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} aria-invalid={!!errors.description || undefined} />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>
          {text("tags", "Tags", { placeholder: "Next.js, TypeScript, Neon", hint: "Separate with commas (up to 8)." })}
          <div className="grid gap-4 sm:grid-cols-2">
            {text("url", "Live site link", { type: "url", placeholder: "https://…" })}
            {text("repoUrl", "Source code link", { type: "url", placeholder: "https://github.com/…" })}
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-3">
              <Switch id="prj-pub" checked={values.published} onCheckedChange={(v) => setValues({ ...values, published: v })} />
              <Label htmlFor="prj-pub">Show on website</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="prj-feat" checked={values.featured} onCheckedChange={(v) => setValues({ ...values, featured: v })} />
              <Label htmlFor="prj-feat">Featured</Label>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="prj-order">Order</Label>
              <Input id="prj-order" type="number" min={0} className="w-20" value={String(values.sortOrder)} onChange={(e) => setValues({ ...values, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {project ? "Save" : "Add project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
