# AppDevManwill software portfolio

The public homepage is https://appdevmanwill.github.io/. NTK Recorder is the featured project. The web app and its download page live in the separate Recorder site. This directory uses absolute public links so they also work in a local preview.

## Preview and edit

Open index.html or run `python -m http.server 8080 --bind 127.0.0.1` here and visit http://127.0.0.1:8080/. This static site uses no build step, backend, login or analytics. It saves the selected theme locally. Fonts, artwork and sample audio are local files.

Edit index.html for copy, links and project entries, portfolio.css for layout and portfolio.js for navigation, filters and audio. The featured app stays above the six filterable projects. Each card has a category and one or more platform or availability tags in `data-filter`. Set a matching cover class for artwork from the two-column, three-row projects.webp sheet.

Only add verified public projects. Label previews and older releases. Check the actual release assets before offering downloads. Use source-only language where no binary is linked. The Cam Studio picker has three platform choices and falls back to the release page without JavaScript. Keep the Recorder web and product paths stable.

## Sample and assets

The ten-second original keyboard phrase in assets/keys.mp3 has an added low hum. The switch uses the Recorder web preview’s four notch filters at 50, 100, 150 and 200 Hz with Q of 22. The demo illustrates hum removal on a prepared example. It never records visitors or requests mic access. For local files and browsers without Web Audio, assets/keys-clean.mp3 contains the prefiltered version of the same phrase. Replace both together and update the duration and waveform in portfolio.js when changing the sample.

Inter and Newsreader are self-hosted with their SIL Open Font Licenses in assets/. The studio panorama and six cover illustrations are original generated artwork.

## Before publishing

- Check both themes at phone, tablet and desktop widths. Try keyboard navigation, the mobile menu, project filters and reset, the download picker and the help section.
- Play, pause, seek and replay the music. Toggle Reduce hum during playback. Check that the direct file preview and served site both work.
- Recheck public links, including release redirects and the Recorder download section. Keep the assets directory and .nojekyll with the homepage. Review the deployed result after an authorized release.
