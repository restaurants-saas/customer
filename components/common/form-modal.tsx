"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  /** Prevent closing while a submit is in flight. */
  busy?: boolean;
  className?: string;
}

/**
 * Modal shell for create/edit forms. The form itself (react-hook-form) is
 * passed as children, including its own footer/submit buttons.
 */
export function FormModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  busy = false,
  className,
}: FormModalProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className={className} showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
