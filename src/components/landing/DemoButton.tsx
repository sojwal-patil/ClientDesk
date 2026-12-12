"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authService } from "@/lib/services/authService";
import { getErrorMessage } from "@/lib/services/errors";

interface DemoButtonProps {
  className?: string;
  label?: string;
}

export function DemoButton({
  className = "",
  label = "Try live demo",
}: DemoButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleDemo = async () => {
    setLoading(true);
    setError(null);
    try {
      await authService.startDemoSession();
      router.push("/overview");
      router.refresh();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to start demo workspace."));
      setLoading(false);
    }
  };

  return (
    <div className="w-full sm:w-auto">
      <button
        type="button"
        onClick={handleDemo}
        disabled={loading}
        className={
          className ||
          "inline-flex h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-[8px] border border-[#E5E7EB] bg-white px-6 text-[15px] font-medium text-[#101828] hover:bg-[#F8F9FC] transition-colors duration-150 disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
        }
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {loading ? "Preparing demo..." : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
