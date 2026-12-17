// Règles appliquées dans l'ordre : la première correspondance gagne.
// pattern = expression régulière testée sur le libellé bancaire.
// label = nom affiché dans la liste ; category = bloc de destination ; kind = type d'opération (optionnel)
export const labelRules: LabelRule[] = [
  // ===== REVENUS =====
  { pattern: "virement.{0,30}(salaire|virsal|cib\\/)", flags: "i", label: "Salaire", category: "Finances", kind: "income" },
  { pattern: "ca-cib france", flags: "i", label: "Salaire", category: "Finances", kind: "income" },
  { pattern: "caf|allocations?\\s+familiales?", flags: "i", label: "CAF", category: "Finances", kind: "income" },
  { pattern: "comite social|remboursement.{0,20}(sur|frais)", flags: "i", label: "Remboursement CE", category: "Finances", kind: "income" },
  { pattern: "virement en votre faveur.{0,50}paypal", flags: "i", label: "Remboursement PayPal", category: "Finances", kind: "income" },
  
  // ===== TRANSFERTS =====
  { pattern: "virement (e|é)mis|virement.{0,20}(epargne|budget|revolut)", flags: "i", label: "Virement émis", category: "Finances", kind: "transfer" },
  { pattern: "virement en votre faveur.{0,30}(de monsieur|de madame)", flags: "i", label: "Virement reçu", category: "Finances", kind: "transfer" },
  
  // ===== LOGEMENT & CHARGES =====
  { pattern: "remboursement de pr[eê]t|echeance.{0,20}logement|habitat", flags: "i", label: "Crédit immobilier", category: "Logement & charges", kind: "expense" },
  { pattern: "electricite de france|\\bedf\\b|engie", flags: "i", label: "Électricité", category: "Logement & charges", kind: "expense" },
  { pattern: "orange.{0,20}(fibre|mobile|abonnement)|\\borange\\s+sa\\b", flags: "i", label: "Téléphone/Internet", category: "Logement & charges", kind: "expense" },
  { pattern: "\\bsosh\\b|\\bsfr\\b|\\bbouygues\\b|free\\s+(mobile|telecom)", flags: "i", label: "Téléphone/Internet", category: "Logement & charges", kind: "expense" },
  { pattern: "suez.{0,20}(eau|france)|eau\\s+france|veolia|saur", flags: "i", label: "Eau", category: "Logement & charges", kind: "expense" },
  { pattern: "loyer|bailleur|hlm|opac", flags: "i", label: "Loyer", category: "Logement & charges", kind: "expense" },
  { pattern: "cotisation.{0,20}offre\\s+premium|pacifica", flags: "i", label: "Frais bancaires", category: "Logement & charges", kind: "expense" },
  
  // ===== ALIMENTATION =====
  { pattern: "carrefour|leclerc|auchan|lidl|aldi|intermarche|super\\s*u|casino|monoprix|franprix|picard|biocoop", flags: "i", label: "Courses", category: "Alimentation", kind: "expense" },
  { pattern: "boulangerie|patisserie|pelletier|paintisserie|boulange", flags: "i", label: "Boulangerie", category: "Alimentation", kind: "expense" },
  { pattern: "sodexo|api\\s+restauration|api\\s+\\d+", flags: "i", label: "Cantine", category: "Alimentation", kind: "expense" },
  { pattern: "sushi|ajisen|restaurant|mcdo|mcdonald|burger\\s*king|kfc|subway|domino|pizza|bistro|rubeo|tripletta|tasty\\s*ninja", flags: "i", label: "Restaurant", category: "Alimentation", kind: "expense" },
  { pattern: "bio\\s+solution", flags: "i", label: "Bio", category: "Alimentation", kind: "expense" },
  
  // ===== TRANSPORT =====
  { pattern: "garage|auto\\s+center|speedy|norauto|feu\\s+vert|midas", flags: "i", label: "Garage", category: "Transport", kind: "expense" },
  { pattern: "autoroutes|vinci\\s+autoroutes|sanef|aprr|peage", flags: "i", label: "Péage", category: "Transport", kind: "expense" },
  { pattern: "sncf|ratp|navigo|velib|autolib|uber|bolt|taxi|blablacar", flags: "i", label: "Transport", category: "Transport", kind: "expense" },
  { pattern: "total\\s*energies|totalenergies|shell|\\bbp\\b|esso|station\\s+service|carburant|essence|gasoil", flags: "i", label: "Carburant", category: "Transport", kind: "expense" },
  { pattern: "maaf.{0,20}assurance|assurance.{0,20}(auto|voiture)", flags: "i", label: "Assurance auto", category: "Transport", kind: "expense" },
  { pattern: "parking|stationnement", flags: "i", label: "Parking", category: "Transport", kind: "expense" },
  
  // ===== SANTÉ & ANIMAUX =====
  { pattern: "pharmacie|parapharmacie", flags: "i", label: "Pharmacie", category: "Santé & animaux", kind: "expense" },
  { pattern: "docteur|cabinet\\s+medical|doctolib|medecin|\\bokba\\b", flags: "i", label: "Médecin", category: "Santé & animaux", kind: "expense" },
  { pattern: "dentiste|orthodontiste", flags: "i", label: "Dentiste", category: "Santé & animaux", kind: "expense" },
  { pattern: "opticien|lunettes|lentilles|afflelou|krys|optical", flags: "i", label: "Optique", category: "Santé & animaux", kind: "expense" },
  { pattern: "veterinaire|saint\\s+fiacre|clinique\\s+animale", flags: "i", label: "Vétérinaire", category: "Santé & animaux", kind: "expense" },
  { pattern: "animalerie|jardiland|truffaut|animalis", flags: "i", label: "Animaux", category: "Santé & animaux", kind: "expense" },
  { pattern: "mutuelle|harmonie|alan|malakoff", flags: "i", label: "Mutuelle", category: "Santé & animaux", kind: "expense" },
  
  // ===== ACHATS & LOISIRS =====
  { pattern: "\\bamazon\\b|amz\\s+digital|audible", flags: "i", label: "Amazon", category: "Achats & loisirs", kind: "expense" },
  { pattern: "cdiscount|fnac|darty|boulanger|cultura|decathlon|ikea|leroy\\s*merlin|castorama|action|gifi|hema", flags: "i", label: "Achats", category: "Achats & loisirs", kind: "expense" },
  { pattern: "netflix|spotify|deezer|disney|canal\\+|prime\\s+video|youtube\\s+premium|apple\\s+music", flags: "i", label: "Streaming", category: "Achats & loisirs", kind: "expense" },
  { pattern: "ugc\\s+illimite|cinema|pathe|gaumont|mk2", flags: "i", label: "Cinéma", category: "Achats & loisirs", kind: "expense" },
  { pattern: "zalando|asos|h&m|zara|kiabi|la\\s+redoute|shein|vinted", flags: "i", label: "Vêtements", category: "Achats & loisirs", kind: "expense" },
  { pattern: "steam|playstation|xbox|nintendo|gaming", flags: "i", label: "Jeux vidéo", category: "Achats & loisirs", kind: "expense" },
  { pattern: "scaleway", flags: "i", label: "Online Server", category: "Achats & loisirs", kind: "expense" },
  
  // ===== PAYPAL (doit être après les catégories spécifiques) =====
  { pattern: "pay\\s*pal|paypal", flags: "i", label: "PayPal", category: "Achats & loisirs", kind: "expense" },
  
  // ===== EXCEPTIONNEL =====
  { pattern: "impot|tresor\\s+public|dgfip|taxe\\s+fonciere|taxe\\s+habitation", flags: "i", label: "Impôts", category: "Exceptionnel", kind: "exceptional" },
  { pattern: "amende|contravention|antai", flags: "i", label: "Amende", category: "Exceptionnel", kind: "exceptional" },
  
  // ===== FALLBACK =====
  { pattern: "retrait\\s+dab|retrait\\s+carte|distributeur", flags: "i", label: "Retrait DAB", category: "À classer", kind: "expense" },
];

export interface LabelRule {
  pattern: string;
  flags?: string;
  label: string;
  category: string;
  kind?: "income" | "expense" | "exceptional" | "transfer";
}

