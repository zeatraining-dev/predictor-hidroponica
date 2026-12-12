// Etiquetas y grupos para las mediciones que expone GET /features.
// Cualquier variable nueva del modelo que no esté aquí aparece en "Otras".
export const ETIQUETAS = {
  etapa_cultivo: 'Etapa del cultivo',
  variedad: 'Variedad',
  dias_cultivo: 'Días de cultivo',
  ph: 'pH actual',
  ec: 'EC actual (mS/cm)',
  temp_agua: 'Temperatura del agua (°C)',
  temp_ambiente: 'Temperatura ambiente (°C)',
  humedad: 'Humedad (%)',
  distancia_agua_cm: 'Distancia al agua (cm)',
  nivel_cm: 'Nivel del agua (cm)',
  nivel_porcentaje: 'Nivel del agua (%)',
  bomba_estado: 'Bomba encendida',
  ph_media_30min: 'pH promedio 30 min',
  ec_media_30min: 'EC promedio 30 min',
  temp_agua_media_30min: 'Temp. agua promedio 30 min',
  temp_ambiente_media_30min: 'Temp. ambiente promedio 30 min',
  humedad_media_30min: 'Humedad promedio 30 min',
  ph_tendencia_10min: 'Tendencia pH 10 min',
  ec_tendencia_10min: 'Tendencia EC 10 min',
  temp_agua_tendencia_10min: 'Tendencia temp. agua 10 min',
  minutos_bomba_30min: 'Minutos de bomba (30 min)',
  hora_sin: 'Hora (seno)',
  hora_cos: 'Hora (coseno)',
  dia_semana: 'Día de la semana (0-6)',
}

export const GRUPOS = [
  { titulo: 'Cultivo', campos: ['etapa_cultivo', 'variedad', 'dias_cultivo'] },
  {
    titulo: 'Lecturas actuales',
    campos: ['ph', 'ec', 'temp_agua', 'temp_ambiente', 'humedad', 'distancia_agua_cm', 'nivel_cm', 'nivel_porcentaje', 'bomba_estado'],
  },
  {
    titulo: 'Promedios de los últimos 30 min',
    campos: ['ph_media_30min', 'ec_media_30min', 'temp_agua_media_30min', 'temp_ambiente_media_30min', 'humedad_media_30min', 'minutos_bomba_30min'],
  },
  { titulo: 'Tendencias de los últimos 10 min', campos: ['ph_tendencia_10min', 'ec_tendencia_10min', 'temp_agua_tendencia_10min'] },
  { titulo: 'Tiempo', campos: ['hora_sin', 'hora_cos', 'dia_semana'] },
]

export const BOOLEANOS = ['bomba_estado']
