import { ErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";

function ErrorFallback() {
  return (
    <div style={{ padding: 24 }}>
      <h2>Something went wrong</h2>
      <button onClick={() => window.location.reload()}>Reload page</button>
    </div>
  );
}

export const AppErrorBoundary: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <ErrorBoundary
    FallbackComponent={ErrorFallback}
    onError={(error, info) => {
      console.error("unhandled react error", error, info);
      toast.error("Unexpected error - we logged it, please try again.");
    }}
  >
    {children}
  </ErrorBoundary>
);
