"use client";

import { useState, useTransition } from "react";
import { Loader2, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

import { ServiceIcon } from "@/components/service-icon";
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
import { NativeSelect } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteService,
  saveService,
  toggleServicePublished,
  type ServiceInput,
} from "@/lib/actions/admin";
import type { Service } from "@/lib/db/schema";
import { SERVICE_ICONS, type ServiceIcon as IconName } from "@/lib/site-settings";
import { ConfirmDelete } from "./confirm-delete";

const EMPTY = { title: "", description: "", icon: "code" as IconName, sortOrder: 0, published: true };

export function ServicesManager({ services }: { services: Service[] }) {
  const [editing, setEditing] = useState<Service | null>(null);
  const [open, setOpen] = useState(false);

  const openNew = () => {
    setEditing(null);
    setOpen(true);
  };

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={openNew}>
          <Plus /> Add service
        </Button>
      </div>

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No services yet. Add your first one.
        </div>
      ) : (
        <ul className="grid gap-3">
          {services.map((s) => (
            <ServiceRow
              key={s.id}
              service={s}
              onEdit={() => {
                setEditing(s);
                setOpen(true);
              }}
            />
          ))}
        </ul>
      )}

      <ServiceDialog
        key={editing?.id ?? "new"}
        open={open}
        onOpenChange={setOpen}
        service={editing}
        nextOrder={services.length}
      />
    </>
  );
}

function ServiceRow({ service: s, onEdit }: { service: Service; onEdit: () => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <li className="flex items-center gap-4 rounded-xl border bg-card p-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
        <ServiceIcon name={s.icon} className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{s.title}</p>
        <p className="truncate text-sm text-muted-foreground">{s.description}</p>
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor={`pub-s-${s.id}`} className="hidden text-sm text-muted-foreground sm:flex">
          {s.published ? "Visible" : "Hidden"}
        </Label>
        {pending ? (
          <Loader2 className="size-4 animate-spin" aria-label="Saving" />
        ) : (
          <Switch
            id={`pub-s-${s.id}`}
            aria-label={`Show ${s.title} on the website`}
            checked={s.published}
            onCheckedChange={(v) => startTransition(async () => void (await toggleServicePublished(s.id, v)))}
          />
        )}
      </div>
      <Button variant="ghost" size="icon" aria-label={`Edit ${s.title}`} onClick={onEdit}>
        <Pencil />
      </Button>
      <ConfirmDelete
        name={s.title}
        onConfirm={async () => {
          const res = await deleteService(s.id);
          if (res.ok) toast.success(res.message ?? "Deleted");
        }}
      />
    </li>
  );
}

function ServiceDialog({
  open,
  onOpenChange,
  service,
  nextOrder,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  service: Service | null;
  nextOrder: number;
}) {
  const [values, setValues] = useState<ServiceInput>(
    service
      ? {
          title: service.title,
          description: service.description,
          icon: service.icon as IconName,
          sortOrder: service.sortOrder,
          published: service.published,
        }
      : { ...EMPTY, sortOrder: nextOrder },
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveService(service?.id ?? null, values);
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
      <DialogContent>
        <form onSubmit={submit} className="grid gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{service ? "Edit service" : "Add service"}</DialogTitle>
            <DialogDescription>Shown as a card in the Services section.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="svc-title">Title</Label>
            <Input id="svc-title" value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} aria-invalid={!!errors.title || undefined} />
            {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="svc-desc">Description</Label>
            <Textarea id="svc-desc" rows={3} value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} aria-invalid={!!errors.description || undefined} />
            {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="svc-icon">Icon</Label>
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                  <ServiceIcon name={values.icon} className="size-5" />
                </div>
                <div className="flex-1">
                  <NativeSelect id="svc-icon" value={values.icon} onChange={(e) => setValues({ ...values, icon: e.target.value as IconName })}>
                    {SERVICE_ICONS.map((i) => (
                      <option key={i} value={i}>
                        {i.replace("-", " ")}
                      </option>
                    ))}
                  </NativeSelect>
                </div>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="svc-order">Order</Label>
              <Input id="svc-order" type="number" min={0} value={String(values.sortOrder)} onChange={(e) => setValues({ ...values, sortOrder: Number(e.target.value) })} />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Switch id="svc-pub" checked={values.published} onCheckedChange={(v) => setValues({ ...values, published: v })} />
            <Label htmlFor="svc-pub">Show on website</Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              {service ? "Save" : "Add service"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
