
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
    <Card className="mx-4 mb-4">
      <CardContent className="p-4">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Contrôles Vocaux
          </h3>
          <p className="text-sm text-gray-600">
            Utilisez votre voix pour interagir avec le conseiller IA
          </p>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={onToggleListening}
            variant={isListening ? "destructive" : "default"}
            size="lg"
            className="flex flex-col items-center gap-2 h-auto py-4"
          >
            {isListening ? (
              <>
                <MicOff className="w-6 h-6" />
                <span className="text-xs">Arrêter</span>
              </>
            ) : (
              <>
                <Mic className="w-6 h-6" />
                <span className="text-xs">Parler</span>
              </>
            )}
          </Button>
          
          <Button
            onClick={onTogglePlayback}
            variant={isPlaying ? "destructive" : "outline"}
            size="lg"
            className="flex flex-col items-center gap-2 h-auto py-4"
          >
            {isPlaying ? (
              <>
                <VolumeX className="w-6 h-6" />
                <span className="text-xs">Couper</span>
              </>
            ) : (
              <>
                <Volume2 className="w-6 h-6" />
                <span className="text-xs">Audio</span>
              </>
            )}
          </Button>
        </div>
        
        {isListening && (
          <div className="mt-4 text-center">
            <div className="inline-block px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs">
              🎤 En écoute...
            </div>
          </div>
        )}
        
        {isPlaying && (
          <div className="mt-4 text-center">
            <div className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
              🔊 Lecture en cours...
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MobileVoiceControls;
