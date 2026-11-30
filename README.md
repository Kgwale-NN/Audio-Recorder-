# 🎙️ Audio Recorder

A digital voice journal for thoughts, reminders, and ideas I want to hear again.

**Android download** · [Install with Expo](https://expo.dev/accounts/nyakalo/projects/audio-recorder/builds/2ef1ba25-b5f5-4a73-9dc0-4519a48140ad) · [Open the APK folder on Google Drive](https://drive.google.com/drive/folders/1P-cO6PGHFftelDeRewcDEI-Mj4vizmH-?usp=drive_link)

## The story

Sometimes it’s easier to say a thought than type it. I open the app, tap **Record**, and say what’s on my mind. Later, I can give the voice note a name, find it again, and listen to it even when I’m offline.

## About the task

This is Task 3 for React Native, based on Lesson 5. I’m building a mobile app with React Native, Expo, and TypeScript.

CRUD stands for **Create, Read, Update, and Delete**. In this app, that means recording a voice note, opening or playing it, renaming it, and deleting it.

## Build plan

- [x] Section 1 · Set up the Expo project and write the README.
- [x] Section 2 · Build the voice journal screen with a list and a clear Record button.
- [x] Section 3 · Build the glass speaker screen, ask for microphone permission, and record audio with a timer.
- [x] Section 4 · Save recordings on the device and show their date and time, even after restarting the app.
- [x] Section 5 · Add playback with play, pause, a progress control, and the total duration.
- [x] Section 6 · Let users rename recordings, search by name, and delete recordings.
- [x] Section 7 · Add in-app help and a feedback link.
- [x] Section 7 · Create an installable Android preview build.
- [ ] Section 7 · Install the preview and test recording and playback offline.

Cloud backup and extra settings are optional.

I’ll test each section, then commit it and push it to GitHub.

## Design inspiration

Apple’s Voice Memos inspired the light colors and rounded controls. My voice journal will use a soft gray background and a glass-style search bar. Each saved recording will show its name, date, and length.

When I tap **Record**, a large, round speaker inspired by iOS Liquid Glass will fill the center of the recording screen. It will have a clear rim, a light blue tint, and tiny speaker holes. The rim will gently pulse as I speak. A timer and a **Stop & Save** button will sit below it.

[Apple Voice Memos](https://apps.apple.com/us/app/voice-memos/id1069512134) · [Apple’s guide to Liquid Glass and materials](https://developer.apple.com/design/human-interface-guidelines/materials)

## Run the project

You’ll need Node.js and npm. Open a terminal in the `audio-recorder` folder and run:

```sh
npm install
npx expo start
```

To preview on an iPhone, use a version of Expo Go that supports this project’s Expo SDK. Connect the phone and computer to the same Wi-Fi, then scan the terminal’s QR code with the iPhone’s Camera app. Test the recording features on a real phone once they’re built.

## Build and install a preview

The preview runs on the phone without the Expo development server. Sign in to Expo and follow the setup prompts when you run your first build.

[Install the Android preview on your phone](https://expo.dev/accounts/nyakalo/projects/audio-recorder/builds/2ef1ba25-b5f5-4a73-9dc0-4519a48140ad)

For an Android APK, run:

```sh
npx eas-cli@latest build --platform android --profile preview
```

For an iPhone, use a paid Apple Developer account and register the iPhone for the preview before building:

```sh
npx eas-cli@latest device:create
npx eas-cli@latest build --platform ios --profile preview
```

When the build finishes, open its Expo install link on the phone. To check offline use, turn on airplane mode and turn off Wi-Fi. Record a short note, save it, close and reopen the app, then search for the note and play it.

For instructions inside the app, tap **Help**. For feedback, use the repository’s [GitHub Issues page](https://github.com/Kgwale-NN/Audio-Recorder-/issues). [Expo’s guide to installing preview builds](https://docs.expo.dev/build/internal-distribution/)
