import React, { useEffect, useState } from 'react'
import API from '../api'

export default function Drivers(){
  const [list, setList] = useState([])
  const [form, setForm] = useState({ name: '', shift_hours: 8, past_week_hours: '' })

  useEffect(()=>{ fetchList() },[])
  async function fetchList(){ const res = await API.get('/drivers'); setList(res.data) }
  async function save(e){ e.preventDefault(); await API.post('/drivers', form); setForm({name:'', shift_hours:8, past_week_hours:''}); fetchList() }
  async function remove(id){ if(!confirm('Delete?')) return; await API.delete('/drivers/'+id); fetchList() }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Add New Driver</h3>
        <form onSubmit={save} className="space-y-4">
          <input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Driver Name" />
          <input required type="number" value={form.shift_hours} onChange={e=>setForm({...form,shift_hours:parseInt(e.target.value)})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Shift Hours" />
          <input value={form.past_week_hours} onChange={e=>setForm({...form,past_week_hours:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Past Week Hours (e.g., 8|9|7)" />
          <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition duration-300">Add Driver</button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Drivers List</h3>
        <ul className="space-y-4">
          {list.map(d=> (
            <li key={d._id} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="grid gap-1">
                <div className="font-bold text-lg text-gray-900">{d.name}</div>
                <div className="text-sm text-gray-600">Shift: <span className="font-medium">{d.shift_hours}h</span></div>
                <div className="text-sm text-gray-600">Past Week: <span className="font-medium">{d.past_week_hours}</span></div>
              </div>
              <button onClick={()=>remove(d._id)} className="text-red-500 hover:text-red-700 font-medium transition duration-300">Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}