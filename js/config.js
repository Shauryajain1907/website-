/* =====================================================================
   EDIT YOUR PERSONAL CONTENT HERE — everything she reads lives in LOVE
   ===================================================================== */
const LOVE = {
  kicker: 'Happy Anniversary',
  herName: 'My Ananya',               // her name or a nickname
  startDate: '2025-12-13',          // YYYY-MM-DD — the day your story began
  startTime: '00:00',               // optional HH:MM — the exact time it began (24h)
  // Gallery: put your photos in the images/ folder and list them here.
  // Missing files show an "add photo" tile, so you can fill these in at your own pace.
  gallery: [
    { src: 'images/photo1.jpeg', caption: 'The bangles' },
    { src: 'images/photo2.jpeg', caption: 'jhumkas for youuu' },
    { src: 'images/photo3.jpeg', caption: 'CUTU earrings ' },
    { src: 'images/photo4.jpeg', caption: 'THE top i want you to wear( i have got it but this is a good pic of the top)' },
    { src: 'images/photo5.jpeg', caption: 'My favourite view' }
  ],
  wish: { prompt: 'Whisper a wish for us…', done: 'Your wish is planted in the bouquet. Ab it will be true.' },
  ask: {
    intro: 'A throwback, and you may hate this question, but…',
    next: 'Next',
    question: 'Baby, do you love me?',
    yes: 'Yes',
    no: ['No'],
    reply: 'YAYAYAYAY. I love you so much more MY BABYYYYY.'
  },
   songs: [
    { title: 'Our first post together',   src: 'music/love.mp3' },
    { title: 'Our fav song in twinship',   src: 'music/liye.mp3' },
    { title: 'Our first story together', src: 'music/haareya.mp3' },
    { title: 'Your fav song #1', src: 'music/darkhast.mp3' },
    { title: 'Your fav song #2', src: 'music/hua.mp3' },
    { title: 'The first song you chose for my story', src: 'music/puchde.mp3' },
    { title: 'The first song i chose for your story (sunset)', src: 'music/birds.mp3' }
    
  ],

    fireworks: {
    auto: true,                 // go off by themselves at the time below
    time: '00:00',              // 24-hour HH:MM, read from the device's clock
    date: '',                   // '' = every night at that time, or '2026-12-14' = only that night
    sound: true,
    title: 'Happy Anniversary',
    message: " "
  }   // optional: path to your own song, e.g. 'song.mp3'. Empty = soft generated melody.
};
