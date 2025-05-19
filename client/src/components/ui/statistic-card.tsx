import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";

interface StatisticCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  iconBgColor?: string;
  percentage?: number;
  trend?: "up" | "down" | "neutral";
  trendText?: string;
}

export function StatisticCard({
  title,
  value,
  icon,
  iconBgColor = "bg-primary/10",
  percentage,
  trend,
  trendText,
  className,
  ...props
}: StatisticCardProps) {
  return (
    <Card className={cn("shadow-sm border border-gray-100", className)} {...props}>
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <h2 className="text-2xl font-bold text-gray-800">
              {value}
            </h2>
          </div>
          {icon && (
            <div className={cn("p-2 rounded-lg", iconBgColor)}>
              {icon}
            </div>
          )}
        </div>
        {(percentage !== undefined || trendText) && (
          <div className="mt-2 flex items-center text-xs">
            {trend && percentage !== undefined && (
              <span 
                className={cn(
                  trend === "up" && "text-emerald-500", 
                  trend === "down" && "text-red-500",
                  trend === "neutral" && "text-gray-500"
                )}
              >
                {trend === "up" && <ArrowUpIcon className="inline h-3 w-3 mr-1" />}
                {trend === "down" && <ArrowDownIcon className="inline h-3 w-3 mr-1" />}
                {percentage > 0 && "+"}
                {percentage}%
              </span>
            )}
            {trendText && (
              <span className="text-gray-500 ml-1">{trendText}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
