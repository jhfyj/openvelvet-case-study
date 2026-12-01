# Open Velvet Holiday Box: Process and Decisions

Design case study by Jennifer Huang, Nov 25 to Dec 1, 2026.

**Figma (case study):** [Open Velvet Feedback](https://www.figma.com/design/wXbuW7hlF1RzOlITT1Hqth/Open-Velvet-Feedback?node-id=33-2)

## The brief

Design a popup feature on top of the existing OpenVelvet app. There was no fixed vision for it: "a screen that pops up saying there's an event," with Rips, Icybox and Pokemon TCG as loose references. I was told to run with my own ideas.

My first question was what the popup should lead to. A popup that only announces something usually gets dismissed. So I designed the event behind it too: a limited Holiday Box you can claim for free, open or gift.

**Scope:** for any part of the app I didn't design, I assumed it would stay similar to the original screens. So I mostly focused on three things: the popup, the Holiday Box landing, and the gift flow.

## How the project went

**How I work:** I use Figma for super rough wireframing and concept exploration. Then I use the Figma MCP to go straight into code, where most of the real design happens on a phone-sized screen. I pull from my [design-to-code library](https://github.com/jhfyj/design-to-code), which holds the skills, brand kits, fonts, libraries and references I build with.

1. **Rebuilt the app first.** I had the OV Brand Guidelines but not the codebase, so I had my agent clone the Boxes landing page from existing screenshots. Then I went through it myself and fixed up the interactions so it felt like the real app. Newsreader was the closest open match to the serif in the wordmark, set up so the real font is a one-line swap.
2. **Explored two concepts.** A Velvet Advent calendar (24 velvet drawers in a bento grid, one piece a day) and a Holiday Box gift. They are separate ideas, so the advent calendar lives on its own `advent-calendar` branch and `main` is the Holiday Box.
3. **Wireframed the flow in Figma**, roughly, then took the frames straight into code with the Figma MCP and did the detailed design and refining there.
4. **Matched the official brand** from the OV Brand Guidelines: the octagon box and a lid that lifts straight off with no hinge.
5. **Made a motion piece** as the social asset for the launch.

## The flow

New holiday boxes drop (popup) > Claim your free box > Holiday Box on the home carousel > Open, or Gift > Customize gift > Choose a recipient > Gift sent, Gift scheduled, or Share your link

## Key decisions

### The popup

- **A centered card instead of a panel that slides up from the bottom.** Bottom panels usually hold options or settings, so a card floating in the middle of the screen reads more like an announcement. It closes with the X or a tap outside, not a swipe down.
- **Only the popup turns holiday red.** I first tinted the whole screen behind it, but keeping the app its normal blue makes the popup feel like the special moment.
- **It shows up 2 seconds after landing** and never stacks on top of another popup.
- **Staggered load-in.** The red light blooms from the middle of the ring, the box drops in, snow fades in, then the title, the button and the close button.
- **Snow in two layers.** Most flakes fall behind the text and a few lighter ones in front, so it feels like you're in the scene. Each flake starts at its own spot so nothing falls at once on load.
- **Built as a reusable system.** Copy, image, theme, button and dismiss rules all come from a config file. A second config ("A new piece is waiting") shows the same popup working for a different event.

### The Holiday Box

- **A free first box removes the biggest hurdle, the first purchase.** People get to feel the reveal before they pay anything.
- **Higher drop rates** give a reason to pick this box over the regular ones, and **"Limited time, until 12/25"** gives a reason to do it now. I tried a slanted sticker for the date first, but a simple label above the title reads more like a high-end fashion brand.
- **It sits left of Essential** in the carousel, so the app still opens on Essential and Claim slides you over to the new box.
- **Swiping blends the whole room** from blue to red: background, ring, snow, text and buttons. Old elements fade out before new ones fade in so words never stack.

### Gifting

- **Gifting turns buyers into a way to bring in new users.** The recipient gets the reveal, so they have to come into the app to see what they got. The holidays are already when people buy jewelry as gifts.
- **I reused OpenVelvet's real send flow** (time limit, recipient, send as a link) in holiday red instead of inventing a new one.
- **One Customize gift screen.** I merged "Choose a gift" and "Your gift is ready": write a note, pick a time limit, then send now or schedule. 7 days is selected by default so both buttons work right away.
- **Scheduling stops at Dec 25** because the box is limited.
- **The note opens in a half-height panel** so the gift stays visible above it. The paper is always white. The color dots only change the envelope and the text, and switching colors cross-fades instead of re-running the card animation.

### Gift sent

- **The note becomes a real envelope** lying under the box, at the same angle as the box, with the box covering one corner. It makes the gift feel physical, not just a transaction.
- **No note, no envelope.** Without one, the box sits centered on its own.
- **Small details:** a soft shadow from the box onto the envelope, and a thin glint under the envelope's edge like paper on a glossy floor.

### Polish across the app

- The ring under every box was softened to blend into the floor like the original reference.
- All divider lines are one solid red so none looks brighter than the others.
- On web, opening the gift screen slides in like an iPhone push inside the phone frame, and Back works even after a reload.

## Motion piece

- **References:** a Swarovski holiday reel for pacing, with jewelry cuts landing on the beat, and "Taken Care Of" for hands-free stop motion. Stop motion is really popular among jewelry brands right now.
- **The box is the hero.** It's the most recognizable part of the OpenVelvet brand, and the format could carry across a whole series.
- **How it evolved:** a stylized first version in code, then real box renders from the brand guidelines, then a ribbon that unties from one pulled string (based on real untie footage) instead of falling off in one piece, then the box alone on the app's holiday tartan, then stop motion from a fixed overhead camera with the earlier version's camera cuts.
- **Real pieces:** each jewelry cut is labeled with its actual brand and piece name.

## What I cut, and why

- **Advent calendar:** a strong second idea, but kept separate so the submission tells one story. It's on its own branch.
- **Floating jewelry around the popup and a pine garland:** too busy. The box and snow carry the moment on their own.
- **A 3D satin ribbon rebuild for the video:** the stop-motion version already read well.

## Tools

- **Figma:** rough wireframes, concept exploration and the OV Brand Guidelines
- **Figma MCP:** taking frames from Figma straight into code
- **[design-to-code library](https://github.com/jhfyj/design-to-code):** my own collection of skills, brand kits, fonts, libraries and references
- **Expo SDK 58, React Native, TypeScript and Expo Router:** the app, running on iOS, Android and web
- **Reanimated and expo-blur:** motion, springs and background blur
- **react-native-svg and expo-linear-gradient:** the ring, glows, snowflakes, icons and envelope
- **Python (Pillow, NumPy) and ffmpeg:** frame-by-frame compositing and rendering for the motion piece
- **Blender:** tested for the 3D box and ribbon
- **GitHub and Vercel:** version control and the web preview

## What I'd do next

- Swap in the real brand fonts, product photos and catalog prices.
- Test on a real device with a few current users.
- Track how many people claim from the popup, how many free boxes lead to a paid box, and how many gift recipients become new users.
- Release the advent calendar as a second seasonal drop.

## Run it

Try it in the browser at https://openvelvet-case-study.vercel.app/, or run it locally with `npm install`, then `npx expo start` (details in the [README](README.md)).
