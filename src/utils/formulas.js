

// Valores Z de la distribución normal estándar para los niveles de confianza más usados.

export const Z_VALUES = {
  0.90: 1.645,
  0.95: 1.96,
  0.99: 2.576
};

/**
 * Calcula el tamaño de muestra para estimar una MEDIA.
 * @param {number} z - Valor Z correspondiente al nivel de confianza.
 * @param {number} sigma - Desviación estándar de la población (o estimada).
 * @param {number} error - Error máximo admisible (E).
 * @returns {object} Objeto con n calculado y n redondeado.
 */
export const calcularParaMedia = (z, sigma, error) => {
  
  if (!error || error === 0) return { n: 0, n_redondeado: 0 };
  
  // Fórmula: n = ((Z * sigma) / E)^2
  const n = Math.pow((z * sigma) / error, 2);
  
  return {
    n: n,
    n_redondeado: Math.ceil(n) // SIEMPRE redondear hacia arriba en muestreo 
  };
};

/**
 * Calcula el tamaño de muestra para estimar una PROPORCIÓN.
 * @param {number} z - Valor Z.
 * @param {number} p - Proporción estimada (0.5 si se desconoce).
 * @param {number} error - Error máximo  (E).
 * @returns {object} Objeto con n calculado y n redondeado.
 */
export const calcularParaProporcion = (z, p, error) => {
  if (!error || error === 0) return { n: 0, n_redondeado: 0 };

  // Si p no se define, usamos 0.5 (p * q = 0.25) que es el caso de máxima varianza
  const p_val = (p === "" || p === null) ? 0.5 : parseFloat(p);
  const q_val = 1 - p_val;

  // Fórmula: n = (Z^2 * p * q) / E^2
  const n = (Math.pow(z, 2) * p_val * q_val) / Math.pow(error, 2);

  return {
    n: n,
    n_redondeado: Math.ceil(n)
  };
};




/**
 * Calcula la Desviación Estándar Muestral (s) de un conjunto de datos
 */
export const calcularEstadisticasPiloto = (datos) => {
  const n = datos.length;
  if (n < 2) return { media: 0, desviacion: 0 };

  // 1. Calcular Media
  const suma = datos.reduce((acc, val) => acc + val, 0);
  const media = suma / n;

  // 2. Calcular Varianza 
  const sumaDiferenciasCuadradas = datos.reduce((acc, val) => {
    return acc + Math.pow(val - media, 2);
  }, 0);
  
  // Usamos (n-1) porque es una muestra piloto 
  const varianza = sumaDiferenciasCuadradas / (n - 1);

  return {
    media: media,
    desviacion: Math.sqrt(varianza)
  };
};

/* Calcula la Proporción (p) de éxitos en un dataset piloto.
 */
export const calcularProporcionPiloto = (datos) => {
    const n = datos.length;
    if (n === 0) return 0;
    
    // Asumimos que los datos son 1 (éxito) y 0 (fracaso)
    const exitos = datos.filter(d => d === 1).length;
    return exitos / n;
};