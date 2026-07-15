import { Lock, FileText, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

import { useNavigate } from "@tanstack/react-router";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function LockedFeatureDialog({
  open,
  onClose,
}: Props) {

  const navigate = useNavigate();

  return (
    <Dialog open={open} onOpenChange={onClose}>

      <DialogContent className="sm:max-w-lg">

        <DialogHeader>

          <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">

            <Lock className="h-8 w-8 text-primary" />

          </div>

          <DialogTitle className="text-center text-2xl mt-4">
            Feature Locked
          </DialogTitle>

          <DialogDescription className="text-center mt-3">

            Upload your resume or complete your career profile
            to unlock all AI-powered features.

          </DialogDescription>

        </DialogHeader>

        <div className="space-y-4 mt-6">

          <Button
            className="w-full"
            onClick={() => {
              navigate({ to: "/resume" });
            }}
          >
            <FileText className="mr-2 h-4 w-4" />

            Upload Resume
          </Button>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              navigate({ to: "/dashboard" });
            }}
          >
            <Sparkles className="mr-2 h-4 w-4" />

            Complete Career Profile
          </Button>

        </div>

      </DialogContent>

    </Dialog>
  );
}