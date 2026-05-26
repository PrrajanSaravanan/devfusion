import { useState } from "react";
import { Check, Send } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSubmitProposal } from "@/hooks/useApi";

interface Props {
  projectId: string;
  projectTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ApplyModal({ projectId, projectTitle, isOpen, onClose }: Props) {
  const [bid, setBid] = useState("");
  const [timeline, setTimeline] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [deliverables, setDeliverables] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submitProposal = useSubmitProposal();

  const reset = () => {
    setBid("");
    setTimeline("");
    setCoverLetter("");
    setDeliverables("");
    setSubmitted(false);
  };

  const handleClose = () => {
    onClose();
    setTimeout(reset, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bid || !timeline || !coverLetter) return;

    const deliverablesList = deliverables
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);

    submitProposal.mutate(
      {
        projectId,
        bid: `$${bid}`,
        timeline,
        coverLetter,
        deliverables: deliverablesList,
      },
      {
        onSuccess: () => {
          setSubmitted(true);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-lg bg-card border border-border">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Send className="h-4 w-4 text-primary" />
            Apply to: {projectTitle}
          </DialogTitle>
        </DialogHeader>

        {submitted ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neon-green/10 border border-neon-green/30">
              <Check className="h-7 w-7 text-neon-green" />
            </div>
            <div>
              <div className="text-base font-semibold">Proposal submitted!</div>
              <div className="text-sm text-muted-foreground mt-1">
                The client will review your proposal and get back to you.
              </div>
            </div>
            <button
              onClick={handleClose}
              className="rounded-xl bg-gradient-primary px-6 py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bid */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
                Your Bid ($)
              </label>
              <input
                type="number"
                min={1}
                value={bid}
                onChange={(e) => setBid(e.target.value)}
                placeholder="e.g. 2500"
                required
                className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground"
              />
            </div>

            {/* Timeline */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
                Timeline (e.g. 4 weeks)
              </label>
              <input
                type="text"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                placeholder="e.g. 4 weeks"
                required
                className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground"
              />
            </div>

            {/* Cover Letter */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
                Cover Letter
              </label>
              <textarea
                rows={4}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Describe your approach and why you're the best fit…"
                required
                className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground resize-none"
              />
            </div>

            {/* Deliverables */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-muted-foreground">
                Deliverables (comma-separated)
              </label>
              <input
                type="text"
                value={deliverables}
                onChange={(e) => setDeliverables(e.target.value)}
                placeholder="e.g. Design mockups, Frontend code, API integration"
                className="w-full rounded-xl border border-border bg-gray-50 px-3 py-2 text-sm outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground"
              />
            </div>

            {submitProposal.isError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                Failed to submit proposal. Please try again.
              </div>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-xl border border-border bg-gray-50 py-2.5 text-sm font-medium text-foreground hover:bg-purple-50 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitProposal.isPending}
                className="flex-1 rounded-xl bg-gradient-primary py-2.5 text-sm font-semibold text-white shadow-glow hover:opacity-90 transition disabled:opacity-60"
              >
                {submitProposal.isPending ? "Submitting…" : "Submit Proposal"}
              </button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
