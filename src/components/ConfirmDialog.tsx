import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  /** ยืนยันแล้วเสียของ จึงเน้นปุ่มยกเลิกแทน */
  risky?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  cancelLabel,
  confirmLabel,
  risky = false,
  onCancel,
  onConfirm
}) => (
  <AlertDialog open={open}>
    <AlertDialogContent onEscapeKeyDown={onCancel}>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter className="gap-3">
        <AlertDialogCancel
          className={risky ? `${buttonVariants()} bg-primary text-primary-foreground` : undefined}
          onClick={onCancel}
        >
          {cancelLabel}
        </AlertDialogCancel>
        <AlertDialogAction
          className={risky ? `${buttonVariants({ variant: "outline" })} bg-game-violet text-white` : undefined}
          onClick={onConfirm}
        >
          {confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export default ConfirmDialog;
