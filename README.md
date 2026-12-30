# Project Olympus X · v0.4.4

**Semper Melior**

Discipline forges you. Excellence sets you apart.

[Open Olympus X](https://xadvier.github.io/olympus-x/)

## Daily tracking

Open [Calisthenics](https://xadvier.github.io/olympus-x/#calisthenics) for four daily rounds. **Done** logs the planned push-ups and squats. Tap the time to enter different counts, including zero for one movement. **Skip** closes a round without adding reps. **Undo** reopens it. Use the arrows or the date to revisit a day. The schedule follows local device time. The pencil edits times and counts from today forward. Your actual logged counts stay the same.

### Smart notifications

1. Use the existing Olympus X icon on your iPhone Home Screen. For a first install open the site in Safari, tap Share, then Add to Home Screen. Open the icon while online.
2. Open **Settings → Smart notifications** or tap the bell in Calisthenics. Paste your private single-use pairing code, tap **Enable push** and allow notifications. Only the four calisthenics rounds are selected initially.
3. After **Test queued**, close the app and lock the phone. Allow about 1–2 minutes. Keep your Apple Reminders until you confirm delivery. The two systems are independent.
4. Use **Check connection** to see if the push provider accepted the test. Delivery also depends on connectivity, Focus and device settings. **Reconnect push** can renew an expired subscription. Test again after two minutes.

Edit the round times with the pencil. A synced Done or Skip silences that round for today. Undo reopens it but an alert already sent for that round will not repeat today. Local changes need a connection to sync. Reopen Olympus online after travel to update the time zone. Optional workout, meal, hydration, recovery and Sunday review reminders follow fixed times. Only calisthenics checks completion. Save changes with **Save alert settings**.

The service supports a single paired installation. Cloudflare holds the encrypted subscription, chosen times, time zone, an indicator of which rounds to silence today, delivery status and a hashed device credential. Push never uploads measurements, meals, notes, exercise counts or Health readings. A notification contains a category number, rendered by the app. **Turn off push** removes the remote subscription and schedule. This installation retains pairing so you can turn it back on. Removing the app or erasing its data requires a new code and a server-side pairing reset. Turn off push before removing it.

**When the app is open** offers optional local banners or local device alerts while Olympus is visible. These run separately from your Apple Reminders. Enabling push turns off the local alerts.

Open [Food Log](https://xadvier.github.io/olympus-x/#food) to enter a food, portion, calories and optional macros. Enter the totals for the whole portion. Tap **+** beside a meal to add a food there, or tap a saved entry to edit or remove it. Reuse recent foods and set optional daily goals. A plus beside a macro flags an incomplete total. [Explore a sample day](https://xadvier.github.io/olympus-x/#food-demo) to try temporary edits with example values. **My log** returns to your real entries. Example meals and goals are excluded from your history and backups.

On phones, the dumbbell button beside Settings opens **Workouts**.

## Daily recovery

Open **Recovery** from Home or Progress. Enter readings manually, or use the optional [Olympus Recovery Shortcut template](./Olympus-Recovery.shortcut). The template is unsigned. With the template downloaded on a Mac, run the following once in Terminal from its folder.

```sh
shortcuts sign --mode anyone --input Olympus-Recovery.shortcut --output "Olympus Recovery.shortcut"
open "Olympus Recovery.shortcut"
```

Apple receives the empty workflow for signing. Add the signed file to Shortcuts and use iCloud sync, or AirDrop the signed file to your iPhone. Run on the iPhone after dinner. Grant only desired Health read permissions. Paste the report in Recovery and verify date, numbers and units before saving. Use the in-app setup notes to check the action types and date formats if iOS changes them.

The Shortcut copies today's latest resting pulse, weight and body fat, HRV samples, grouped steps, active energy and exercise minutes, and two days of sleep intervals. The importer calculates a sample mean for HRV and merges overlapping asleep intervals between 6 p.m. yesterday and noon on the selected day in local time. Raw sleep and HRV samples are discarded. Missing values are left out. The exercise ring differs from individual workouts. See Progress for sets and loads.

Review and edit a summary before copying it to ChatGPT. The app has no automatic upload. Save only on a trusted device. Daily readings are stored unencrypted on the same browser origin under olympusX.recovery.v1 and **excluded** from workout backups. Clearing site data, erasing all data, or erasing recovery history deletes them. Run `node recovery-tests.cjs` to test the importer.

## Training Experience

- Switch between **Rehab**, **Strength**, **Hypertrophy** and **Base** (Calibration) at the top of Home. Each day keeps its own workout in progress.
- Tap a highlighted area on either figure in **Muscle focus** or choose a group by name. Counts reflect the primary focus of each exercise. Tap **All exercises** to clear the filter. A filter never removes exercises from the workout.
- Tap an exercise name to train at that point in the workout. An active rest timer takes priority. Tap the pencil to edit targets or pick a variation when available.
- Choose **My equipment** to filter available variations. The starting selection includes dumbbells, a bench, a kettlebell, a trap bar, a Smith machine, cables and bands. Swaps apply only to the selected program day, including future repetitions of that day. **Restore defaults** resets the exercise and its targets. To preserve a workout record, swap before logging a set, writing a note or skipping that exercise. Past workouts keep their own movements.
- Use **+** and **−** for one rep or 5 lb per tap, or type an exact number. **Track sides** records left and right reps with one shared weight and one rest timer. Enter zero for an untrained side. Confirm the prefilled values before logging.
- **Exercise notes** saves as you type. Check **Progress** for saved notes or expand the notes section on the next workout to see the last note for that movement.

## Form Guide

Tap the play badge beside an exercise to see its animation and tips. Tap the pencil on Home to change sets, reps or rest. During a workout, the current exercise appears above the log. Use **Review form** during a rest period to watch the movement while the timer continues. In Progress, open a saved workout and tap an exercise to review its demonstration.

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

- **0.4.4** removes the optional push topic for iPhone compatibility. The status panel shows service errors separately from permission issues and refreshes when the app returns to the foreground.
- **0.4.3** adds private, scheduled Web Push with a delayed test and notification links.
- **0.4.2** adds Calisthenics, optional alerts and Food Log with a sample day.
- **0.4.1** added daily recovery and an optional Apple Health Shortcut.
- **0.4.0** added the muscle map, program switcher, exercise swaps, quick controls, per-side reps and exercise notes.
- **0.3.0** added English navigation, exercise previews and interactive guides for every exercise across all four blocks. Face Pull and Cable Rope Face Pull use the same rope variation.
- **0.2.0** added the ten JEFIT sessions in the original order with original sets and rep ranges. Olympus X supplies editable rest timer presets.
- **0.1.0** introduced upper-body calibration, set logging, a rest timer, measurements and the journal.

## Data and backups

Training and nutrition data stay in the current browser on this site. Only optional push settings sync as described above. This release keeps the v0.2 storage key and schema. The app can also migrate locally available v0.1 set logs, measurements and the journal, omitting example values. The old copy remains until you erase local data.

Use **Settings → Export JSON backup** before switching devices, sites or browsers. The unencrypted file includes private journal entries, measurements, daily rounds, food entries and goals. Recovery readings and device alert preferences remain separate. An older backup with no daily section leaves current rounds and meals intact. Keep it private. **Import v0.2–v0.4 backup** checks the file and asks before replacing data. Avoid logging in two tabs at once.

## Development

Serve this folder with a static web server. No build or external library is required. Run `node tests.cjs` to check sessions, timers, backups, animation coverage, muscle filters, swaps, notes, per-side reps, daily logs, alerts, macro totals and the offline asset list.

Publish the app files together at the same GitHub Pages path. The service worker caches the app shell, muscle map and local guide renderer after a successful online load. When changing versions, update the cache name and asset URLs in both `index.html` and `sw.js`. Verify the release in Settings. If an older version is still visible, close and reopen the app online without clearing website data.

### Push service

For an existing 0.4.3 database run `ALTER TABLE device ADD COLUMN last_reason TEXT` once before deploying the updated Worker. This stores only recognized provider error codes. Keep the existing signing and encryption keys. The Worker in `alerts/worker.mjs` uses a D1 binding named `DB` initialized with `alerts/schema.sql`, a `GUARD` rate limiter, and an every-minute cron trigger. Its secrets are `VAPID` (private P-256 signing JWK) and `WRAP` (base64url-encoded 32-byte encryption key). Store them only in Cloudflare. The app uses the corresponding public key. The pairing code is 12 random bytes represented as lowercase hex. Only its base64url SHA-256 digest and expiry are stored for enrollment. Never commit real codes or device tokens.

Run `node alerts/test.mjs` with a recent Node.js supporting node:sqlite to simulate a device, a successful encrypted delivery and an expired subscription. It never contacts a push provider. The simulated rejection and expired subscription print status 400 and 410. Run `node recovery-tests.cjs` for recovery data checks.

## Further reading

- [AAOS shoulder conditioning program](https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/)
- [ACE chest press](https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/)
- [ACE seated row](https://www.acefitness.org/resources/everyone/exercise-library/168/seated-row/)
- [ACE deadlift](https://www.acefitness.org/continuing-education/certified/december-2024/8762/the-ace-do-it-better-series-the-deadlift/)
- [ACE seated leg press](https://www.acefitness.org/resources/everyone/exercise-library/154/seated-leg-press/)
- [ACE barbell hip thrust](https://www.acefitness.org/continuing-education/certified/november-2019/7403/understanding-the-barbell-hip-thrust/)
