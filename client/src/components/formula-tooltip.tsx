import { useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Calculator, Info } from "lucide-react";

interface FormulaTooltipProps {
  calculation: string;
  result: number;
  formula: string;
  description?: string;
}

export default function FormulaTooltip({ calculation, result, formula, description }: FormulaTooltipProps) {
  const formatCurrency = (value: number) => {
    return `$${value.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const displayValue = calculation.includes('percent') || calculation.includes('roi') 
    ? formatPercent(result)
    : formatCurrency(result);

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge 
            variant="secondary" 
            className="cursor-help bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 gap-1"
          >
            <Calculator size={12} />
            {displayValue}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <div className="space-y-2">
            <div className="font-medium text-foreground">
              {calculation.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </div>
            <div className="text-sm text-muted-foreground font-mono bg-muted p-2 rounded">
              {formula}
            </div>
            {description && (
              <div className="text-xs text-muted-foreground">
                {description}
              </div>
            )}
            <div className="text-sm font-medium text-primary">
              = {displayValue}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}