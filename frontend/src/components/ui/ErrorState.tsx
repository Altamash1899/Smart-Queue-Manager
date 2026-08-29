import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <Card>
      <CardContent className="p-10 text-center">
        <p className="text-charcoal dark:text-[#e8e4de] text-lg mb-1">Something went wrong.</p>
        <p className="text-sm text-charcoal-light dark:text-[#b0a99f] mb-6">
          {message || "We couldn't load this right now. Please try again."}
        </p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
