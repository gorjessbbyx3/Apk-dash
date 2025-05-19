import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";

interface MobileCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  footer?: React.ReactNode;
  variant?: "default" | "primary" | "secondary" | "accent" | "warning" | "destructive";
  isAction?: boolean;
  onClick?: () => void;
}

export function MobileCard({
  title,
  description,
  icon,
  footer,
  variant = "default",
  isAction = false,
  onClick,
  className,
  children,
  ...props
}: MobileCardProps) {
  const getBgColor = () => {
    switch (variant) {
      case "primary":
        return "bg-primary text-primary-foreground";
      case "secondary":
        return "bg-secondary text-secondary-foreground";
      case "accent":
        return "bg-accent text-accent-foreground";
      case "warning":
        return "bg-amber-500 text-white";
      case "destructive":
        return "bg-destructive text-destructive-foreground";
      default:
        return "bg-white";
    }
  };
  
  return (
    <Card
      className={cn(
        "rounded-xl shadow-sm mb-4",
        isAction && "cursor-pointer",
        variant !== "default" && getBgColor(),
        className
      )}
      onClick={onClick}
      {...props}
    >
      {(title || description) && (
        <CardHeader className={cn("pb-2", !icon && !description && "pb-0")}>
          {icon && title && (
            <div className="flex items-center justify-between mb-0">
              <CardTitle className={variant === "default" ? "text-gray-800" : ""}>{title}</CardTitle>
              {icon}
            </div>
          )}
          {icon && !title && icon}
          {!icon && title && (
            <CardTitle className={variant === "default" ? "text-gray-800" : ""}>{title}</CardTitle>
          )}
          {description && (
            <CardDescription className={variant === "default" ? "text-gray-600" : "text-white/80"}>
              {description}
            </CardDescription>
          )}
        </CardHeader>
      )}
      {children && (
        <CardContent className={title || description ? undefined : "pt-4"}>
          {children}
        </CardContent>
      )}
      {(footer || isAction) && (
        <CardFooter className="pt-0 justify-between">
          {footer}
          {isAction && (
            <ArrowRight className={variant === "default" ? "text-primary" : "text-white"} size={20} />
          )}
        </CardFooter>
      )}
    </Card>
  );
}
