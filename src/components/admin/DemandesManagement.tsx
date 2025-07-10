import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { MessageSquare, Clock, CheckCircle, XCircle, Phone, Mail, Car, Home, Heart, Bike, RotateCcw, Filter, Download, Eye, Edit, Trash2, UserPlus, Calendar, AlertCircle, Grid, List, FileText, Send, Archive, Star, Flag, Copy, Trophy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import ClientDetailsCard from "./ClientDetailsCard";
import ScheduleReminderModal from "./ScheduleReminderModal";
import DevisGenerationModal from "./DevisGenerationModal";
import AdvancedEmailModal from "./AdvancedEmailModal";
import EditClientModal from "./EditClientModal";

const DemandesManagement = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [conseillerFilter, setConseillerFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedDemandes, setSelectedDemandes] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [assignmentMode, setAssignmentMode] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [selectedDemandeForReminder, setSelectedDemandeForReminder] = useState<any>(null);
  const [devisModalOpen, setDevisModalOpen] = useState(false);
  const [selectedDemandeForDevis, setSelectedDemandeForDevis] = useState<any>(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [selectedDemandeForEmail, setSelectedDemandeForEmail] = useState<any>(null);
  const [editClientModalOpen, setEditClientModalOpen] = useState(false);
  const [selectedDemandeForEdit, setSelectedDemandeForEdit] = useState<any>(null);

  const {
    data: demandes = [],
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['demandes-assurance'],
    queryFn: async () => {
      console.log('Fetching demandes from new tables...');
      const {
        data,
        error
      } = await supabase.from('demandes_assurance').select(`
          *,
          assurance_auto(*),
          assurance_habitation(*),
          assurance_sante(*),
          assurance_moto(*),
          assurance_emprunteur(*),
          assurance_voyage(*)
        `).order('date_creation', {
        ascending: false
      });
      if (error) {
        console.error('Error fetching demandes:', error);
        throw error;
      }
      console.log('Fetched demandes:', data);
      return data;
    }
  });

  const {
    data: conseillers = [],
    isLoading: conseillersLoading,
    refetch: refetchConseillers
  } = useQuery({
    queryKey: ['conseillers'],
    queryFn: async () => {
      const {
        data,
        error
      } = await supabase.from('conseillers').select('*').order('nom', {
        ascending: true
      });
      if (error) {
        console.error('Error fetching conseillers:', error);
        throw error;
      }
      return data;
    }
  });

  // Function to get conseiller specialities that match insurance type
  const getMatchingConseillers = (insuranceType: string) => {
    const typeMapping = {
      'auto': ['Auto', 'Auto/Moto', 'Tous types'],
      'moto': ['Moto', 'Auto/Moto', 'Tous types'],
      'habitation': ['Habitation', 'Tous types'],
      'sante': ['Santé', 'Tous types'],
      'emprunteur': ['Emprunteur', 'Tous types'],
      'voyage': ['Voyage', 'Tous types']
    };
    const matchingSpecialities = typeMapping[insuranceType as keyof typeof typeMapping] || ['Tous types'];
    return conseillers.filter(conseiller => matchingSpecialities.some(specialite => conseiller.specialite?.includes(specialite) || conseiller.specialite === specialite));
  };

  useEffect(() => {
    if (error) {
      toast.error("Erreur lors du chargement des demandes");
      console.error('Query error:', error);
    }
  }, [error]);

  const handleSyncDemandes = async () => {
    setIsSyncing(true);
    try {
      await refetch();
      await refetchConseillers();
      toast.success("Synchronisation des demandes et conseillers terminée");
    } catch (error) {
      console.error('Error syncing demandes:', error);
      toast.error("Erreur lors de la synchronisation");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleBulkStatusUpdate = async (newStatus: string) => {
    if (selectedDemandes.length === 0) {
      toast.error("Aucune demande sélectionnée");
      return;
    }
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        statut: newStatus
      }).in('id', selectedDemandes);
      if (error) throw error;
      toast.success(`${selectedDemandes.length} demande(s) mise(s) à jour`);
      setSelectedDemandes([]);
      refetch();
    } catch (error) {
      console.error('Error updating demandes:', error);
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const handleBulkAssignment = async (conseiller: string) => {
    if (selectedDemandes.length === 0) {
      toast.error("Aucune demande sélectionnée");
      return;
    }
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        conseiller_assigne: conseiller,
        date_modification: new Date().toISOString()
      }).in('id', selectedDemandes);
      if (error) throw error;
      toast.success(`${selectedDemandes.length} demande(s) assignée(s) à ${conseiller}`);
      setSelectedDemandes([]);
      refetch();
    } catch (error) {
      console.error('Error assigning demandes:', error);
      toast.error("Erreur lors de l'assignation");
    }
  };

  const exportToCSV = () => {
    const csvContent = [['ID', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Type', 'Statut', 'Priorité', 'Conseiller', 'Date création'].join(','), ...filteredDemandes.map(d => [d.id.slice(0, 8), d.nom || '', d.prenom || '', d.email || '', d.telephone || '', getTypeLabel(d.type_assurance), d.statut, d.priorite || 'normale', d.conseiller_assigne || 'Non assigné', new Date(d.date_creation).toLocaleDateString('fr-FR')].join(','))].join('\n');
    const blob = new Blob([csvContent], {
      type: 'text/csv'
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `demandes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    toast.success("Export CSV terminé");
  };

  const filteredDemandes = demandes.filter(demande => {
    const matchesSearch = demande.nom?.toLowerCase().includes(searchTerm.toLowerCase()) || '' || demande.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) || '' || demande.email?.toLowerCase().includes(searchTerm.toLowerCase()) || '';
    const matchesStatus = statusFilter === "all" || demande.statut === statusFilter.replace("-", "_");
    const matchesType = typeFilter === "all" || demande.type_assurance === typeFilter;
    const matchesPriority = priorityFilter === "all" || demande.priorite === priorityFilter;
    const matchesConseiller = conseillerFilter === "all" || conseillerFilter === "non_assigne" && !demande.conseiller_assigne || demande.conseiller_assigne === conseillerFilter;
    let matchesDate = true;
    if (dateFilter !== "all") {
      const today = new Date();
      const demandeDate = new Date(demande.date_creation);
      switch (dateFilter) {
        case "today":
          matchesDate = demandeDate.toDateString() === today.toDateString();
          break;
        case "week":
          const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
          matchesDate = demandeDate >= weekAgo;
          break;
        case "month":
          const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
          matchesDate = demandeDate >= monthAgo;
          break;
      }
    }
    return matchesSearch && matchesStatus && matchesType && matchesPriority && matchesConseiller && matchesDate;
  });

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "nouveau":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Nouveau</Badge>;
      case "en_cours":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">En cours</Badge>;
      case "traite":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Traité</Badge>;
      case "termine":
        return <Badge variant="secondary" className="bg-purple-100 text-purple-800">Terminé</Badge>;
      case "archive":
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Archivé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case "nouveau":
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case "en_cours":
        return <MessageSquare className="w-4 h-4 text-blue-600" />;
      case "traite":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "termine":
        return <Trophy className="w-4 h-4 text-purple-600" />;
      case "archive":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "auto":
        return <Car className="w-4 h-4" />;
      case "habitation":
        return <Home className="w-4 h-4" />;
      case "sante":
        return <Heart className="w-4 h-4" />;
      case "moto":
        return <Bike className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      auto: "Auto",
      habitation: "Habitation",
      sante: "Santé",
      moto: "Moto",
      emprunteur: "Emprunteur",
      voyage: "Voyage"
    };
    return labels[type as keyof typeof labels] || type;
  };

  const updateDemandeStatus = async (id: string, newStatus: string) => {
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        statut: newStatus
      }).eq('id', id);
      if (error) throw error;
      toast.success("Statut mis à jour avec succès");
      refetch();
    } catch (error) {
      console.error('Error updating demande status:', error);
      toast.error("Erreur lors de la mise à jour du statut");
    }
  };

  // Function to assign demande to conseiller with validation
  const assignDemandeToConseiller = async (demandeId: string, conseillerId: string, insuranceType: string) => {
    const matchingConseillers = getMatchingConseillers(insuranceType);
    const conseiller = matchingConseillers.find(c => c.nom === conseillerId);
    if (!conseiller) {
      toast.error(`Aucun conseiller spécialisé en ${getTypeLabel(insuranceType)} disponible`);
      return;
    }
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        conseiller_assigne: conseillerId,
        date_modification: new Date().toISOString()
      }).eq('id', demandeId);
      if (error) throw error;
      toast.success(`Demande assignée à ${conseillerId} (spécialité: ${conseiller.specialite})`);
      refetch();
    } catch (error) {
      console.error('Error assigning demande:', error);
      toast.error("Erreur lors de l'assignation");
    }
  };

  const renderSpecificDetails = (demande: any) => {
    const type = demande.type_assurance;
    let specificData = null;
    switch (type) {
      case 'auto':
        specificData = demande.assurance_auto?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Véhicule:</span> <span className="font-medium">{specificData.marque_vehicule} {specificData.modele_vehicule}</span></div>
              <div><span className="text-muted-foreground">Année:</span> <span className="font-medium">{specificData.annee_circulation}</span></div>
              <div><span className="text-muted-foreground">Carburant:</span> <span className="font-medium">{specificData.type_carburant}</span></div>
              <div><span className="text-muted-foreground">Usage:</span> <span className="font-medium">{specificData.usage_vehicule}</span></div>
              <div><span className="text-muted-foreground">Bonus/Malus:</span> <span className="font-medium">{specificData.bonus_malus}</span></div>
            </div>;
        }
        break;
      case 'habitation':
        specificData = demande.assurance_habitation?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Type:</span> <span className="font-medium">{specificData.type_logement}</span></div>
              <div><span className="text-muted-foreground">Usage:</span> <span className="font-medium">{specificData.usage_logement}</span></div>
              <div><span className="text-muted-foreground">Superficie:</span> <span className="font-medium">{specificData.superficie_m2} m²</span></div>
              <div><span className="text-muted-foreground">Pièces:</span> <span className="font-medium">{specificData.nombre_pieces}</span></div>
              <div><span className="text-muted-foreground">Année construction:</span> <span className="font-medium">{specificData.annee_construction}</span></div>
              <div><span className="text-muted-foreground">Sécurité:</span> <span className="font-medium">{specificData.systeme_securite ? 'Oui' : 'Non'}</span></div>
            </div>;
        }
        break;
      case 'sante':
        specificData = demande.assurance_sante?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Situation:</span> <span className="font-medium">{specificData.situation_familiale}</span></div>
              <div><span className="text-muted-foreground">Profession:</span> <span className="font-medium">{specificData.profession}</span></div>
              <div><span className="text-muted-foreground">Régime SS:</span> <span className="font-medium">{specificData.regime_securite_sociale}</span></div>
              <div><span className="text-muted-foreground">Personnes:</span> <span className="font-medium">{specificData.nombre_personnes_assurer}</span></div>
            </div>;
        }
        break;
      case 'moto':
        specificData = demande.assurance_moto?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Type:</span> <span className="font-medium">{specificData.type_deux_roues}</span></div>
              <div><span className="text-muted-foreground">Marque/Modèle:</span> <span className="font-medium">{specificData.marque_modele}</span></div>
              <div><span className="text-muted-foreground">Cylindrée:</span> <span className="font-medium">{specificData.cylindree}cc</span></div>
              <div><span className="text-muted-foreground">Usage:</span> <span className="font-medium">{specificData.usage_moto}</span></div>
            </div>;
        }
        break;
      case 'emprunteur':
        specificData = demande.assurance_emprunteur?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Situation pro:</span> <span className="font-medium">{specificData.situation_professionnelle}</span></div>
              <div><span className="text-muted-foreground">Montant prêt:</span> <span className="font-medium">{specificData.montant_pret}€</span></div>
              <div><span className="text-muted-foreground">Durée:</span> <span className="font-medium">{specificData.duree_pret_mois} mois</span></div>
              <div><span className="text-muted-foreground">Bien financé:</span> <span className="font-medium">{specificData.type_bien_finance}</span></div>
            </div>;
        }
        break;
      case 'voyage':
        specificData = demande.assurance_voyage?.[0];
        if (specificData) {
          return <div className="grid grid-cols-2 gap-2 text-sm">
              <div><span className="text-muted-foreground">Destination:</span> <span className="font-medium">{specificData.destination}</span></div>
              <div><span className="text-muted-foreground">Départ:</span> <span className="font-medium">{specificData.date_depart}</span></div>
              <div><span className="text-muted-foreground">Retour:</span> <span className="font-medium">{specificData.date_retour}</span></div>
              <div><span className="text-muted-foreground">Motif:</span> <span className="font-medium">{specificData.motif_voyage}</span></div>
              <div><span className="text-muted-foreground">Voyageurs:</span> <span className="font-medium">{specificData.nombre_voyageurs}</span></div>
            </div>;
        }
        break;
    }
    return null;
  };

  const handleViewDetails = (demande: any) => {
    setSelectedDemande(demande);
    setIsDetailsOpen(true);
  };

  const handleEditDemande = (demande: any) => {
    console.log('Editing demande:', demande.id);
    toast.info(`Édition de la demande ${demande.id.slice(0, 8)}`);
  };

  const handleCallClient = (demande: any) => {
    if (demande.telephone) {
      window.open(`tel:${demande.telephone}`);
      toast.success(`Appel vers ${demande.nom} ${demande.prenom}`);
    } else {
      toast.error("Aucun numéro de téléphone disponible");
    }
  };

  const handleEmailClient = (demande: any) => {
    setSelectedDemandeForEmail(demande);
    setEmailModalOpen(true);
  };

  const handleGenerateQuote = (demande: any) => {
    setSelectedDemandeForDevis(demande);
    setDevisModalOpen(true);
  };

  const handleDevisGenerated = () => {
    setDevisModalOpen(false);
    setSelectedDemandeForDevis(null);
  };

  const handleScheduleCallback = (demande: any) => {
    setSelectedDemandeForReminder(demande);
    setReminderModalOpen(true);
  };

  const handleReminderCreated = () => {
    toast.success(`Rappel programmé pour ${selectedDemandeForReminder?.nom} ${selectedDemandeForReminder?.prenom}`);
    setReminderModalOpen(false);
    setSelectedDemandeForReminder(null);
  };

  const handleSetPriority = async (demandeId: string, priority: string) => {
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        priorite: priority
      }).eq('id', demandeId);
      if (error) throw error;
      toast.success(`Priorité mise à jour: ${priority}`);
      refetch();
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error("Erreur lors de la mise à jour de la priorité");
    }
  };

  const handleArchiveDemande = async (demandeId: string) => {
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        statut: 'archive'
      }).eq('id', demandeId);
      if (error) throw error;
      toast.success("Demande archivée");
      refetch();
    } catch (error) {
      console.error('Error archiving demande:', error);
      toast.error("Erreur lors de l'archivage");
    }
  };

  const handleDuplicateDemande = (demande: any) => {
    console.log('Duplicating demande:', demande.id);
    toast.info(`Duplication de la demande pour ${demande.nom} ${demande.prenom}`);
  };

  const handleAddNote = async (demandeId: string, note: string) => {
    try {
      const {
        error
      } = await supabase.from('demandes_assurance').update({
        notes_conseiller: note
      }).eq('id', demandeId);
      if (error) throw error;
      toast.success("Note ajoutée");
      refetch();
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error("Erreur lors de l'ajout de la note");
    }
  };

  const handleEditClient = (demande: any) => {
    setSelectedDemandeForEdit(demande);
    setEditClientModalOpen(true);
  };

  const handleClientUpdated = () => {
    refetch();
    setEditClientModalOpen(false);
    setSelectedDemandeForEdit(null);
  };

  const conseillersAvailable = Array.from(new Set(conseillers.map(d => d.nom).filter(Boolean)));
  if (isLoading) {
    return <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Gestion des Demandes</h2>
            <p className="text-muted-foreground">Chargement des demandes...</p>
          </div>
        </div>
      </div>;
  }

  return <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Gestion des Demandes</h2>
          <p className="text-muted-foreground">
            Suivez et gérez toutes les demandes de devis ({filteredDemandes.length} demandes)
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportToCSV} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <Button onClick={handleSyncDemandes} disabled={isSyncing} className="bg-green-600 hover:bg-green-700">
            <RotateCcw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Synchronisation...' : 'Synchroniser'}
          </Button>
        </div>
      </div>

      {/* Filtres avancés */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filtres avancés
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            <Input placeholder="Rechercher..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="nouveau">Nouveau</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="traite">Traité</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
                <SelectItem value="archive">Archivé</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="auto">Auto</SelectItem>
                <SelectItem value="habitation">Habitation</SelectItem>
                <SelectItem value="sante">Santé</SelectItem>
                <SelectItem value="moto">Moto</SelectItem>
                <SelectItem value="emprunteur">Emprunteur</SelectItem>
                <SelectItem value="voyage">Voyage</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Priorité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes priorités</SelectItem>
                <SelectItem value="urgente">Urgente</SelectItem>
                <SelectItem value="haute">Haute</SelectItem>
                <SelectItem value="normale">Normale</SelectItem>
                <SelectItem value="basse">Basse</SelectItem>
              </SelectContent>
            </Select>
            <Select value={conseillerFilter} onValueChange={setConseillerFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Conseiller" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous conseillers</SelectItem>
                <SelectItem value="non_assigne">Non assigné</SelectItem>
                {conseillersAvailable.map(conseiller => <SelectItem key={conseiller} value={conseiller!}>{conseiller}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Période" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes périodes</SelectItem>
                <SelectItem value="today">Aujourd'hui</SelectItem>
                <SelectItem value="week">Cette semaine</SelectItem>
                <SelectItem value="month">Ce mois</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Actions en lot */}
      {selectedDemandes.length > 0 && <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium">
                {selectedDemandes.length} demande(s) sélectionnée(s)
              </span>
              <div className="flex gap-2">
                <Select onValueChange={handleBulkStatusUpdate}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Changer le statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nouveau">Nouveau</SelectItem>
                    <SelectItem value="en_cours">En cours</SelectItem>
                    <SelectItem value="traite">Traité</SelectItem>
                    <SelectItem value="termine">Terminé</SelectItem>
                    <SelectItem value="archive">Archivé</SelectItem>
                  </SelectContent>
                </Select>
                <Select onValueChange={handleBulkAssignment}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Assigner à" />
                  </SelectTrigger>
                  <SelectContent>
                    {conseillersAvailable.map(conseiller => <SelectItem key={conseiller} value={conseiller}>{conseiller}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button variant="outline" onClick={() => setSelectedDemandes([])}>
                  Désélectionner tout
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>}

      {/* Toggle vue */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Button variant={viewMode === 'table' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('table')}>
            <List className="w-4 h-4 mr-2" />
            Tableau
          </Button>
          <Button variant={viewMode === 'cards' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('cards')}>
            <Grid className="w-4 h-4 mr-2" />
            Cartes
          </Button>
        </div>
      </div>

      {filteredDemandes.length === 0 ? <Card>
          <CardContent className="p-8 text-center">
            <MessageSquare className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Aucune demande trouvée</h3>
            <p className="text-muted-foreground">
              {demandes.length === 0 ? "Aucune demande de devis n'a encore été soumise." : "Aucune demande ne correspond à vos critères de recherche."}
            </p>
          </CardContent>
        </Card> : viewMode === 'table' ? <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox checked={selectedDemandes.length === filteredDemandes.length} onCheckedChange={checked => {
                  if (checked) {
                    setSelectedDemandes(filteredDemandes.map(d => d.id));
                  } else {
                    setSelectedDemandes([]);
                  }
                }} />
                  </TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Priorité</TableHead>
                  <TableHead>Conseiller</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDemandes.map(demande => {
              const matchingConseillers = getMatchingConseillers(demande.type_assurance);
              return <TableRow key={demande.id}>
                    <TableCell>
                      <Checkbox checked={selectedDemandes.includes(demande.id)} onCheckedChange={checked => {
                    if (checked) {
                      setSelectedDemandes([...selectedDemandes, demande.id]);
                    } else {
                      setSelectedDemandes(selectedDemandes.filter(id => id !== demande.id));
                    }
                  }} />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{demande.nom} {demande.prenom}</div>
                        <div className="text-sm text-muted-foreground">{demande.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        {getTypeIcon(demande.type_assurance)}
                        {getTypeLabel(demande.type_assurance)}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatutBadge(demande.statut)}</TableCell>
                    <TableCell>
                      <Select onValueChange={value => handleSetPriority(demande.id, value)}>
                        <SelectTrigger className="w-24 h-7">
                          <Badge variant={demande.priorite === "haute" ? "destructive" : demande.priorite === "normale" ? "default" : "secondary"}>
                            {demande.priorite || 'normale'}
                          </Badge>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="urgente">Urgente</SelectItem>
                          <SelectItem value="haute">Haute</SelectItem>
                          <SelectItem value="normale">Normale</SelectItem>
                          <SelectItem value="basse">Basse</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select onValueChange={value => assignDemandeToConseiller(demande.id, value, demande.type_assurance)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder={demande.conseiller_assigne || 'Non assigné'} />
                        </SelectTrigger>
                        <SelectContent>
                          {matchingConseillers.map(conseiller => <SelectItem key={conseiller.id} value={conseiller.nom}>
                              {conseiller.nom} ({conseiller.specialite})
                            </SelectItem>)}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{new Date(demande.date_creation).toLocaleDateString('fr-FR')}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetails(demande)} title="Voir détails">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditClient(demande)} title="Modifier client">
                          <UserPlus className="w-3 h-3" />
                        </Button>
                        
                        <Button variant="ghost" size="sm" onClick={() => handleCallClient(demande)} title="Appeler">
                          <Phone className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEmailClient(demande)} title="Email">
                          <Mail className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleGenerateQuote(demande)} title="Générer devis">
                          <FileText className="w-3 h-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleScheduleCallback(demande)} title="Planifier rappel">
                          <Calendar className="w-3 h-3" />
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleArchiveDemande(demande.id)} 
                          title="Archiver"
                          className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                        >
                          <Archive className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>;
            })}
              </TableBody>
            </Table>
          </CardContent>
        </Card> : <div className="grid gap-4">
          {filteredDemandes.map(demande => {
        const matchingConseillers = getMatchingConseillers(demande.type_assurance);
        return <Card key={demande.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <Checkbox checked={selectedDemandes.includes(demande.id)} onCheckedChange={checked => {
                  if (checked) {
                    setSelectedDemandes([...selectedDemandes, demande.id]);
                  } else {
                    setSelectedDemandes(selectedDemandes.filter(id => id !== demande.id));
                  }
                }} />
                    <div className="flex items-center gap-2">
                      {getStatutIcon(demande.statut)}
                      {getTypeIcon(demande.type_assurance)}
                    </div>
                    <div>
                      <CardTitle className="text-lg">
                        Demande #{demande.id.slice(0, 8)} - {demande.nom} {demande.prenom}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        {demande.email && <div className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {demande.email}
                          </div>}
                        {demande.telephone && <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {demande.telephone}
                          </div>}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Créée le {new Date(demande.date_creation).toLocaleDateString('fr-FR')}
                        {demande.date_naissance && ` • Né(e) le ${new Date(demande.date_naissance).toLocaleDateString('fr-FR')}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatutBadge(demande.statut)}
                    <Badge variant="outline" className="flex items-center gap-1">
                      {getTypeIcon(demande.type_assurance)}
                      {getTypeLabel(demande.type_assurance)}
                    </Badge>
                    <Select onValueChange={value => handleSetPriority(demande.id, value)}>
                      <SelectTrigger className="w-24 h-7">
                        <Badge variant={demande.priorite === "haute" ? "destructive" : demande.priorite === "normale" ? "default" : "secondary"}>
                          {demande.priorite || 'normale'}
                        </Badge>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="urgente">Urgente</SelectItem>
                        <SelectItem value="haute">Haute</SelectItem>
                        <SelectItem value="normale">Normale</SelectItem>
                        <SelectItem value="basse">Basse</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Détails spécifiques au type d'assurance */}
                  {renderSpecificDetails(demande) && <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      <h4 className="font-medium mb-2">Détails de la demande:</h4>
                      {renderSpecificDetails(demande)}
                    </div>}

                  {/* Conseillers spécialisés disponibles */}
                  {matchingConseillers.length > 0 && <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                      <h4 className="font-medium mb-2">Conseillers spécialisés disponibles ({matchingConseillers.length}):</h4>
                      <div className="flex flex-wrap gap-2">
                        {matchingConseillers.map(conseiller => <Badge key={conseiller.id} variant={demande.conseiller_assigne === conseiller.nom ? "default" : "secondary"} className="cursor-pointer" onClick={() => assignDemandeToConseiller(demande.id, conseiller.nom, demande.type_assurance)}>
                            {conseiller.nom} ({conseiller.specialite})
                          </Badge>)}
                      </div>
                    </div>}

                  {/* Adresse si disponible */}
                  {(demande.adresse_complete || demande.code_postal) && <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                      <h4 className="font-medium mb-1">Adresse:</h4>
                      <p className="text-sm text-muted-foreground">
                        {demande.adresse_complete} {demande.code_postal}
                      </p>
                    </div>}

                  {/* Notes conseiller */}
                  {demande.notes_conseiller && <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                      <h4 className="font-medium mb-1">Notes conseiller:</h4>
                      <p className="text-sm text-muted-foreground italic">"{demande.notes_conseiller}"</p>
                    </div>}

                  <div className="flex justify-between items-center pt-2 border-t">
                    <div className="flex items-center gap-6">
                      <div>
                        <span className="text-sm font-medium">Conseiller: </span>
                        <span className="text-sm">{demande.conseiller_assigne || 'Non assigné'}</span>
                      </div>
                      {demande.date_contact && <div>
                          <span className="text-sm font-medium">Dernier contact: </span>
                          <span className="text-sm">{new Date(demande.date_contact).toLocaleDateString('fr-FR')}</span>
                        </div>}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Select onValueChange={value => updateDemandeStatus(demande.id, value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue placeholder="Changer statut" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="nouveau">Nouveau</SelectItem>
                          <SelectItem value="en_cours">En cours</SelectItem>
                          <SelectItem value="traite">Traité</SelectItem>
                          <SelectItem value="archive">Archivé</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button variant="outline" size="sm" onClick={() => handleEditClient(demande)}>
                        <UserPlus className="w-3 h-3 mr-1" />
                        Client
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleCallClient(demande)}>
                        <Phone className="w-3 h-3 mr-1" />
                        Appeler
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEmailClient(demande)}>
                        <Mail className="w-3 h-3 mr-1" />
                        Email
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleGenerateQuote(demande)}>
                        <FileText className="w-3 h-3 mr-1" />
                        Devis
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleScheduleCallback(demande)}>
                        <Calendar className="w-3 h-3 mr-1" />
                        Rappel
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleViewDetails(demande)}>
                        <Eye className="w-3 h-3 mr-1" />
                        Voir
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>;
      })}
        </div>}

      {/* Devis Generation Modal */}
      <DevisGenerationModal isOpen={devisModalOpen} onClose={() => {
      setDevisModalOpen(false);
      setSelectedDemandeForDevis(null);
    }} demande={selectedDemandeForDevis} />

      {/* Schedule Reminder Modal */}
      <ScheduleReminderModal isOpen={reminderModalOpen} onClose={() => {
      setReminderModalOpen(false);
      setSelectedDemandeForReminder(null);
    }} demande={selectedDemandeForReminder} onReminderCreated={handleReminderCreated} />

      {/* Client Details Modal */}
      <ClientDetailsCard demande={selectedDemande} isOpen={isDetailsOpen} onClose={() => {
      setIsDetailsOpen(false);
      setSelectedDemande(null);
    }} />

      {/* Advanced Email Modal */}
      <AdvancedEmailModal open={emailModalOpen} onOpenChange={open => {
      setEmailModalOpen(open);
      if (!open) {
        setSelectedDemandeForEmail(null);
      }
    }} demande={selectedDemandeForEmail} />

      {/* Edit Client Modal */}
      <EditClientModal isOpen={editClientModalOpen} onClose={() => {
      setEditClientModalOpen(false);
      setSelectedDemandeForEdit(null);
    }} demande={selectedDemandeForEdit} onClientUpdated={handleClientUpdated} />
    </div>;
};

export default DemandesManagement;
