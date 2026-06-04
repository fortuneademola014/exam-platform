import { useState } from "react";
import { mockCandidates, mockSeries, mockGrades, getSeriesById } from "../data/mockData";

function ManageGrades() {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [grades, setGrades] = useState({});

  const handleCandidateSelect = (candidate) => {
    setSelectedCandidate(candidate);
    const series = getSeriesById(candidate.seriesId);
    const existingGrades = {};
    mockGrades.forEach(g => {
      if (g.candidateId === candidate.id) {
        existingGrades[g.subjectName] = g.grade;
      }
    });
    setGrades(existingGrades);
  };

  const handleGradeChange = (subjectName, value) => {
    setGrades({ ...grades, [subjectName]: value });
  };

  const handleSaveGrades = () => {
    alert("Notes enregistrées ! (simulation)");
    console.log("Notes pour", selectedCandidate?.firstName, grades);
  };

  return (
    <div style={styles.container}>
      <h1>📝 Saisie des notes</h1>
      
      <div style={styles.section}>
        <h3>Sélectionner un candidat</h3>
        <select onChange={(e) => {
          const candidate = mockCandidates.find(c => c.id === parseInt(e.target.value));
          handleCandidateSelect(candidate);
        }} style={styles.select}>
          <option value="">-- Choisir un candidat --</option>
          {mockCandidates.map(c => (
            <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.tableNumber})</option>
          ))}
        </select>
      </div>

      {selectedCandidate && (
        <div style={styles.section}>
          <h3>Candidat : {selectedCandidate.firstName} {selectedCandidate.lastName}</h3>
          <p>Série : {getSeriesById(selectedCandidate.seriesId)?.name}</p>
          
          <table style={styles.table}>
            <thead>
              <tr><th>Matière</th><th>Coefficient</th><th>Note (0-20)</th><th>Points pondérés</th></tr>
            </thead>
            <tbody>
              {getSeriesById(selectedCandidate.seriesId)?.subjects.map(subject => {
                const grade = grades[subject.name] || "";
                const weighted = grade ? parseFloat(grade) * subject.coeff : 0;
                return (
                  <tr key={subject.name}>
                    <td>{subject.name}</td>
                    <td>{subject.coeff}</td>
                    <td>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="20"
                        value={grade}
                        onChange={(e) => handleGradeChange(subject.name, e.target.value)}
                        style={styles.gradeInput}
                      />
                    </td>
                    <td>{weighted.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          <button onClick={handleSaveGrades} style={styles.saveBtn}>💾 Enregistrer les notes</button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: "20px" },
  section: { background: "white", padding: "20px", borderRadius: "8px", marginBottom: "20px" },
  select: { padding: "10px", width: "100%", marginTop: "10px" },
  table: { width: "100%", borderCollapse: "collapse", marginTop: "20px" },
  gradeInput: { width: "80px", padding: "5px", textAlign: "center" },
  saveBtn: { padding: "10px 20px", background: "#007bff", color: "white", border: "none", borderRadius: "4px", cursor: "pointer", marginTop: "20px" }
};

export default ManageGrades;