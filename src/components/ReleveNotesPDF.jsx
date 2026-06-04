import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
const styles = StyleSheet.create({
  page: { padding: 40 },
  title: { fontSize: 24, marginBottom: 20, textAlign: "center", fontWeight: "bold" },
  gradeRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  average: { fontSize: 16, fontWeight: "bold", color: "#28a745", textAlign: "center", marginTop: 20 }
});
function ReleveNotesPDF({ candidate }) {
  return (
    <Document><Page size="A4" style={styles.page}>
      <Text style={styles.title}>RELEVÉ DE NOTES</Text>
      <Text>Candidat : {candidate?.first_name} {candidate?.last_name}</Text>
      <Text>Numéro table : {candidate?.table_number}</Text>
      <Text>Moyenne : {candidate?.average}/20</Text>
      <Text>Décision : {candidate?.decision}</Text>
    </Page></Document>
  );
}
export default ReleveNotesPDF;