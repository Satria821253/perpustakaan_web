import { useState, useEffect } from "react";
import { statsData, staffData, activityLogs, transactionData } from "../constants/dashboardData";

export function useDashboardAdmin() {
  const [loading, setLoading] = useState(true);
  const [currentStats, setCurrentStats] = useState(statsData);
  const [currentTransactions, setCurrentTransactions] = useState(transactionData);
  const [currentStaff, setCurrentStaff] = useState(staffData);
  const [currentLogs, setCurrentLogs] = useState(activityLogs);
  const [fineSummary, setFineSummary] = useState({
    persentaseLunas: 0, dendaLunas: 0, dendaBelumLunas: 0,
    kasusBelumlLunas: 0, totalPemasukan: 0
  });
  const [memberStats, setMemberStats] = useState({
    totalAnggota: 0, anggotaBulanIni: 0, sedangMeminjam: 0,
    memilikiDenda: 0, registrasiMingguIni: 0
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => { fetchAllData(); }, []);

  const fetchAllData = async () => {
    try {
      const [statsRes, transactionsRes, staffRes, logsRes, fineRes, memberRes, chartRes] = await Promise.allSettled([
        fetch('http://localhost:5000/api/dashboard/stats').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/recent-transactions').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/staff-activity').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/activity-logs').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/fine-summary').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/member-stats').then(r => r.json()),
        fetch('http://localhost:5000/api/dashboard/chart-data').then(r => r.json())
      ]);
      
      if (statsRes.status === 'fulfilled') setCurrentStats(statsRes.value);
      if (transactionsRes.status === 'fulfilled') setCurrentTransactions(transactionsRes.value);
      if (staffRes.status === 'fulfilled') setCurrentStaff(staffRes.value);
      if (logsRes.status === 'fulfilled') setCurrentLogs(logsRes.value);
      if (fineRes.status === 'fulfilled') setFineSummary(fineRes.value);
      if (memberRes.status === 'fulfilled') setMemberStats(memberRes.value);
      if (chartRes.status === 'fulfilled') setChartData(chartRes.value);
    } catch (error) {
      console.log('Using fallback data:', error);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading, currentStats, currentTransactions, currentStaff, currentLogs,
    fineSummary, memberStats, chartData
  };
}
