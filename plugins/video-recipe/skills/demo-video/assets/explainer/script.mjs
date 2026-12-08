// The whole video: chapters -> scenes -> spoken lines. This file is the single source of the words.
// - A line is what is spoken AND what the caption shows. One or two short sentences per line.
// - Scene ids are one letter + digits (s01, s12, k1): the preview tool addresses scenes that way.
// - A scene with card:true is a chapter title card with no voice: { id: 'k1', card: true, num: 1, title: '...', dur: 1.6 }.
// - Per scene you may set pre / post (silence before the first and after the last line) and gap (between lines), in seconds.
export const VIDEO = {
  title: 'How this video is made',
  hud: 'Example · briefing for Sam', // top right, during the first chapter (later chapters show their number and name)
  brand: 'Example Co',               // top left. Add  logo: 'logo.png'  to show assets/logo.png next to it
  chapters: [
    { id: 'c0', name: 'The opening', scenes: [
      { id: 's01', lines: [
        'Sam, this short video shows how these videos are made.',
        'Nothing is recorded. Every picture is drawn by code, one frame at a time.',
      ] },
    ] },
    { id: 'c1', name: 'The idea', scenes: [
      { id: 'k1', card: true, num: 1, title: 'The idea', dur: 1.6 },
      { id: 's11', lines: [
        'First comes the script: every line that will be spoken.',
        'Then each line gets a picture that moves while the line is said.',
        'So when the voice changes, the motion follows by itself.',
      ] },
      { id: 's12', lines: [
        'Numbers count up, and bars grow, at the moment you hear them.',
        'Here, thirty frames are drawn for every second of video.',
      ] },
    ] },
    { id: 'c2', name: 'The steps', color: '#34d399', scenes: [
      { id: 'k2', card: true, num: 2, title: 'The steps', dur: 1.6 },
      { id: 's21', lines: [
        'One. Write the script, and agree on it.',
        'Two. Build a draft with a computer voice. It costs nothing.',
        'Three. Make the real voice, check every word, and render.',
      ] },
      { id: 's22', lines: [
        'That is all. Thank you, Sam.',
      ], post: 1.8 },
    ] },
  ],
};

// Text sent to the real voice (ElevenLabs). Acronyms are said as letters: write them as IPA letter sounds.
// Check every NEW spelling with tools/voice_check.py before trusting it: RFID, SKU and EPC below are proven,
// but "SEO" written as letter sounds came out as "S-I-O", while plain "SEO" was spoken right.
export function ttsText(say) {
  return say
    .replace(/\bRFID\b/g, '/ˌɑːr ɛf aɪ ˈdiː/')
    .replace(/\bSKU\b/g, '/ˌɛs keɪ ˈjuː/')
    .replace(/\bEPC\b/g, '/ˌiː piː ˈsiː/');
}
// Text for the macOS draft voice (only timing matters there).
export function sayText(say) {
  return say;
}
