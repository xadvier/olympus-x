# Project Olympus X — Web App v0.1.0

**Semper Melior**  
*La disciplina te forja. La excelencia te distingue.*

## Qué incluye
- Dashboard mobile-first.
- Week 0: Upper Calibration demo.
- Registro de peso, reps y RIR por set.
- Countdown automático según ejercicio.
- +15 / +30 / +60 segundos y READY NOW.
- Journal de energía, recuperación, dolor y notas.
- Check-ins de peso, cintura y hombros.
- Persistencia local (LocalStorage).
- PWA manifest + service worker para instalación como web app cuando se aloja por HTTPS.

## Prueba local rápida
Sirve esta carpeta con cualquier servidor estático. Ejemplo con Python:

```bash
python3 -m http.server 8080
```

Luego abre `http://localhost:8080`.

## En iPhone
Para instalarla realmente como web app, súbela a un host HTTPS (Vercel, Netlify, GitHub Pages, Cloudflare Pages, etc.), abre la URL en Safari y usa **Compartir → Añadir a pantalla de inicio**.

## Nota v0.1.0
Esta versión es deliberadamente un MVP sin backend: todos los datos viven en el dispositivo. La siguiente versión puede añadir autenticación, sincronización cloud y el Training Engine completo.
