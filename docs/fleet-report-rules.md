# Technician daily report: how time is measured and what gets flagged

These rules are used by `lib/fleet/rules.ts` and by the daily report. Minimum times were set by Phillip on 12/1/2026; change them in `minimumMinutes()`.

1. **Time at a job (Ford trucks).** From the first to the last location reading within 150 m (about 500 ft) of the job's Fieldster pin, engine on or off. Do not cut a visit on a short "moving" event: that turned 34-minute visits into 2-minute ones in the first 11/30 draft. A trip out of the circle and back is a second visit.
2. **Pins that are off.** If no reading is within 150 m but the truck stayed within 500 m around the app's check-in time, the visit counts and is marked "pin off". Example: two houses next door to each other can share one pin, while two houses a few doors apart on another street were pinned 650 m apart.
3. **Time at a job (Bouncie trucks).** Bouncie records trips, not readings, so time at a job is the engine-off time between trips there. Engine left on = minutes "unknown", not a flag by itself.
4. **Which source wins.** Truck GPS decides whether and how long the truck was there. Fieldster app times are what the tech entered and are checked against the truck. CHE-100D decides chemicals. PRO-100D decides finished or open.
5. **Minimum minutes on site.** Monthly pest (GPM, EPM) 15. Bi-monthly pest (GPB) 15. Quarterly pest (GPQ, EPQ) 20. Sentricon inspection or service 20. Annual termite inspection 20. Sentricon install 45. Any initial service 30.
6. **RED (sets status).** Done job with no truck within 500 m all day. App check-in while the truck was more than 500 m away (10-minute grace). Visit under the minimum. Driving 5 PM to 6 AM on a weekday, or any time Saturday or Sunday. Pest job with no chemicals in CHE-100D.
7. **CHECK (sets status if no RED).** App check-out more than 10 minutes after the truck left. Visit 4 times the minimum or longer. Two trucks at one job. Non-customer stop of 30+ minutes away from the office. First customer after 9:00 AM (Kaleb 10:30). Parked for the day before 3 PM.
8. **Speeding (own table, does not set status).** Every Ford reading at 80+ mph or 15+ over the posted limit. Bouncie gives each trip's top speed only.

Only jobs Fieldster's PRO-100D still lists for the day are judged; a job moved to another day (Pavlina Camp on 11/30) is not a missed visit.

Flags are questions to ask the tech, not conclusions.
