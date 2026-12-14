# The listening room

The user requested a ready-to-play musical component, with maitrism.com / Rushi as the primary example. These eight existing M4A files were copied without conversion from the user's local `rushi/src/assets/audio/` directory. Rushi was read, not modified.

1. Fission
2. Sirens
3. Mercury
4. Lament
5. Good
6. Mind Loaded
7. Requiem
8. Listen

Display titles are derived from the existing filenames. Artist attribution and redistribution licenses were not recorded in the source playlist. This local reuse follows the user's request; it does not assert ownership, a new license, or clearance for public redistribution. No music is published by this change. Each manifest entry retains this provenance explicitly.

## Behaviour

Press the music note in the header to play or pause. The adjacent disclosure opens track selection, previous/next, and volume. A single native audio element survives all route changes. The playlist continues behind other tabs until paused, like Rushi, and rests three seconds when it wraps.

Silence is the default on every fresh load. Nothing creates an audio element or fetches an audio file until play is requested. Volume, track and position may be remembered locally; playback intent is never restored automatically. Failed playback is reported as an error, not displayed as playing. There is no polling timer while paused. Progress is saved from native playback events. Still mode controls visual motion independently of sound.

## Add a track

Place an authorized `.m4a`, `.mp3`, `.aac` or `.ogg` file in `public/audio/` and add an entry to `manifests/music.json`, using `/audio/filename.m4a` for `src`. Include accurate title, artist and license/provenance. Rebuild. The ordered manifest is the playlist; `gain` adjusts each track relative to the listener's volume. This first player is continuous across all regions rather than switching music on navigation.

The persistent native-player pattern is adapted from Rushi's `src/lib/soundtrack.js`, itself documented as a port of the Tale player in SchroCivWeb. The palace implementation adds explicit volume and track controls, failure handling, and tests for playback races; it does not import the other app's runtime or dependencies.


## NIRVANA cyberdojo · Ben’s YouTube selection

On 13 December 2026 Ben supplied [this exact video](https://www.youtube.com/watch?v=PtvlmOsNV4E):
**Frank Ocean — In My Room**. The title/artist and matching video ID are corroborated
by [Billboard Japan](https://www.billboard-japan.com/d_news/detail/81956/2).

The room at `#/node/motif-nirvana` contains an explicitly loaded, privacy-enhanced
YouTube player and a persistent Open on YouTube fallback. It makes no YouTube request
before the load button is pressed, sets autoplay to zero and preserves inline playback.
No song media has been downloaded, hosted or added to the native playlist.

Loading the embed pauses native music; starting native music unloads the embed.
Closing or navigating away removes it. The listening panel includes a shortcut.
The automated integration test uses a controlled iframe fixture, verifying consent,
URLs, focus, mutual audio exclusion and cleanup; it does not establish YouTube playback
availability, which may depend on the provider, location or browser.
