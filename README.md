# Predictor hidropónico (Vue 3 + Vite)

Frontend que envía `{"tipo_cultivo": "..."}` a `POST /predict` de la API en Render y muestra la predicción.

## Local
```bash
npm install
npm run dev
```

## Vercel
1. Importa este repositorio en vercel.com (Framework: Vite, se detecta solo).
2. Opcional: variable de entorno `VITE_API_URL` = `https://hidroponica.onrender.com`.
3. Deploy.
