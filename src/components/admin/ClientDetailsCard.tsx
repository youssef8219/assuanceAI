
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  User, Mail, Phone, MapPin, Calendar, FileText, 
  Car, Home, Heart, Bike, CreditCard, Plane, 
  Clock, AlertCircle, CheckCircle, XCircle, MessageSquare 
} from "lucide-react";

interface ClientDetailsCardProps {
  demande: any;
  isOpen: boolean;
  onClose: () => void;
}

const ClientDetailsCard: React.FC<ClientDetailsCardProps> = ({ demande, isOpen, onClose }) => {
  if (!demande) return null;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "auto": return <Car className="w-5 h-5 text-blue-600" />;
      case "habitation": return <Home className="w-5 h-5 text-green-600" />;
      case "sante": return <Heart className="w-5 h-5 text-red-600" />;
      case "moto": return <Bike className="w-5 h-5 text-orange-600" />;
      case "emprunteur": return <CreditCard className="w-5 h-5 text-purple-600" />;
      case "voyage": return <Plane className="w-5 h-5 text-cyan-600" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      auto: "Assurance Auto",
      habitation: "Assurance Habitation", 
      sante: "Assurance Santé",
      moto: "Assurance Moto",
      emprunteur: "Assurance Emprunteur",
      voyage: "Assurance Voyage"
    };
    return labels[type as keyof typeof labels] || type;
  };

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case "nouveau": return <Clock className="w-4 h-4 text-yellow-600" />;
      case "en_cours": return <MessageSquare className="w-4 h-4 text-blue-600" />;
      case "traite": return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "archive": return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case "nouveau":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Nouveau</Badge>;
      case "en_cours":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">En cours</Badge>;
      case "traite":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Traité</Badge>;
      case "archive":
        return <Badge variant="secondary" className="bg-red-100 text-red-800">Archivé</Badge>;
      default:
        return <Badge variant="secondary">{statut}</Badge>;
    }
  };

  const getPriorityBadge = (priorite: string) => {
    switch (priorite) {
      case "urgente":
        return <Badge variant="destructive" className="flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Urgente
        </Badge>;
      case "haute":
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Haute</Badge>;
      case "normale":
        return <Badge variant="outline">Normale</Badge>;
      case "basse":
        return <Badge variant="secondary" className="bg-gray-100 text-gray-600">Basse</Badge>;
      default:
        return <Badge variant="outline">Normale</Badge>;
    }
  };

  const renderSpecificDetails = () => {
    const type = demande.type_assurance;
    let specificData = null;

    switch (type) {
      case 'auto':
        specificData = demande.assurance_auto?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <Car className="w-4 h-4" />
                Détails du véhicule
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Marque :</span>
                  <span className="ml-2 font-medium">{specificData.marque_vehicule || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Modèle :</span>
                  <span className="ml-2 font-medium">{specificData.modele_vehicule || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Année :</span>
                  <span className="ml-2 font-medium">{specificData.annee_circulation || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Carburant :</span>
                  <span className="ml-2 font-medium">{specificData.type_carburant || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Usage :</span>
                  <span className="ml-2 font-medium">{specificData.usage_vehicule || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Bonus/Malus :</span>
                  <span className="ml-2 font-medium">{specificData.bonus_malus || 'Non renseigné'}</span>
                </div>
              </div>
              {specificData.antecedents_assurance && (
                <div>
                  <span className="text-gray-500">Antécédents :</span>
                  <p className="mt-1 text-sm bg-gray-50 p-2 rounded">{specificData.antecedents_assurance}</p>
                </div>
              )}
            </div>
          );
        }
        break;

      case 'habitation':
        specificData = demande.assurance_habitation?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <Home className="w-4 h-4" />
                Détails du logement
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Type :</span>
                  <span className="ml-2 font-medium">{specificData.type_logement || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Usage :</span>
                  <span className="ml-2 font-medium">{specificData.usage_logement || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Superficie :</span>
                  <span className="ml-2 font-medium">{specificData.superficie_m2 ? `${specificData.superficie_m2} m²` : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Pièces :</span>
                  <span className="ml-2 font-medium">{specificData.nombre_pieces || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Année construction :</span>
                  <span className="ml-2 font-medium">{specificData.annee_construction || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Système sécurité :</span>
                  <span className="ml-2 font-medium">{specificData.systeme_securite ? 'Oui' : 'Non'}</span>
                </div>
                {specificData.valeur_biens_euros && (
                  <div>
                    <span className="text-gray-500">Valeur des biens :</span>
                    <span className="ml-2 font-medium">{specificData.valeur_biens_euros.toLocaleString()} €</span>
                  </div>
                )}
              </div>
            </div>
          );
        }
        break;

      case 'sante':
        specificData = demande.assurance_sante?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Détails santé
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Situation familiale :</span>
                  <span className="ml-2 font-medium">{specificData.situation_familiale || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Profession :</span>
                  <span className="ml-2 font-medium">{specificData.profession || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Régime SS :</span>
                  <span className="ml-2 font-medium">{specificData.regime_securite_sociale || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Personnes à assurer :</span>
                  <span className="ml-2 font-medium">{specificData.nombre_personnes_assurer || 'Non renseigné'}</span>
                </div>
              </div>
              {specificData.couverture_actuelle && (
                <div>
                  <span className="text-gray-500">Couverture actuelle :</span>
                  <p className="mt-1 text-sm bg-gray-50 p-2 rounded">{specificData.couverture_actuelle}</p>
                </div>
              )}
            </div>
          );
        }
        break;

      case 'moto':
        specificData = demande.assurance_moto?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <Bike className="w-4 h-4" />
                Détails du deux-roues
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Type :</span>
                  <span className="ml-2 font-medium">{specificData.type_deux_roues || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Marque/Modèle :</span>
                  <span className="ml-2 font-medium">{specificData.marque_modele || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Cylindrée :</span>
                  <span className="ml-2 font-medium">{specificData.cylindree ? `${specificData.cylindree}cc` : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Usage :</span>
                  <span className="ml-2 font-medium">{specificData.usage_moto || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Année :</span>
                  <span className="ml-2 font-medium">{specificData.annee_circulation || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Bonus/Malus :</span>
                  <span className="ml-2 font-medium">{specificData.bonus_malus || 'Non renseigné'}</span>
                </div>
              </div>
            </div>
          );
        }
        break;

      case 'emprunteur':
        specificData = demande.assurance_emprunteur?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Détails du prêt
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Situation pro :</span>
                  <span className="ml-2 font-medium">{specificData.situation_professionnelle || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Montant prêt :</span>
                  <span className="ml-2 font-medium">{specificData.montant_pret ? `${specificData.montant_pret.toLocaleString()} €` : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Durée :</span>
                  <span className="ml-2 font-medium">{specificData.duree_pret_mois ? `${specificData.duree_pret_mois} mois` : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Bien financé :</span>
                  <span className="ml-2 font-medium">{specificData.type_bien_finance || 'Non renseigné'}</span>
                </div>
              </div>
              {specificData.etat_sante && (
                <div>
                  <span className="text-gray-500">État de santé :</span>
                  <p className="mt-1 text-sm bg-gray-50 p-2 rounded">{specificData.etat_sante}</p>
                </div>
              )}
            </div>
          );
        }
        break;

      case 'voyage':
        specificData = demande.assurance_voyage?.[0];
        if (specificData) {
          return (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-2">
                <Plane className="w-4 h-4" />
                Détails du voyage
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500">Destination :</span>
                  <span className="ml-2 font-medium">{specificData.destination || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Motif :</span>
                  <span className="ml-2 font-medium">{specificData.motif_voyage || 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Départ :</span>
                  <span className="ml-2 font-medium">{specificData.date_depart ? new Date(specificData.date_depart).toLocaleDateString('fr-FR') : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Retour :</span>
                  <span className="ml-2 font-medium">{specificData.date_retour ? new Date(specificData.date_retour).toLocaleDateString('fr-FR') : 'Non renseigné'}</span>
                </div>
                <div>
                  <span className="text-gray-500">Voyageurs :</span>
                  <span className="ml-2 font-medium">{specificData.nombre_voyageurs || 'Non renseigné'}</span>
                </div>
              </div>
            </div>
          );
        }
        break;
    }

    return (
      <div className="text-center text-gray-500 py-4">
        <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>Aucun détail spécifique disponible</p>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {getTypeIcon(demande.type_assurance)}
            <span>Détails de la demande #{demande.id.slice(0, 8)}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Informations client */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5" />
                Informations client
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-700">Identité</h4>
                    <p className="text-lg font-medium">{demande.nom} {demande.prenom}</p>
                    {demande.date_naissance && (
                      <p className="text-sm text-gray-500">
                        Né(e) le {new Date(demande.date_naissance).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-700">Contact</h4>
                    {demande.email && (
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <span>{demande.email}</span>
                      </div>
                    )}
                    {demande.telephone && (
                      <div className="flex items-center gap-2 text-sm mt-1">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span>{demande.telephone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-700">Adresse</h4>
                    {demande.adresse_complete ? (
                      <div className="flex items-start gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                        <div>
                          <p>{demande.adresse_complete}</p>
                          {demande.code_postal && <p className="text-gray-500">{demande.code_postal}</p>}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">Non renseignée</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Statut de la demande */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Statut de la demande
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Type d'assurance</h4>
                  <Badge variant="outline" className="flex items-center gap-2 w-fit">
                    {getTypeIcon(demande.type_assurance)}
                    {getTypeLabel(demande.type_assurance)}
                  </Badge>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Statut</h4>
                  <div className="flex items-center gap-2">
                    {getStatutIcon(demande.statut)}
                    {getStatutBadge(demande.statut)}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Priorité</h4>
                  {getPriorityBadge(demande.priorite || 'normale')}
                </div>

                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Conseiller assigné</h4>
                  <p className="text-sm">{demande.conseiller_assigne || 'Non assigné'}</p>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Date de création :</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(demande.date_creation).toLocaleDateString('fr-FR')} à {new Date(demande.date_creation).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                
                {demande.date_contact && (
                  <div>
                    <span className="font-medium text-gray-700">Dernier contact :</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span>{new Date(demande.date_contact).toLocaleDateString('fr-FR')} à {new Date(demande.date_contact).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                )}

                <div>
                  <span className="font-medium text-gray-700">Dernière modification :</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span>{new Date(demande.date_modification).toLocaleDateString('fr-FR')} à {new Date(demande.date_modification).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Détails spécifiques */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Détails spécifiques de l'assurance</CardTitle>
            </CardHeader>
            <CardContent>
              {renderSpecificDetails()}
            </CardContent>
          </Card>

          {/* Notes conseiller */}
          {demande.notes_conseiller && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Notes du conseiller
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                  <p className="text-sm italic">"{demande.notes_conseiller}"</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose} variant="outline">
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClientDetailsCard;
