// FAUSSES DONNÉES - Version avec Admin + Jury + Écoles

// ============ UTILISATEURS ============
export const mockUsers = [
  // ADMIN (1 compte)
  { id: 1, email: "admin@exam.com", password: "admin123", role: "admin", name: "Administrateur" },
  
  // JURYS (5 comptes)
  { id: 2, email: "jury1@exam.com", password: "jury123", role: "jury", name: "Jean Camara" },
  { id: 3, email: "jury2@exam.com", password: "jury123", role: "jury", name: "Marie Diallo" },
  { id: 4, email: "jury3@exam.com", password: "jury123", role: "jury", name: "Amadou Sow" },
  { id: 5, email: "jury4@exam.com", password: "jury123", role: "jury", name: "Fatou Ndiaye" },
  { id: 6, email: "jury5@exam.com", password: "jury123", role: "jury", name: "Ousmane Ba" },
  
  // ÉCOLES (2 comptes)
  { id: 7, email: "lycee1@test.com", password: "ecole123", role: "school", schoolName: "Lycée Moderne", isValidated: true },
  { id: 8, email: "lycee2@test.com", password: "ecole123", role: "school", schoolName: "Lycée Classique", isValidated: false },
];

// Pour la compatibilité avec l'existant
export const mockSchools = [
  { id: 7, name: "Lycée Moderne", email: "lycee1@test.com", isValidated: true },
  { id: 8, name: "Lycée Classique", email: "lycee2@test.com", isValidated: false },
];

// ============ SÉRIES ET MATIÈRES ============
export const mockSeries = [
  { id: 1, name: "Série A", code: "A", subjects: [
    { name: "Français", coeff: 4 },
    { name: "Anglais", coeff: 3 },
    { name: "Histoire-Géo", coeff: 3 },
    { name: "Philosophie", coeff: 3 },
  ]},
  { id: 2, name: "Série C", code: "C", subjects: [
    { name: "Mathématiques", coeff: 4 },
    { name: "Physique-Chimie", coeff: 3 },
    { name: "SVT", coeff: 2 },
    { name: "Anglais", coeff: 2 },
    { name: "Philosophie", coeff: 2 },
  ]},
  { id: 3, name: "Série D", code: "D", subjects: [
    { name: "Mathématiques", coeff: 3 },
    { name: "Anglais", coeff: 3 },
    { name: "Histoire-Géo", coeff: 3 },
    { name: "Économie", coeff: 3 },
  ]},
];

// ============ CANDIDATS ============
export const mockCandidates = [
  { id: 1, firstName: "Jean", lastName: "Dupont", birthDate: "2005-03-15", tableNumber: "2025-C-001", seriesId: 2, schoolId: 7 },
  { id: 2, firstName: "Marie", lastName: "Camara", birthDate: "2005-07-22", tableNumber: "2025-C-002", seriesId: 2, schoolId: 7 },
  { id: 3, firstName: "Amadou", lastName: "Diallo", birthDate: "2004-12-10", tableNumber: "2025-A-001", seriesId: 1, schoolId: 7 },
];

// ============ SESSIONS ============
export const mockExamSessions = [
  { id: 1, name: "BAC 2025 - Session de Juin", startDate: "2025-06-10", endDate: "2025-06-30", isActive: true },
];

// ============ NOTES (vides au début) ============
export let mockGrades = [
  // Initialement vide - le jury va saisir
];

// ============ FONCTIONS UTILITAIRES ============
export function getSeriesById(id) {
  return mockSeries.find(s => s.id === id);
}

export function getCandidatesBySchool(schoolId) {
  return mockCandidates.filter(c => c.schoolId === schoolId);
}

export function getGradesByCandidate(candidateId) {
  return mockGrades.filter(g => g.candidateId === candidateId);
}

export function getJuryById(id) {
  return mockUsers.find(u => u.role === "jury" && u.id === id);
}

export function getAllJuries() {
  return mockUsers.filter(u => u.role === "jury");
}