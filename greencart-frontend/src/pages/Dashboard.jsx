import React, { useEffect, useState } from 'react'
import API from '../api'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = ['#4CAF50', '#F44336'] 

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-300 rounded shadow-md">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-sm">Deliveries: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const formatCurrency = (value) => {
  return `₹${new Intl.NumberFormat('en-IN').format(value)}`
}

export default function Dashboard(){
  const [kpi, setKpi] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    fetchKPIs()
  },[])

  async function fetchKPIs(){
    try{
      const res = await API.get('/simulate/latest')
      if (res.status !== 200) {
        throw new Error('Failed to fetch KPIs')
      }
      setKpi(res.data)
      setLoading(false)
    }catch(err){ 
      console.error(err) 
      setError('Could not load simulation data. Please run a simulation first.')
      setLoading(false)
    }
  }

  if (loading) return <div className="text-center py-10 text-lg">Loading KPIs...</div>
  if (error) return <div className="text-center py-10 text-red-500 font-semibold">{error}</div>
  if (!kpi) return null;

  const pieData = [
    { name: 'On Time', value: kpi.onTimeDeliveries },
    { name: 'Late', value: kpi.totalDeliveries - kpi.onTimeDeliveries }
  ]

  const fuelData = kpi.fuelCostByTraffic || []

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
          <h3 className="text-lg font-medium text-gray-500">Total Profit</h3>
          <div className="text-4xl font-extrabold text-green-600 mt-2">{formatCurrency(kpi.totalProfit)}</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
          <h3 className="text-lg font-medium text-gray-500">Efficiency</h3>
          <div className="text-4xl font-extrabold text-blue-600 mt-2">{kpi.efficiency.toFixed(2)}%</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-lg flex flex-col items-center justify-center">
          <h3 className="text-lg font-medium text-gray-500">Deliveries</h3>
          <div className="text-2xl font-bold mt-2">
            <span className="text-green-500">{kpi.onTimeDeliveries}</span> on time / <span className="text-gray-500">{kpi.totalDeliveries}</span> total
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-lg h-96">
          <h4 className="text-lg font-semibold mb-4 text-gray-800">On-time vs Late Deliveries</h4>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-lg h-96">
          <h4 className="text-lg font-semibold mb-4 text-gray-800">Fuel Cost Breakdown by Traffic</h4>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={fuelData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <XAxis dataKey="traffic" />
              <YAxis tickFormatter={(value) => `₹${value}`} />
              <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
              <Bar dataKey="amount" fill="#8884d8" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}