# Project Olympus X · v0.2.0

**Semper Melior**  
La disciplina te forja. La excelencia te distingue.

## Empezar

La primera vista muestra Rehab, Día 1. Enero de 2027 es una referencia editable en Ajustes. El mes no activa avisos ni asigna días obligatorios.

1. En **Inicio**, elige un día. Toca un ejercicio para revisar o ajustar sus series, repeticiones y descanso. Puedes recuperar los valores originales en cualquier momento, siempre que no se pierdan series registradas.
2. Pulsa **Empezar rutina**. Anota las repeticiones realizadas. El peso en libras y las repeticiones en reserva (RIR) son opcionales. Para bandas puedes dejar el peso vacío.
3. **Registrar serie** inicia el descanso si quedan series del ejercicio. Puedes ampliarlo, terminarlo, deshacer la serie o fijar el tiempo en cero para desactivar el cronómetro. El navegador puede suspender las alertas cuando la pantalla está bloqueada. La cuenta se recalcula al volver.
4. La app guarda por separado cada sesión en curso. Para pausarla, vuelve a **Inicio**. Puedes retomarla desde **Progreso**. **Terminar** permite guardar una sesión parcial. Al completar todas las series la app propone el día siguiente del mismo bloque. Nunca cambia automáticamente de Rehab a Fuerza.
5. **Diario** guarda una entrada editable por día del dispositivo. **Progreso** muestra las sesiones y las medidas que registraste.

## Rutinas y cambios

| Bloque | Sesiones | Series por sesión de referencia |
| --- | --- | --- |
| Rehab | Días 1, 2, 3, 4 | 28, 30, 30, 30 |
| Fuerza | Push, Pull, Legs | 22, 22, 21 |
| Hipertrofia | Push, Pull, Legs | 26, 24, 24 |
| Calibración original | Upper | 12 |

La versión 0.2.0 incorpora las diez sesiones del plan de JEFIT con el orden y los rangos originales. Los tiempos de descanso son ajustes iniciales de Olympus X. La versión 0.1.0 introdujo la calibración de cuatro ejercicios, el cronómetro, las medidas y el diario.

El nombre Rehab proviene del plan compartido. El volumen es una referencia para revisar con tu profesional de rehabilitación. Si un ejercicio provoca dolor, detén ese movimiento y consulta antes de retomarlo. El botón **Siento dolor** te permite marcar lo ocurrido y conservar el registro. [Guía de hombro de la AAOS](https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/).

## Datos y respaldo

El historial se guarda localmente en este navegador. No hay base de datos remota ni sincronización entre sitios o dispositivos. Al actualizar la misma dirección de la v0.1.0 en el mismo navegador, la app lee las series, medidas y la entrada de diario que sigan disponibles en olympusState. Omite los valores iniciales de demostración y mantiene la copia anterior hasta que uses el borrado de datos.

**Ajustes → Exportar copia JSON** descarga un respaldo sin cifrar. Consérvalo en privado. **Importar copia de v0.2.0** valida la copia y pide confirmación antes de reemplazar los datos de este navegador. Exporta antes de importar. Evita registrar datos en dos pestañas a la vez.

## Actualizar GitHub Pages

1. Descomprime el ZIP. Sube los archivos extraídos juntos a la raíz de la rama publicada. index.html debe quedar junto a plans.js, app.js, styles.css, olympus.webp, manifest.webmanifest, sw.js y los dos iconos. Evita subir el ZIP, el archivo de respaldo JSON o notas personales al repositorio público.
2. Confirma el cambio y espera a que GitHub Pages complete el despliegue. Conserva el dominio y la ruta del sitio existente.
3. Abre la app en el mismo lugar donde guardaste tus datos. En Ajustes verifica la versión 0.2.0 y revisa Progreso. Si todavía ves la versión anterior, cierra y abre la app sin borrar los datos de Safari.

No necesita compilación ni dependencias externas. El service worker se limita a GitHub Pages y a los archivos de esta aplicación. Para desarrollo local sirve la carpeta con un servidor estático. Para ejecutar las pruebas, usa Node.js con `node tests.cjs`.

