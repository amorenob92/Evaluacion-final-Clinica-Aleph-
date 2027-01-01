import React, { useEffect, useState } from "react";
import { cargarTablero } from "./api.js";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, LineChart, Line, Legend
} from "recharts";

const PREVISIONES = [["", "Ambas"], ["Fonasa", "Fonasa"], ["Isapre", "Isapre"], ["Particular", "Particular"]];

export default function App() {
  const [prevision, setPrevision] = useState("");
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarTablero(prevision)
      .then(setDatos)
      .catch((e) => setError(e.message));
  }, [prevision]);

  if (error) return <div style={{padding:40}}>Error: {error}</div>;
  if (!datos) return <div style={{padding:40}}>Cargando...</div>;

  const { kpis, porEspecialidad, brecha, evolucion } = datos;

  return (
    <div style={{maxWidth:1100, margin:"0 auto", padding:20, fontFamily:"system-ui"}}>
      <h1>Clinica Aleph - P1 Esperas y brechas</h1>
      <p>Hay brechas de tiempo de espera entre previsiones y especialidades que merezcan intervencion?</p>

      <div style={{marginBottom:20}}>
        <label>Prevision: </label>
        <select value={prevision} onChange={e => setPrevision(e.target.value)}>
          {PREVISIONES.map(([val, label]) =>
            <option key={val} value={val}>{label}</option>
          )}
        </select>
      </div>

      <div style={{display:"flex", gap:16, marginBottom:30, flexWrap:"wrap"}}>
        <div style={{background:"#f1f5f9", padding:16, borderRadius:8, flex:1, minWidth:150}}>
          <div style={{color:"#64748b", fontSize:13}}>Total atenciones</div>
          <div style={{fontSize:28, fontWeight:700}}>{kpis.total_atenciones?.toLocaleString("es-CL")}</div>
        </div>
        <div style={{background:"#f1f5f9", padding:16, borderRadius:8, flex:1, minWidth:150}}>
          <div style={{color:"#64748b", fontSize:13}}>Espera promedio</div>
          <div style={{fontSize:28, fontWeight:700}}>{kpis.espera_promedio} min</div>
        </div>
        <div style={{background:"#f1f5f9", padding:16, borderRadius:8, flex:1, minWidth:150}}>
          <div style={{color:"#64748b", fontSize:13}}>Espera minima</div>
          <div style={{fontSize:28, fontWeight:700}}>{kpis.espera_minima} min</div>
        </div>
        <div style={{background:"#f1f5f9", padding:16, borderRadius:8, flex:1, minWidth:150}}>
          <div style={{color:"#64748b", fontSize:13}}>Espera maxima</div>
          <div style={{fontSize:28, fontWeight:700}}>{kpis.espera_maxima} min</div>
        </div>
      </div>

      <h2>Espera por especialidad</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={porEspecialidad} layout="vertical" margin={{left:120}}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="especialidad" type="category" width={110} />
          <Tooltip />
          <Bar dataKey="promedio_fonasa" fill="#2563eb" name="Fonasa" />
          <Bar dataKey="promedio_isapre" fill="#f59e0b" name="Isapre" />
          <Legend />
        </BarChart>
      </ResponsiveContainer>

      <h2>Brecha Fonasa vs Isapre</h2>
      <table style={{width:"100%", borderCollapse:"collapse", marginBottom:30}}>
        <thead>
          <tr style={{background:"#f1f5f9"}}>
            <th style={{padding:8, textAlign:"left"}}>Especialidad</th>
            <th style={{padding:8}}>Fonasa</th>
            <th style={{padding:8}}>Isapre</th>
            <th style={{padding:8}}>Brecha (min)</th>
          </tr>
        </thead>
        <tbody>
          {brecha.map(row => (
            <tr key={row.especialidad} style={{borderBottom:"1px solid #e2e8f0"}}>
              <td style={{padding:8}}>{row.especialidad}</td>
              <td style={{padding:8, textAlign:"center"}}>{row.fonasa}</td>
              <td style={{padding:8, textAlign:"center"}}>{row.isapre}</td>
              <td style={{padding:8, textAlign:"center", color: row.brecha_min > 0 ? "#dc2626" : "#16a34a", fontWeight:600}}>
                {row.brecha_min > 0 ? "+" : ""}{row.brecha_min}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Evolucion mensual de espera</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={evolucion}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="mes" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="espera_promedio" stroke="#2563eb" name="Espera promedio" />
          <Legend />
        </LineChart>
      </ResponsiveContainer>

      <h2>Conclusion P1</h2>
      <p>No se encontraron brechas entre previsiones que justifiquen una intervencion diferenciada. La espera depende mas de la especialidad que del tipo de prevision. Traumatologia es la unica donde Fonasa espera mas (+5 min), mientras que en Cardiovascular y Oftalmologia es Isapre quien espera mas.</p>
    </div>
  );
}
