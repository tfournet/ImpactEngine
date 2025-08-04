import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Info, History, Star } from "lucide-react";
import { APP_VERSION, VERSION_HISTORY } from "@shared/version";

export default function VersionInfo() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="text-xs text-muted-foreground/60 font-mono hover:text-muted-foreground transition-colors">
          v{APP_VERSION}
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <History size={16} />
            Version History
          </DialogTitle>
          <DialogDescription>
            IMPACT Business Case Builder releases and updates
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {VERSION_HISTORY.map((release, index) => (
            <div key={release.version} className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge variant={index === 0 ? "default" : "outline"} className="gap-1">
                  {index === 0 && <Star size={12} />}
                  v{release.version}
                </Badge>
                <span className="text-sm text-muted-foreground">{release.date}</span>
              </div>
              
              <div className="space-y-1 pl-4 border-l-2 border-border">
                {(release.features || release.changes || []).map((feature: string, featureIndex: number) => (
                  <div key={featureIndex} className="text-sm text-muted-foreground">
                    • {feature}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Info size={14} />
            <span>Version automatically updates with each release</span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}