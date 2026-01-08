import { useState, useEffect } from 'react';
import { 
  Z_VALUES, 
  calcularParaMedia, 
  calcularParaProporcion, 
  calcularEstadisticasPiloto, 
  calcularProporcionPiloto 
} from './utils/formulas';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function App() {
  // --- ESTADOS ---
  const [modo, setModo] = useState('media'); // 'media' o 'proporcion'
  const [confianza, setConfianza] = useState(0.95);
  const [error, setError] = useState('');
  
  // Inputs específicos
  const [sigma, setSigma] = useState('');      
  const [p, setP] = useState('');              
  
  // Estado para entrada de datos
  const [textoManual, setTextoManual] = useState('');
  
  // --- CORRECCIÓN: ESTADO PARA CONTROLAR LAS PESTAÑAS ---
  const [pestanaActiva, setPestanaActiva] = useState('manual'); // 'manual' o 'csv'

  // Resultados
  const [resultado, setResultado] = useState(null);
  const [datosGrafica, setDatosGrafica] = useState([]);

  // --- LÓGICA 1: CARGAR CSV ---
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      procesarDatosPiloto(text, 'csv');
    };
    reader.readAsText(file);
  };

  // --- LÓGICA 2: PROCESAR TEXTO MANUAL ---
  const handleManualProcess = () => {
    if (!textoManual.trim()) {
      alert("La caja de texto está vacía. Escribe o pega números primero.");
      return;
    }
    procesarDatosPiloto(textoManual, 'manual');
  };

  // --- FUNCIÓN CENTRAL DE PROCESAMIENTO ---
  const procesarDatosPiloto = (rawData, origen) => {
    // Separa por saltos de línea, comas, puntos y coma o espacios
    const lines = rawData.split(/[\n,;\s]+/).filter(l => l.trim() !== '');

    if (lines.length < 2) {
      alert("No hay suficientes datos. Se necesitan al menos 2 valores.");
      return;
    }

    // Convertir a números y filtrar basura
    let valores = lines.map(val => Number(val)).filter(v => !isNaN(v));

    if (valores.length < 2) {
      alert("No se encontraron números válidos. Revisa el formato.");
      return;
    }

    // Calcular según el modo
    if (modo === 'media') {
      const stats = calcularEstadisticasPiloto(valores);
      setSigma(stats.desviacion.toFixed(4));
      alert(` Datos procesados (${origen}): ${valores.length} registros.\nDesviación Estándar (s): ${stats.desviacion.toFixed(4)}`);
    } else {
      const prop = calcularProporcionPiloto(valores);
      setP(prop.toFixed(4));
      alert(` Datos procesados (${origen}): ${valores.length} registros.\nProporción (p): ${prop.toFixed(4)}`);
    }
  };

  // --- EFECTO: CALCULAR AUTOMÁTICAMENTE ---
  useEffect(() => {
    const z = Z_VALUES[confianza];
    const errorNum = parseFloat(error);
    let res = null;

    if (modo === 'media' && sigma && errorNum > 0) {
      res = calcularParaMedia(z, parseFloat(sigma), errorNum);
    } else if (modo === 'proporcion' && errorNum > 0) {
      res = calcularParaProporcion(z, p === '' ? null : p, errorNum);
    }
    setResultado(res);

    // Gráfica
    if (res) {
      const datos = [];
      const paso = errorNum / 5; 
      for (let i = 1; i <= 10; i++) {
        const e_sim = paso * i; 
        let n_sim = 0;
        if (modo === 'media') {
            n_sim = calcularParaMedia(z, parseFloat(sigma), e_sim).n_redondeado;
        } else {
            n_sim = calcularParaProporcion(z, p === '' ? null : p, e_sim).n_redondeado;
        }
        datos.push({ error: e_sim.toFixed(4), n: n_sim });
      }
      setDatosGrafica(datos);
    } else {
      setDatosGrafica([]);
    }
  }, [modo, confianza, error, sigma, p]);

  // --- RENDERIZADO ---
  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          
          <div className="card shadow mb-4">
            <div className="card-header bg-primary text-white text-center">
              <h2 className="mb-0">Calculadora de Muestreo</h2>
              <small>Probabilidad y Estadística - Opción 4</small>
            </div>
            
            <div className="card-body">
              {/* 1. SELECTOR DE MODO (Media vs Proporción) */}
              <div className="d-flex justify-content-center mb-4">
                <div className="btn-group w-100" role="group">
                  <button 
                    className={`btn ${modo === 'media' ? 'btn-dark' : 'btn-outline-dark'}`}
                    onClick={() => {setModo('media'); setResultado(null); setError(''); setSigma('');}}
                  >
                    Estimar MEDIA (Promedio)
                  </button>
                  <button 
                    className={`btn ${modo === 'proporcion' ? 'btn-dark' : 'btn-outline-dark'}`}
                    onClick={() => {setModo('proporcion'); setResultado(null); setError(''); setP('');}}
                  >
                    Estimar PROPORCIÓN (%)
                  </button>
                </div>
              </div>

              {/* 2. ZONA DE DATOS PILOTO (MANUAL / CSV) */}
              <div className="card bg-light mb-4 border-0">
                <div className="card-body">
                  <h6 className="fw-bold text-secondary mb-3">
                    <i className="bi bi-folder2-open"></i> Datos Piloto
                  </h6>
                  
                  {/* PESTAÑAS CONTROLADAS POR REACT */}
                  <ul className="nav nav-tabs">
                    <li className="nav-item">
                      <button 
                        className={`nav-link ${pestanaActiva === 'manual' ? 'active fw-bold' : ''}`} 
                        onClick={() => setPestanaActiva('manual')}
                      >
                        Entrada Manual
                      </button>
                    </li>
                    <li className="nav-item">
                      <button 
                        className={`nav-link ${pestanaActiva === 'csv' ? 'active fw-bold' : ''}`} 
                        onClick={() => setPestanaActiva('csv')}
                      >
                        Subir CSV
                      </button>
                    </li>
                  </ul>
                  
                  <div className="p-3 border border-top-0 bg-white">
                    {/* CONTENIDO CONDICIONAL SEGÚN LA PESTAÑA */}
                    {pestanaActiva === 'manual' && (
                      <div className="fade-in">
                        <label className="form-label small text-muted">Escribe o pega tus datos (separados por comas, espacios o enter):</label>
                        <textarea 
                            className="form-control mb-2" 
                            rows="3" 
                            placeholder="Ejemplo: 10, 15, 12, 14, 11..."
                            value={textoManual}
                            onChange={(e) => setTextoManual(e.target.value)}
                        ></textarea>
                        <button className="btn btn-sm btn-success w-100" onClick={handleManualProcess}>
                            Calcular Estadísticas desde Texto
                        </button>
                      </div>
                    )}
                    
                    {pestanaActiva === 'csv' && (
                      <div className="fade-in">
                        <label className="form-label small text-muted">Sube un archivo .csv:</label>
                        <input type="file" accept=".csv" className="form-control" onChange={handleFileUpload} />
                        <div className="form-text mt-2">El sistema detectará automáticamente si hay una sola columna o múltiples.</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 3. INPUTS MANUALES */}
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-bold">Nivel de Confianza</label>
                  <select className="form-select" value={confianza} onChange={(e) => setConfianza(parseFloat(e.target.value))}>
                    <option value={0.90}>90% (Z = 1.645)</option>
                    <option value={0.95}>95% (Z = 1.96)</option>
                    <option value={0.99}>99% (Z = 2.576)</option>
                  </select>
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-bold">Error Máximo (E)</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    placeholder={modo === 'media' ? "Ej. 10 unidades" : "Ej. 0.05 (5%)"}
                    value={error}
                    onChange={(e) => setError(e.target.value)}
                  />
                </div>

                {modo === 'media' ? (
                  <div className="col-12">
                    <label className="form-label fw-bold text-primary">Desviación Estándar (σ)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="Se llena sola al usar Datos Piloto"
                      value={sigma}
                      onChange={(e) => setSigma(e.target.value)}
                    />
                  </div>
                ) : (
                  <div className="col-12">
                    <label className="form-label fw-bold text-primary">Proporción Estimada (p)</label>
                    <input 
                      type="number" 
                      className="form-control" 
                      placeholder="0 a 1. Vacío = 0.5"
                      value={p}
                      onChange={(e) => setP(e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 4. RESULTADOS */}
          {resultado && (
            <div className="card border-success mb-4 text-center shadow-sm">
              <div className="card-body">
                <h4 className="text-success">Tamaño de Muestra Recomendado</h4>
                <h1 className="display-3 fw-bold my-3">{resultado.n_redondeado}</h1>
                <p className="mb-0 text-muted">Cálculo exacto: {resultado.n.toFixed(4)}</p>
                <hr />
                <div className="alert alert-light text-start small">
                  <strong>Nota:</strong> Resultado redondeado al entero superior (Math.ceil) para garantizar la confianza estadística mínima requerida.
                </div>
              </div>
            </div>
          )}

          {/* 5. GRÁFICA */}
          {datosGrafica.length > 0 && (
            <div className="card shadow-sm">
               <div className="card-body" style={{ height: 300 }}>
                 <h5 className="card-title text-center">Sensibilidad: n vs Error</h5>
                 <ResponsiveContainer width="100%" height="100%">
                   <LineChart data={datosGrafica}>
                     <CartesianGrid strokeDasharray="3 3" />
                     <XAxis dataKey="error" label={{ value: 'Margen de Error', position: 'insideBottom', offset: -5 }} />
                     <YAxis label={{ value: 'Tamaño (n)', angle: -90, position: 'insideLeft' }} />
                     <Tooltip />
                     <Line type="monotone" dataKey="n" stroke="#8884d8" strokeWidth={3} dot={false} />
                   </LineChart>
                 </ResponsiveContainer>
               </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;