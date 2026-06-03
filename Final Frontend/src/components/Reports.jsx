import { useEffect, useState } from 'react';
import API from '../services/api';

const Reports = () => {
  const [dailyReports, setDailyReports] = useState([]);
  const [monthlyReports, setMonthlyReports] = useState([]);
  const [activeTab, setActiveTab] = useState('daily'); // 👈 For tab switching

  useEffect(() => {
    fetchReports('daily', setDailyReports);
    fetchReports('monthly', setMonthlyReports);
  }, []);

  const fetchReports = async (type, setter) => {
    try {
      const token = localStorage.getItem('adminToken');
      const res = await API.get(`/orders/admin/reports/${type}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setter(res.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  const handleDownload = async (type, filename) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await API.get(
        `/orders/admin/reports/${type}/download/${filename}`,
        {
          responseType: 'blob',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading file:', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        Reports Dashboard
      </h2>

      {/* Tabs */}
      <div className="flex justify-center mb-6">
        <button
          className={`px-6 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-all duration-200 ${
            activeTab === 'daily'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
          onClick={() => setActiveTab('daily')}
        >
          Daily Reports
        </button>
        <button
          className={`px-6 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-all duration-200 ${
            activeTab === 'monthly'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
          onClick={() => setActiveTab('monthly')}
        >
          Monthly Reports
        </button>
      </div>

      {/* Report Tables */}
      <div className="bg-white rounded-lg shadow-md p-4 overflow-x-auto">
        {activeTab === 'daily' && (
          <>
            <h3 className="text-lg font-semibold mb-3 text-gray-700">
              Daily Reports
            </h3>
            <table className="min-w-full border border-gray-200 text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-2 text-left">Date</th>
                  <th className="border px-4 py-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {dailyReports.length > 0 ? (
                  dailyReports.map((r) => (
                    <tr
                      key={r.name}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="border px-4 py-2">{r.date}</td>
                      <td className="border px-4 py-2">
                        <button
                          onClick={() => handleDownload('daily', r.name)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="2"
                      className="text-center py-4 text-gray-500 italic"
                    >
                      No daily reports available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        )}

        {activeTab === 'monthly' && (
          <>
            <h3 className="text-lg font-semibold mb-3 text-gray-700">
              Monthly Reports
            </h3>
            <table className="min-w-full border border-gray-200 text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-2 text-left">Month</th>
                  <th className="border px-4 py-2 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {monthlyReports.length > 0 ? (
                  monthlyReports.map((r) => (
                    <tr
                      key={r.name}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="border px-4 py-2">{r.date}</td>
                      <td className="border px-4 py-2">
                        <button
                          onClick={() => handleDownload('monthly', r.name)}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="2"
                      className="text-center py-4 text-gray-500 italic"
                    >
                      No monthly reports available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
};

export default Reports;
