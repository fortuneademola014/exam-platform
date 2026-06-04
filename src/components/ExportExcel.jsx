import * as XLSX from 'xlsx';
import styled from 'styled-components';

function ExportExcel({ data, filename, buttonText }) {
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Resultats');
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };
  return <ExportButton onClick={exportToExcel}>📊 {buttonText || 'Exporter Excel'}</ExportButton>;
}
const ExportButton = styled.button`
  background: linear-gradient(45deg, #28a745 0%, #34ce57 100%);
  color: white; border: none; padding: 12px 24px; border-radius: 30px; font-weight: 600; cursor: pointer;
  &:hover { transform: scale(1.02); }
`;
export default ExportExcel;