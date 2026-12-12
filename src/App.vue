<script setup>
import { ref, computed } from 'vue'

const API_URL = (import.meta.env.VITE_API_URL || 'https://hidroponica.onrender.com').replace(/\/$/, '')
const cultivos = ['lechuga', 'cilantro', 'espinaca', 'perejil']

const cultivo = ref('lechuga')
const resultado = ref(null)
const cargando = ref(false)
const lento = ref(false)
const error = ref('')

const NIVELES = {
  '0': { texto: 'Óptimo', clase: 'ok' },
  '1': { texto: 'Advertencia', clase: 'advertencia' },
  '2': { texto: 'Crítico', clase: 'critico' },
}
const nivel = computed(() => {
  const c = String(resultado.value?.clasificacion ?? '').trim()
  return NIVELES[c] ?? { texto: c, clase: 'advertencia' }
})

async function predecir() {
  cargando.value = true
  lento.value = false
  error.value = ''
  resultado.value = null
  const aviso = setTimeout(() => (lento.value = true), 5000)
  try {
    const res = await fetch(`${API_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo_cultivo: cultivo.value }),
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
