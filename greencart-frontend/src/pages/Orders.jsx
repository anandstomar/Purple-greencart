import React, { useEffect, useState } from 'react'
import API from '../api'

export default function Orders(){
  const [list, setList] = useState([])
  const [form, setForm] = useState({ order_id:'', value_rs:0, route_id:'', delivery_time:'01:00' })
  useEffect(()=>{ fetchList() },[])
  async function fetchList(){ const res = await API.get('/orders'); setList(res.data) }
  async function save(e){ e.preventDefault(); await API.post('/orders', form); setForm({order_id:'',value_rs:0,route_id:'',delivery_time:'01:00'}); fetchList() }
  async function remove(id){ if(!confirm('Delete?')) return; await API.delete('/orders/'+id); fetchList() }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Add New Order</h3>
        <form onSubmit={save} className="space-y-4">
          <input required value={form.order_id} onChange={e=>setForm({...form,order_id:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Order ID" />
          <input required type="number" value={form.value_rs} onChange={e=>setForm({...form,value_rs:parseFloat(e.target.value)})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Value (₹)" />
          <input required value={form.route_id} onChange={e=>setForm({...form,route_id:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Route ID" />
          <input type="time" value={form.delivery_time} onChange={e=>setForm({...form,delivery_time:e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition duration-300">Add Order</button>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h3 className="text-xl font-semibold mb-4 text-gray-800">Orders List</h3>
        <ul className="space-y-4">
          {list.map(o=> (
            <li key={o._id} className="flex justify-between items-center bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="grid gap-1">
                <div className="font-bold text-lg text-gray-900">Order {o.order_id} — ₹{o.value_rs}</div>
                <div className="text-sm text-gray-600">Route <span className="font-medium">{o.route_id}</span> • ETA <span className="font-medium">{o.delivery_time}</span></div>
              </div>
              <button onClick={()=>remove(o._id)} className="text-red-500 hover:text-red-700 font-medium transition duration-300">Delete</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}