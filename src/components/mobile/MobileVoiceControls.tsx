
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";

interface MobileVoiceControlsProps {
  isListening: boolean;
  isPlaying: boolean;
  onToggleListening: () => void;
  onTogglePlayback: () => void;
}

const MobileVoiceControls = ({ 
  isListening, 
  isPlaying, 
  onToggleListening, 
  onTogglePlayback 
}: MobileVoiceControlsProps) => {
  return (
    <div className="mx-4 mb-3">
      <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border rounded-lg p-3 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-foreground">
              Contrôles Vocaux
            </h4>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              onClick={onToggleListening}
              variant={isListening ? "destructive" : "default"}
              size="sm"
              className="h-8 w-8 p-0"
            >
              {isListening ? (
                <MicOff className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
            
            <Button
              onClick={onTogglePlayback}
              variant={isPlaying ? "destructive" : "outline"}
              size="sm"
              className="h-8 w-8 p-0"
            >
              {isPlaying ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>
        
        {(isListening || isPlaying) && (
          <div className="mt-2 text-center">
            {isListening && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-destructive/10 text-destructive rounded-md text-xs">
                <div className="w-1.5 h-1.5 bg-destructive rounded-full animate-pulse" />
                En écoute
              </div>
            )}
            {isPlaying && (
              <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-xs ml-2">
                <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                Lecture
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileVoiceControls;
