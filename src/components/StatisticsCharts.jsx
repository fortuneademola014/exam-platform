import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import styled from 'styled-components';

const COLORS = ['#28a745', '#dc3545', '#ffc107'];
function StatisticsCharts({ stats }) {
  const decisionData = [{ name: 'Admis', value: stats.admis || 0 }, { name: 'Non admis', value: stats.nonAdmis || 0 }];
  return (
    <ChartContainer>
      <ChartCard><h3>📊 Résultats par série</h3><ResponsiveContainer width="100%" height={300}><BarChart data={stats.seriesStats || []}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="admis" fill="#28a745" name="Admis" /><Bar dataKey="nonAdmis" fill="#dc3545" name="Non admis" /></BarChart></ResponsiveContainer></ChartCard>
      <ChartCard><h3>🥧 Taux de réussite global</h3><ResponsiveContainer width="100%" height={300}><PieChart><Pie data={decisionData} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`} outerRadius={100} dataKey="value"><Cell fill="#28a745" /><Cell fill="#dc3545" /></Pie><Tooltip /></PieChart></ResponsiveContainer></ChartCard>
    </ChartContainer>
  );
}
const ChartContainer = styled.div` display: grid; grid-template-columns: repeat(auto-fit, minmax(400px,1fr)); gap:20px; margin-bottom:30px; `;
const ChartCard = styled.div` background: white; border-radius:20px; padding:20px; `;
export default StatisticsCharts;