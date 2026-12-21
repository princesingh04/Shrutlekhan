# Suno Likho (सुनो लिखो) — v0.5

A responsive, dependency-free Hindi and English dictation practice app for parents and tutors. Children listen to device-generated speech and write in a paper notebook; adults review and mark answers. No backend, account, analytics or paid APIs.

## Deploy on Vercel
1. Create an empty GitHub repository named `shrutlekhan` (private is fine).
2. Put these files at the repository root.
3. Import the repository in Vercel, select **Other** as the framework preset, keep the root directory as `.`, leave the build command empty and use `.` as output directory if prompted.
4. Deploy. No environment variables or dependency installation are necessary.

## Run locally
`python -m http.server 8000` from this directory, then open http://localhost:8000.

## Features
- Original starter vocabulary lists; create/edit/delete custom lists (up to 100 words).
- Hindi and English device text-to-speech, repeat, slow voice, configurable speed, auto-play and writing interval.
- Notebook-based answer review, practice history, difficult-word revision.
- Local storage, data reset and responsive layout.

## Notes and limitations
- Speech depends on Web Speech API support and installed browser/device voices. Offline audio is not guaranteed; some voices require internet access. Test Hindi pronunciation on physical Android devices. The first word requires an explicit tap for browser audio permissions.
- Data is stored per browser and not synchronised. No server, no sign-in, no paid features. This web MVP is intended for usability testing, not a production child-directed service. Before monetising or launching a native app, review child privacy requirements and applicable store policies. Do not enter sensitive personal information.
- No speech recordings or handwriting photos are collected by the app.

## v0.2
- Refined design, six vocabulary packs, search and language filters.
- Accuracy, daily streak, word-count preview, previous-word navigation and voice selection.
- Audio timeout and background auto-play pause. Existing local storage remains compatible.

## v0.3
- Mobile practice-first homepage: the word library appears before explanatory content and progress.
- Compact mobile vocabulary cards, direct Practice navigation, shorter hero and bilingual helper copy.
- New-user progress placeholder instead of four empty statistics cards. Saved progress is unchanged.

## v0.4
- First-visit Hindi/English spoken guide with five screens, sample-word audio and answer reveal, skip and replay via the help button.
- Narration starts only after a user tap (browser audio restrictions), uses matching device voices, and stops on close or backgrounding.
- Guide preference is stored separately from learning progress. No new backend or API cost.

## v0.5
- Rebranded to Suno Likho. Existing GitHub repository, deployment URL and local-storage keys are intentionally unchanged.
- Interactive, highlighted walkthrough replicas of the real app: create a list, type words and save, listen to a sample, mark answers, and launch a real lesson.
- Tutorial examples are isolated from actual word lists and progress. New tutorial version is shown once; replay is available via the help button. Hindi/English narration uses device speech and starts after a tap.

## v0.6
- Replaced onboarding replicas with a contextual, non-modal coach on actual app screens.
- Real form, temporary one-word lesson, speaker, review, results and progress navigation. Demo lists and scores never reach persistent learning storage.
- Hindi/English speech guidance, optional silent mode, exit at any time and replay via Help. Existing progress remains unchanged.
