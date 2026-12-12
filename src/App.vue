<script setup>
import { ref, computed, onMounted } from 'vue'
import { ETIQUETAS, GRUPOS, BOOLEANOS } from './campos.js'

const API_URL = (import.meta.env.VITE_API_URL || 'https://hidroponica.onrender.com').replace(/\/$/, '')

const cultivos = ref(['lechuga', 'cilantro', 'espinaca', 'perejil'])
const cultivo = ref('lechuga')
const resultado = ref(null)
const cargando = ref(false)
const lento = ref(false)
const error = ref('')

// Mediciones
const features = ref([])
const defaults = ref({})
const valores = ref({})
const usarMediciones = ref(false)
const errorFeatures = ref('')

const NIVELES = {
  '0': { texto: 'Óptimo', clase: 'ok' },
  '1': { texto: 'Advertencia', clase: 'advertencia' },
  '2': { texto: 'Crítico', clase: 'critico' },
}
const nivel = computed(() => {
  const c = String(resultado.value?.clasificacion ?? '').trim()
  return NIVELES[c] ?? { texto: c, clase: 'advertencia' }
})

const grupos = computed(() => {
  const disponibles = new Set(features.value)
  const usados = new Set()
  const lista = GRUPOS.map((g) => {
    const campos = g.campos.filter((c) => disponibles.has(c))
    campos.forEach((c) => usados.add(c))
    return { titulo: g.titulo, campos }
  }).filter((g) => g.campos.length)
  const otras = features.value.filter((f) => !usados.has(f))
  if (otras.length) lista.push({ titulo: 'Otras', campos: otras })
  return lista
})

const esNumero = (campo) => typeof defaults.value[campo] === 'number'
const etiqueta = (campo) => ETIQUETAS[campo] ?? campo

function redondear(v) {
  return typeof v === 'number' ? Number(v.toFixed(4)) : v
}

function restablecer() {
  const v = {}
  for (const f of features.value) v[f] = redondear(defaults.value[f])
  valores.value = v
}

// Solo se envían las mediciones que el usuario cambió respecto a la referencia.
const modificadas = computed(() => {
  const m = {}
  for (const f of features.value) {
    const v = valores.value[f]
    if (v === '' || v === null || v === undefined) continue
    if (v !== redondear(defaults.value[f])) m[f] = esNumero(f) ? Number(v) : v
  }
  return m
})

async function cargarFeatures() {
  try {
    const res = await fetch(`${API_URL}/features`)
    if (!res.ok) throw new Error(`Error ${res.status}`)
    const data = await res.json()
    if (Array.isArray(data.cultivos) && data.cultivos.length) cultivos.value = data.cultivos
    features.value = data.features ?? []
    defaults.value = data.defaults ?? {}
    restablecer()
  } catch {
    errorFeatures.value = 'No se pudieron cargar las mediciones del modelo.'
  }
}

onMounted(cargarFeatures)

async function predecir() {
  cargando.value = true
  lento.value = false
  error.value = ''
  resultado.value = null
  const aviso = setTimeout(() => (lento.value = true), 5000)
  const cuerpo = { tipo_cultivo: cultivo.value }
  if (usarMediciones.value && Object.keys(modificadas.value).length) {
    cuerpo.mediciones = modificadas.value
  }
  try {
    const res = await fetch(`${API_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cuerpo),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      const detalle = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail ?? data)
      throw new Error(`Error ${res.status}: ${detalle}`)
    }
    resultado.value = data
  } catch (e) {
    error.value =
      e instanceof TypeError
        ? 'No se pudo conectar con la API. Revisa que esté en línea y que tenga CORS habilitado.'
        : e.message
  } finally {
    clearTimeout(aviso)
    lento.value = false
    cargando.value = false
  }
}
</script>

<template>
  <main class="contenedor">
    <header>
      <h1>🌱 Predictor hidropónico</h1>
      <p class="sub">Predicción de pH y EC de la solución nutritiva a 30 minutos</p>
    </header>

    <form class="tarjeta formulario" @submit.prevent="predecir">
      <label for="cultivo">Tipo de cultivo</label>
      <div class="fila">
        <select id="cultivo" v-model="cultivo" :disabled="cargando">
          <option v-for="c in cultivos" :key="c" :value="c">
            {{ c.charAt(0).toUpperCase() + c.slice(1) }}
          </option>
        </select>
        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Calculando…' : 'Predecir' }}
        </button>
      </div>

      <label class="interruptor" v-if="features.length">
        <input type="checkbox" v-model="usarMediciones" :disabled="cargando" />
        Usar mis propias mediciones
      </label>
      <p v-if="errorFeatures" class="aviso">{{ errorFeatures }}</p>

      <div v-if="usarMediciones" class="mediciones">
        <p class="ayuda">
          Los campos traen los valores de referencia del modelo. Cambia solo los que midas; únicamente se
          envían los que modifiques ({{ Object.keys(modificadas).length }} modificados).
          <button type="button" class="enlace" @click="restablecer">Restablecer</button>
        </p>
        <fieldset v-for="g in grupos" :key="g.titulo">
          <legend>{{ g.titulo }}</legend>
          <div class="campos">
            <label v-for="c in g.campos" :key="c" class="campo" :class="{ cambiado: c in modificadas }">
              <span>{{ etiqueta(c) }}</span>
              <select v-if="BOOLEANOS.includes(c)" v-model.number="valores[c]">
                <option :value="0">No</option>
                <option :value="1">Sí</option>
              </select>
              <input v-else-if="esNumero(c)" type="number" step="any" v-model.number="valores[c]" />
              <input v-else type="text" v-model.trim="valores[c]" />
            </label>
          </div>
        </fieldset>
      </div>

      <p v-if="lento" class="aviso">
        El servidor se está activando (puede tardar hasta un minuto la primera vez)…
      </p>
    </form>

    <p v-if="error" class="tarjeta error">{{ error }}</p>

    <section v-if="resultado" class="resultados">
      <div class="tarjeta clasificacion" :class="nivel.clase">
        <span class="etiqueta">Clasificación</span>
        <span class="valor">{{ nivel.texto }}</span>
        <span class="detalle">Cultivo: {{ resultado.tipo_cultivo }}</span>
      </div>

      <div class="rejilla">
        <div class="tarjeta">
          <span class="etiqueta">pH predicho</span>
          <span class="valor">{{ Number(resultado.ph_predicho_30min).toFixed(2) }}</span>
          <span class="detalle">en {{ resultado.horizonte_minutos }} min</span>
        </div>
        <div class="tarjeta">
          <span class="etiqueta">EC predicha</span>
          <span class="valor">{{ Number(resultado.ec_predicha_30min).toFixed(2) }}</span>
          <span class="detalle">mS/cm en {{ resultado.horizonte_minutos }} min</span>
        </div>
      </div>

      <p class="nota">Origen de las entradas: {{ resultado.tipo_entrada }}</p>
    </section>
  </main>
</template>
