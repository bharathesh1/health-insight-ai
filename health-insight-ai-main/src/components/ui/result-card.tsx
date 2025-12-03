import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";

interface ResultCardProps {
  title: string;
  status?: string;
  statusVariant?: "default" | "success" | "warning" | "destructive";
  children: React.ReactNode;
  className?: string;
}

const statusVariants = {
  default: "bg-muted text-muted-foreground",
  success: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20",
  destructive: "bg-destructive/10 text-destructive border-destructive/20",
};

export function ResultCard({
  title,
  status,
  statusVariant = "default",
  children,
  className,
}: ResultCardProps) {
  return (
    <Card className={cn("shadow-md", className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          {status && (
            <Badge
              variant="outline"
              className={cn("font-medium", statusVariants[statusVariant])}
            >
              {status}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
