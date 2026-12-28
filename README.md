# Zero Energy — first playable 3D level

This is a **preview build**, separate from the currently published LOTO game. It runs directly on GitHub Pages or any static HTTPS host. Players do not install Node.js.

## Included

- 3D biscuit hall, first-person camera, animated worker hand and background staff.
- Mouse/touch drag of illustrated action cards onto equipment. Electrical switch uses a downward drag; the air valve uses a circular drag; tags are tied by dragging the tie into the tag hole.
- Radio call, procedure, identification, normal stop, electrical and air isolation, personal locks and tags, pressure bleed, live-dead-live voltage check, Start/Off verification, four guard bolts, jam and belt work, tool check, own-lock removal, restoration, test run and handover.
- Two non-graphic injury/retry moments (unisolated electrical drive and residual compressed air), training and assessment modes, English and Urdu UI, procedural sound effects, timed score and replay.

## Preview on the existing GitHub Pages site

Upload the **`preview` folder and its contents** into the root of the existing `ebm-loto-game` repository. The URL will be:

`https://arisha-mughal.github.io/ebm-loto-game/preview/`

Keep `vendor/three.module.js` in the `preview/vendor/` directory. It is a pinned, locally hosted copy of the MIT-licensed Three.js library. GitHub Pages needs only the committed files and Pages deployment; there is no build step.

This preview does **not** use the existing Apps Script backend or collect Outlook email, employee ID, contact number, score or certificate in Google Sheets. Tag data stays in the browser session and is cleared on reload. The current published game and its Google Sheet are not changed by uploading the preview folder. Evaluate the first level and approve its gameplay before replacing the public campaign link or adding server-side one-attempt enforcement.

## Safety review before use

The machine, energy sources, verification procedure, lock ownership and restart order are fictional examples. EBM's EHS, maintenance and production teams should validate the sequence against the approved line-specific procedure. Do not treat the simulation as work authorization.
