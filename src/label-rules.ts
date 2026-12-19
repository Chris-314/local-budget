// Règles appliquées dans l'ordre : la première correspondance gagne.
// pattern = expression régulière testée sur le libellé bancaire.

import type { Category, Kind } from "./models/transaction";

// tag = nom affiché dans la liste ; category = bloc de destination ; kind = type d'opération (optionnel)
export const labelRules: LabelRule[] = [
  // ===== REVENUS =====
  { pattern: "virement.{0,30}(salaire|virsal|cib\\/)", flags: "i", tag: "Salaire", category: "finances", kind: "income" },
  { pattern: "ca-cib france", flags: "i", tag: "Salaire", category: "finances", kind: "income" },
  { pattern: "caf|allocations?\\s+familiales?", flags: "i", tag: "CAF", category: "finances", kind: "income" },
  { pattern: "comite social|remboursement.{0,20}(sur|frais)", flags: "i", tag: "Remboursement CE", category: "finances", kind: "income" },
  { pattern: "virement en votre faveur.{0,50}paypal", flags: "i", tag: "Remboursement PayPal", category: "finances", kind: "income" },
  
  // ===== TRANSFERTS =====
  { pattern: "virement (e|é)mis|virement.{0,20}(epargne|budget|revolut)", flags: "i", tag: "Virement émis", category: "finances", kind: "transfer" },
  { pattern: "virement en votre faveur.{0,30}(de monsieur|de madame)", flags: "i", tag: "Virement reçu", category: "finances", kind: "transfer" },
  
  // ===== LOGEMENT & CHARGES =====
  { pattern: "remboursement de pr[eê]t|echeance.{0,20}logement|habitat", flags: "i", tag: "Crédit immobilier", category: "logement-charges", kind: "usual" },
  { pattern: "electricite de france|\\bedf\\b|engie", flags: "i", tag: "Électricité", category: "logement-charges", kind: "usual" },
  { pattern: "orange.{0,20}(fibre|mobile|abonnement)|\\borange\\s+sa\\b", flags: "i", tag: "Téléphone/Internet", category: "logement-charges", kind: "usual" },
  { pattern: "\\bsosh\\b|\\bsfr\\b|\\bbouygues\\b|free\\s+(mobile|telecom)", flags: "i", tag: "Téléphone/Internet", category: "logement-charges", kind: "usual" },
  { pattern: "suez.{0,20}(eau|france)|eau\\s+france|veolia|saur", flags: "i", tag: "Eau", category: "logement-charges", kind: "usual" },
  { pattern: "loyer|bailleur|hlm|opac", flags: "i", tag: "Loyer", category: "logement-charges", kind: "usual" },
  { pattern: "cotisation.{0,20}offre\\s+premium|pacifica", flags: "i", tag: "Frais bancaires", category: "logement-charges", kind: "usual" },
  
  // ===== ALIMENTATION =====
  { pattern: "carrefour|leclerc|auchan|lidl|aldi|intermarche|super\\s*u|casino|monoprix|franprix|picard|biocoop", flags: "i", tag: "Courses", category: "alimentation", kind: "usual" },
  { pattern: "boulangerie|patisserie|pelletier|paintisserie|boulange", flags: "i", tag: "Boulangerie", category: "alimentation", kind: "usual" },
  { pattern: "sodexo|api\\s+restauration|api\\s+\\d+", flags: "i", tag: "Cantine", category: "alimentation", kind: "usual" },
  { pattern: "sushi|ajisen|restaurant|mcdo|mcdonald|burger\\s*king|kfc|subway|domino|pizza|bistro|rubeo|tripletta|tasty\\s*ninja", flags: "i", tag: "Restaurant", category: "alimentation", kind: "usual" },
  { pattern: "bio\\s+solution", flags: "i", tag: "Bio", category: "alimentation", kind: "usual" },
  
  // ===== TRANSPORT =====
  { pattern: "garage|auto\\s+center|speedy|norauto|feu\\s+vert|midas", flags: "i", tag: "Garage", category: "transport", kind: "usual" },
  { pattern: "autoroutes|vinci\\s+autoroutes|sanef|aprr|peage", flags: "i", tag: "Péage", category: "transport", kind: "usual" },
  { pattern: "sncf|ratp|navigo|velib|autolib|uber|bolt|taxi|blablacar", flags: "i", tag: "Transport", category: "transport", kind: "usual" },
  { pattern: "total\\s*energies|totalenergies|shell|\\bbp\\b|esso|station\\s+service|carburant|essence|gasoil", flags: "i", tag: "Carburant", category: "transport", kind: "usual" },
  { pattern: "maaf.{0,20}assurance|assurance.{0,20}(auto|voiture)", flags: "i", tag: "Assurance auto", category: "transport", kind: "usual" },
  { pattern: "parking|stationnement", flags: "i", tag: "Parking", category: "transport", kind: "usual" },
  
  // ===== SANTÉ & ANIMAUX =====
  { pattern: "pharmacie|parapharmacie", flags: "i", tag: "Pharmacie", category: "sante-animaux", kind: "usual" },
  { pattern: "docteur|cabinet\\s+medical|doctolib|medecin|\\bokba\\b", flags: "i", tag: "Médecin", category: "sante-animaux", kind: "usual" },
  { pattern: "dentiste|orthodontiste", flags: "i", tag: "Dentiste", category: "sante-animaux", kind: "usual" },
  { pattern: "opticien|lunettes|lentilles|afflelou|krys|optical", flags: "i", tag: "Optique", category: "sante-animaux", kind: "usual" },
  { pattern: "veterinaire|saint\\s+fiacre|clinique\\s+animale", flags: "i", tag: "Vétérinaire", category: "sante-animaux", kind: "usual" },
  { pattern: "animalerie|jardiland|truffaut|animalis", flags: "i", tag: "Animaux", category: "sante-animaux", kind: "usual" },
  { pattern: "mutuelle|harmonie|alan|malakoff", flags: "i", tag: "Mutuelle", category: "sante-animaux", kind: "usual" },
  
  // ===== ACHATS & LOISIRS =====
  { pattern: "\\bamazon\\b", flags: "i", tag: "Amazon", category: "achats-loisirs", kind: "usual" },
  { pattern: "\\baudible\\b", flags: "i", tag: "Amazon", category: "abonnements", kind: "subscription" },
  { pattern: "cdiscount|fnac|darty|boulanger|cultura|decathlon|ikea|leroy\\s*merlin|castorama|action|gifi|hema", flags: "i", tag: "Achats", category: "achats-loisirs", kind: "usual" },
  { pattern: "netflix|spotify|deezer|disney|canal\\+|prime\\s+video|youtube\\s+premium|apple\\s+music", flags: "i", tag: "Streaming", category: "achats-loisirs", kind: "usual" },
  { pattern: "ugc\\s+illimite|cinema|pathe|gaumont|mk2", flags: "i", tag: "Cinéma", category: "achats-loisirs", kind: "usual" },
  { pattern: "zalando|asos|h&m|zara|kiabi|la\\s+redoute|shein|vinted", flags: "i", tag: "Vêtements", category: "achats-loisirs", kind: "usual" },
  { pattern: "steam|playstation|xbox|nintendo|gaming", flags: "i", tag: "Jeux vidéo", category: "achats-loisirs", kind: "usual" },
  { pattern: "scaleway", flags: "i", tag: "Online Server", category: "abonnements", kind: "subscription" },
  
  // ===== PAYPAL (doit être après les catégories spécifiques) =====
  { pattern: "pay\\s*pal|paypal", flags: "i", tag: "PayPal", category: "achats-loisirs", kind: "usual" },
  
  // ===== EXCEPTIONNEL =====
  { pattern: "impot|tresor\\s+public|dgfip|taxe\\s+fonciere|taxe\\s+habitation", flags: "i", tag: "Impôts", category: "exceptionnel", kind: "exceptional" },
  { pattern: "amende|contravention|antai", flags: "i", tag: "Amende", category: "exceptionnel", kind: "exceptional" },
  
  // ===== FALLBACK =====
  { pattern: "retrait\\s+dab|retrait\\s+carte|distributeur", flags: "i", tag: "Retrait DAB", category: "uncategorized", kind: "usual" },
];

export interface LabelRule {
  id?: string;
  pattern: string;
  flags?: string;
  tag: string;
  category: Category;
  kind: Kind;
}

