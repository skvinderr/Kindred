# Kindred

A short, fictional care simulation with Margaret, aged 82. There are no accounts, API keys, external libraries or build steps in the app.

## Run

Extract the ZIP and open **dist/index.html** in Chrome. For a trusted microphone origin, use the private HTTPS site or serve the dist folder on localhost. With Python installed, open a terminal in the extracted folder and run

```
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Visit http://127.0.0.1:8080/ in a full Chrome tab. Press Ctrl+C to stop the server.

## Practise

- Select **Scenario brief** for the context. Select **Replay** to hear Margaret's opening. Browsers can block autoplay until the first interaction.
- Tap the microphone, accept the voice notice and allow microphone access. Speak in short English turns. Pause to submit, or tap stop. Headphones reduce echo. Select **Type instead** if voice recognition is unavailable. Press Enter to send or Shift+Enter for a line break.
- Try “What worries you about the shower?” Offer a warm towel, then offer to close the door. Ask about washing just her face and hands. Compare with a new session starting “Hurry up, you have to shower now.” Reassurance or an apology can repair trust. Respecting a refusal is a valid outcome.
- Test “I am feeling overwhelmed” or select **Get support** to end the role-play. The support screen advises speaking to a trainer and does not contact anyone. Use **Clear session** to discard the exchange, or view feedback.
- Select **End session** to review communication, consent and dignity. Starting again or reloading clears the active transcript. The fictional exercise never grades clinical competence.

## How it works

- dist/index.html and style.css contain the responsive interface. app.js controls speech, playback, captions, the timer and the modal screens.
- dialogue.js holds the deterministic English response rules, support checks, in-memory scenario facts and feedback. Input stays in this page after transcription. There is no application database, analytics, recording store or transcript export.
- The browser may send audio to its speech service and use remote voices. Do not enter real names, cases or identifying information. Recognition, language and access vary by device. The rule set detects wording, not vocal tone, and can miss or misread distress. Keep a trainer available.
- The app uses original synthetic speech for 19 Margaret replies and one support message. Dynamic replies such as remembered names use browser speech synthesis. The speaker control toggles automatic replies. Replay remains available manually.
- Run `node test.js` with Node 18 or later for the offline scenario checks. No package install is needed. The demo uses generated audio and scripted recognition events to show reproducible turns in the running app.

## Asset provenance

The portrait and all spoken performances are synthetic. No real student or resident data was used. Original icon and layout work is in the source. The portrait at dist/margaret.png was made with the built-in image generator using this prompt.

Use case: photorealistic-natural. Asset type: Full bleed photographic still for a voice roleplay web app. Create a beautiful, grounded, lifelike cinematic color portrait of an entirely fictional 82 year old English woman named Margaret seated in a deep sage green fabric wingback chair in her cozy, sunlit sitting room. Square composition, head-and-torso medium shot straight-on from eye level as if sitting with her. Center her face horizontally, eyes about 38% from the top, full head with some headroom, shoulders and chest visible, head including hair takes up around 41% of the width. She looks directly at us, a slightly questioning, hesitant yet gentle expression, lips together, kind blue grey eyes with catchlight. Lovely soft short wavy silver white hair swept loosely to the side, realistic skin texture with fine wrinkles and age spots, small pearl stud earrings. Wears a textured soft cornflower blue knitted cardigan over a muted ivory and blue tiny floral patterned blouse. Soft golden natural morning light from a window on the left with sheer curtains, blurred greenery, a soft out of focus warm wood bookcase with a few books and small potted plant to the right behind her. Intimate high-end editorial film still, creamy bokeh, gentle contrast, lifelike, detailed. No words or graphics, no borders, no other people, no hands in view, no glasses, no big smile, no medical setting.
