import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
const styles = StyleSheet.create({
  page: { padding: 40 },
  title: { fontSize: 24, marginBottom: 30, textAlign: "center", fontWeight: "bold" },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderBottom: "1px solid #f0f0f0" },
  tableNumber: { fontSize: 22, fontWeight: "bold", color: "#d32f2f", textAlign: "center", marginTop: 30 }
});
function ConvocationPDF({ candidate, session, school }) {
  return (
    <Document><Page size="A4" style={styles.page}>
      <Text style={styles.title}>CONVOCATION À L'EXAMEN</Text>
      <Text>{school?.schoolName}</Text>
      <Text>Session : {session?.name}</Text>
      <View><Text>Candidat : {candidate?.first_name} {candidate?.last_name}</Text><Text>Date naissance : {candidate?.birth_date}</Text></View>
      <Text style={styles.tableNumber}>NUMÉRO DE TABLE : {candidate?.table_number}</Text>
    </Page></Document>
  );
}
export default ConvocationPDF;