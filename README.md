# Project Olympus X · v0.3.0

**Semper Melior**

Discipline forges you. Excellence sets you apart.

[Open Olympus X](https://xadvier.github.io/olympus-x/)

## Form Guide

Tap the play badge beside an exercise to see its animation and tips. Tap the exercise name on Home to change sets, reps or rest. During a workout, the current exercise appears above the log. Use **Review form** during a rest period to watch the movement while the timer continues. In Progress, open a saved workout and tap an exercise to review its demonstration.

- Pause or play the loop. Drag the slider to inspect a position.
- Tap **0.5×** for half speed. Tap again to return to normal speed.
- Switch between **View 1** and **View 2** to check another angle.
- Open **Form tips** for setup and movement cues. The Y, T and W appear in sequence.
- With Reduce Motion enabled, the demonstration starts paused.

The illustrations use an original 3D model and simplified equipment. They demonstrate one variation per exercise. Follow your clinician’s individual guidance for range of motion, loading and technique during rehabilitation. The Rehab block reproduces a JEFIT routine. Review its volume with your physical therapist. Stop if a movement hurts. Use **I feel pain** to flag that exercise and keep your existing log.

## Getting started

Rehab Day 1 is the initial workout. January 2027 is an editable reference month. It does not schedule workouts.

1. Choose a day in **Home** or choose a block in **Workouts**. Tap **Start workout**.
2. Enter actual reps. Weight in pounds and reps in reserve (RIR) are optional. Leave the weight blank for bands.
3. Tap **Log set**. A countdown starts if the exercise has another set. You can extend or end the rest, undo the set or set rest to zero to disable it. The timer catches up after screen lock. Your browser may suspend sound and vibration in the background.
4. Return to **Home** to pause. Each workout saves its own draft. Resume from **Progress**, or use **End workout** to save a partial workout. Finishing all sets selects the next day in the same block.
5. **Journal** saves one editable entry per local day. **Progress** contains workout history and measurements.

## Versions and programs

| Block | Workouts | Reference sets per workout |
| --- | --- | --- |
| Rehab | Days 1, 2, 3 and 4 | 28, 30, 30, 30 |
| Strength | Push, Pull, Legs | 22, 22, 21 |
| Hypertrophy | Push, Pull, Legs | 26, 24, 24 |
| Calibration | Upper | 12 |

- **0.3.0** adds English navigation, exercise previews and interactive guides for every exercise across all four blocks. Face Pull and Cable Rope Face Pull use the same rope variation.
- **0.2.0** added the ten JEFIT sessions in the original order with original sets and rep ranges. Olympus X supplies editable rest timer presets.
- **0.1.0** introduced upper-body calibration, set logging, a rest timer, measurements and the journal.

## Data and backups

Data stays in the current browser on this site. There is no account or remote sync. This release keeps the v0.2 storage key and schema. The app can also migrate locally available v0.1 set logs, measurements and the journal, omitting example values. The old copy remains until you erase local data.

Use **Settings → Export JSON backup** before switching devices, sites or browsers. The unencrypted file includes private journal entries and measurements. Keep it private. **Import v0.2 or v0.3 backup** checks the file and asks before replacing data. Avoid logging in two tabs at once.

## Development

Serve this folder with a static web server. No build or external library is required. Run `node tests.cjs` to check sessions, timers, backups, animation coverage, movement and the offline asset list.

Publish the app files together at the same GitHub Pages path. The service worker caches the app shell and the local guide renderer after a successful online load. When changing versions, update the cache name and asset URLs in both `index.html` and `sw.js`. Verify the release in Settings. If an older version is still visible, close and reopen the app online without clearing website data.

## Further reading

- [AAOS shoulder conditioning program](https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/)
- [ACE chest press](https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/)
- [ACE seated row](https://www.acefitness.org/resources/everyone/exercise-library/168/seated-row/)
- [ACE deadlift](https://www.acefitness.org/continuing-education/certified/december-2024/8762/the-ace-do-it-better-series-the-deadlift/)
- [ACE seated leg press](https://www.acefitness.org/resources/everyone/exercise-library/154/seated-leg-press/)
- [ACE barbell hip thrust](https://www.acefitness.org/continuing-education/certified/november-2019/7403/understanding-the-barbell-hip-thrust/)
