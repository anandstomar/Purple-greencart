import React, { useEffect, useState } from 'react'
import API from '../api'

export default function RoutesPage(){
  const [list, setList] = useState([])
  const [form, setForm] = useState({ route_id:'', distance_km:0, traffic_level:'Low', base_time_min:0 })
  useEffect(()=>{ fetchList() },[])
  async function fetchList(){ const res = await API.get('/routes'); setList(res.data) }
  async function save(e){ e.preventDefault(); await API.post('/routes', form); setForm({route_id:'',distance_km:0,traffic_level:'Low',base_time_min:0}); fetchList() }
  async function remove(id){ if(!confirm('Delete?')) return; await API.delete('/routes/'+id); fetchList() }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Add New Route</h3>
        <form onSubmit={save} className="space-y-4">
          <input required value={form.route_id} onChange={e=>setForm({...form,route_id:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Route ID (unique)" />
          <input required type="number" value={form.distance_km} onChange={e=>setForm({...form,distance_km:parseFloat(e.target.value)})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Distance km" />
          <select value={form.traffic_level} onChange={e=>setForm({...form,traffic_level:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <input required type="number" value={form.base_time_min} onChange={e=>setForm({...form,base_time_min:parseInt(e.target.value)})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Base time (min)" />
          <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition duration-300">Add Route</button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Routes List</h3>
        <ul className="space-y-4">
          {list.map(r=> (
            <li key={r._id} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="grid gap-1">
                <div className="font-bold text-lg text-gray-900">Route {r.route_id}</div>
                <div className="text-sm text-gray-600">
                  <span className="font-medium">{r.distance_km} km</span> • <span className="font-medium">{r.traffic_level}</span> • <span className="font-medium">{r.base_time_min} min</span>
                </div>
              </div>
              <button onClick={()=>remove(r._id)} className="text-red-500 hover:text-red-700 font-medium transition duration-300">Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}