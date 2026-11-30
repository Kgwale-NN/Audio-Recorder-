# 🎙️ Audio Recorder

A digital voice journal for thoughts, reminders, and ideas you want to hear again.

## The story

I want to save a thought while it’s fresh. I open the app, tap Record, and say what’s on my mind. Later, I can search for the recording by name and listen to it again, even when I’m offline.

## About the task

This is Task 3 for React Native, based on Lesson 5. I’m building a mobile app with React Native, Expo, and TypeScript.

CRUD stands for **Create, Read, Update, and Delete**. In this app, that means recording a voice note, opening or playing it, renaming it, and deleting it.

## Build plan

- [ ] Set up the Expo project and write the README.
- [ ] Build the voice journal screen with a recordings list and a clear record button.
- [ ] Ask for microphone permission and record audio with a timer.
- [ ] Save recordings on the device and show their date and time, even after restarting the app.
- [ ] Add playback with play, pause, a progress control, and the total duration.
- [ ] Let users rename recordings, search by name, and delete recordings.
- [ ] Add a way to get help and send feedback. Test offline and prepare an installable build.

Cloud backup and extra settings are optional.

## Design inspiration

Apple’s Voice Memos inspires the recording flow. My app will have a deep blue background, a bright record button, and a frosted playback bar inspired by Liquid Glass.

[Apple Voice Memos](https://apps.apple.com/us/app/voice-memos/id1069512134) · [Apple’s guide to Liquid Glass and materials](https://developer.apple.com/design/human-interface-guidelines/materials)

## Run the project

You’ll need Node.js and npm. Open a terminal in the `audio-recorder` folder and run:

```sh
npm install
npx expo start
```

Press `w` for a browser preview. To preview on an iPhone, use Expo Go with a compatible Expo SDK and scan the QR code. Test the recording features on a real phone once they’re built.