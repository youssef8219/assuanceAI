
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ConseillerSession {
  id: number;
  nom: string;
  email: string;
  specialite?: string;
  auth_user_id?: string;
}

export const useConseillerAuth = () => {
  const [conseillerSession, setConseillerSession] = useState<ConseillerSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Vérifier la session Supabase
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        setConseillerSession(null);
        setIsLoading(false);
        return;
      }

      // Vérifier si l'utilisateur est un conseiller
      const { data: conseiller, error } = await supabase
        .from('conseillers')
        .select('*')
        .eq('email', session.user.email)
        .single();

      if (error || !conseiller) {
        console.log('Utilisateur non trouvé dans les conseillers');
        setConseillerSession(null);
      } else {
        const sessionData = {
          id: conseiller.id,
          nom: conseiller.nom,
          email: conseiller.email,
          specialite: conseiller.specialite,
          auth_user_id: session.user.id
        };
        
        setConseillerSession(sessionData);
        localStorage.setItem('conseiller_session', JSON.stringify(sessionData));
      }
    } catch (error) {
      console.error('Erreur lors de la vérification auth:', error);
      setConseillerSession(null);
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        throw error;
      }

      toast({
        title: "Succès",
        description: "Votre mot de passe a été modifié avec succès",
      });

      return { success: true };
    } catch (error: any) {
      console.error('Erreur lors du changement de mot de passe:', error);
      
      let errorMessage = "Impossible de modifier le mot de passe";
      if (error.message?.includes('Password should be at least')) {
        errorMessage = "Le mot de passe doit contenir au moins 6 caractères";
      } else if (error.message?.includes('same as the old password')) {
        errorMessage = "Le nouveau mot de passe doit être différent de l'ancien";
      }

      toast({
        title: "Erreur",
        description: errorMessage,
        variant: "destructive"
      });

      return { success: false, error: errorMessage };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      localStorage.removeItem('conseiller_session');
      setConseillerSession(null);
      window.location.href = "/conseiller";
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  };

  return {
    conseillerSession,
    isLoading,
    changePassword,
    logout,
    refreshAuth: checkAuthStatus
  };
};
