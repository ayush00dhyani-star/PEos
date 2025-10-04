import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function DCFCalculator() {
  const [companyName, setCompanyName] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [revenueYear1, setRevenueYear1] = useState('10000000');
  const [revenueYear2, setRevenueYear2] = useState('12000000');
  const [revenueYear3, setRevenueYear3] = useState('15000000');
  const [revenueYear4, setRevenueYear4] = useState('18000000');
  const [revenueYear5, setRevenueYear5] = useState('22000000');

  const [growthYear1, setGrowthYear1] = useState('20');
  const [growthYear2, setGrowthYear2] = useState('25');
  const [growthYear3, setGrowthYear3] = useState('20');
  const [growthYear4, setGrowthYear4] = useState('22');
  const [growthYear5, setGrowthYear5] = useState('15');

  const [ebitdaYear1, setEbitdaYear1] = useState('20');
  const [ebitdaYear2, setEbitdaYear2] = useState('22');
  const [ebitdaYear3, setEbitdaYear3] = useState('25');
  const [ebitdaYear4, setEbitdaYear4] = useState('27');
  const [ebitdaYear5, setEbitdaYear5] = useState('30');

  const [wacc, setWacc] = useState('10');
  const [terminalGrowth, setTerminalGrowth] = useState('2.5');
  const [taxRate, setTaxRate] = useState('25');
  const [capexPercent, setCapexPercent] = useState('3');
  const [nwcPercent, setNwcPercent] = useState('10');

  const validateInputs = (): boolean => {
    const waccValue = parseFloat(wacc);
    const terminalGrowthValue = parseFloat(terminalGrowth);

    if (waccValue <= terminalGrowthValue) {
      setError('WACC must be greater than Terminal Growth Rate to prevent division by zero or negative values');
      return false;
    }

    setError('');
    return true;
  };

  const buildRequestData = () => {
    return {
      company_name: companyName,
      revenue_projections: [
        parseFloat(revenueYear1),
        parseFloat(revenueYear2),
        parseFloat(revenueYear3),
        parseFloat(revenueYear4),
        parseFloat(revenueYear5)
      ],
      growth_rates: [
        parseFloat(growthYear1) / 100,
        parseFloat(growthYear2) / 100,
        parseFloat(growthYear3) / 100,
        parseFloat(growthYear4) / 100,
        parseFloat(growthYear5) / 100
      ],
      ebitda_margins: [
        parseFloat(ebitdaYear1) / 100,
        parseFloat(ebitdaYear2) / 100,
        parseFloat(ebitdaYear3) / 100,
        parseFloat(ebitdaYear4) / 100,
        parseFloat(ebitdaYear5) / 100
      ],
      wacc: parseFloat(wacc) / 100,
      terminal_growth: parseFloat(terminalGrowth) / 100,
      tax_rate: parseFloat(taxRate) / 100,
      capex_percent: parseFloat(capexPercent) / 100,
      nwc_percent: parseFloat(nwcPercent) / 100,
      years: 5
    };
  };

  const handleCalculate = async () => {
    if (!validateInputs()) {
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const requestData = buildRequestData();
      
      const response = await axios.post('/api/valuation/dcf', requestData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(response.data);
      setError('');
    } catch (error: any) {
      console.error('Error calculating DCF:', error);
      if (error.response?.data?.detail) {
        setError(error.response.data.detail);
      } else {
        setError('An error occurred while calculating DCF');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    if (!validateInputs()) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const requestData = buildRequestData();
      
      const response = await axios.post('/api/valuation/dcf/export', requestData, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${companyName}_DCF.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      console.error('Error exporting DCF:', error);
      if (error.response?.data?.detail) {
        setError(error.response.data.detail);
      } else {
        setError('An error occurred while exporting DCF');
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-blue-900 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">PE Command</h1>
          <div className="space-x-4">
            <Link to="/dashboard" className="hover:underline">Dashboard</Link>
            <Link to="/targets" className="hover:underline">Acquisition Targets</Link>
            <Link to="/portfolio" className="hover:underline">Portfolio</Link>
            <Link to="/dcf" className="hover:underline">DCF Calculator</Link>
          </div>
        </div>
      </nav>

      <div className="container mx-auto p-8">
        <h2 className="text-3xl font-bold mb-6">DCF Valuation Calculator</h2>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            <strong className="font-bold">Error: </strong>
            <span>{error}</span>
          </div>
        )}
        
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
              placeholder="Enter company name"
            />
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">Revenue Projections ($)</label>
            <div className="grid grid-cols-5 gap-3">
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 1</label>
                <input
                  type="number"
                  value={revenueYear1}
                  onChange={(e) => setRevenueYear1(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="10000000"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 2</label>
                <input
                  type="number"
                  value={revenueYear2}
                  onChange={(e) => setRevenueYear2(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="12000000"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 3</label>
                <input
                  type="number"
                  value={revenueYear3}
                  onChange={(e) => setRevenueYear3(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="15000000"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 4</label>
                <input
                  type="number"
                  value={revenueYear4}
                  onChange={(e) => setRevenueYear4(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="18000000"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 5</label>
                <input
                  type="number"
                  value={revenueYear5}
                  onChange={(e) => setRevenueYear5(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="22000000"
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">Growth Rates (%)</label>
            <div className="grid grid-cols-5 gap-3">
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 1</label>
                <input
                  type="number"
                  value={growthYear1}
                  onChange={(e) => setGrowthYear1(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="20"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 2</label>
                <input
                  type="number"
                  value={growthYear2}
                  onChange={(e) => setGrowthYear2(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="25"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 3</label>
                <input
                  type="number"
                  value={growthYear3}
                  onChange={(e) => setGrowthYear3(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="20"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 4</label>
                <input
                  type="number"
                  value={growthYear4}
                  onChange={(e) => setGrowthYear4(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="22"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 5</label>
                <input
                  type="number"
                  value={growthYear5}
                  onChange={(e) => setGrowthYear5(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="15"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 font-bold mb-2">EBITDA Margins (%)</label>
            <div className="grid grid-cols-5 gap-3">
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 1</label>
                <input
                  type="number"
                  value={ebitdaYear1}
                  onChange={(e) => setEbitdaYear1(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="20"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 2</label>
                <input
                  type="number"
                  value={ebitdaYear2}
                  onChange={(e) => setEbitdaYear2(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="22"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 3</label>
                <input
                  type="number"
                  value={ebitdaYear3}
                  onChange={(e) => setEbitdaYear3(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="25"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 4</label>
                <input
                  type="number"
                  value={ebitdaYear4}
                  onChange={(e) => setEbitdaYear4(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="27"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm mb-1">Year 5</label>
                <input
                  type="number"
                  value={ebitdaYear5}
                  onChange={(e) => setEbitdaYear5(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder="30"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-gray-700 font-bold mb-2">WACC (%)</label>
              <input
                type="number"
                value={wacc}
                onChange={(e) => setWacc(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="10"
                step="0.1"
              />
              <p className="text-sm text-gray-500 mt-1">Weighted Average Cost of Capital</p>
            </div>

            <div>
              <label className="block text-gray-700 font-bold mb-2">Terminal Growth Rate (%)</label>
              <input
                type="number"
                value={terminalGrowth}
                onChange={(e) => setTerminalGrowth(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg"
                placeholder="2.5"
                step="0.1"
              />
              <p className="text-sm text-gray-500 mt-1">Long-term growth rate (must be less than WACC)</p>
            </div>
          </div>

          <div className="border-t pt-4 mb-6">
            <h3 className="text-lg font-bold mb-3">Optional Parameters (with defaults)</h3>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <label className="block text-gray-700 mb-2">Tax Rate (%)</label>
                <input
                  type="number"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="25"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">CapEx (% of Revenue)</label>
                <input
                  type="number"
                  value={capexPercent}
                  onChange={(e) => setCapexPercent(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="3"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">NWC Change (% of Revenue)</label>
                <input
                  type="number"
                  value={nwcPercent}
                  onChange={(e) => setNwcPercent(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg"
                  placeholder="10"
                  step="0.1"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleCalculate}
            disabled={loading || !companyName}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Calculating...' : 'Calculate DCF'}
          </button>
        </div>

        {result && (
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-2xl font-bold">Valuation Results</h3>
              <button
                onClick={handleExport}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Export to Excel
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Enterprise Value</p>
                <p className="text-3xl font-bold text-blue-900">${result.enterprise_value}M</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-gray-600 text-sm">Terminal Value (PV)</p>
                <p className="text-3xl font-bold text-green-900">${result.pv_terminal_value}M</p>
              </div>
            </div>

            <h4 className="text-xl font-bold mb-3">Free Cash Flow Projections ($M)</h4>
            <div className="grid grid-cols-5 gap-3 mb-6">
              {result.fcf_projections.map((fcf: number, i: number) => (
                <div key={i} className="bg-gray-50 p-3 rounded text-center">
                  <p className="text-sm text-gray-600">Year {i+1}</p>
                  <p className="text-lg font-bold">${fcf}</p>
                </div>
              ))}
            </div>

            <h4 className="text-xl font-bold mb-3">Sensitivity Analysis ($M)</h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="border p-2 bg-gray-100">WACC \ Growth</th>
                    {result.growth_values.map((g: number, i: number) => (
                      <th key={i} className="border p-2 bg-gray-100">{g}%</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.wacc_values.map((w: number, i: number) => (
                    <tr key={i}>
                      <td className="border p-2 bg-gray-100 font-bold">{w}%</td>
                      {result.sensitivity_table[i].map((val: number, j: number) => (
                        <td key={j} className="border p-2 text-center">${val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DCFCalculator;
