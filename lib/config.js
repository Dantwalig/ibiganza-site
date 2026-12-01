// Everything you are likely to edit lives here (details, contact info, photos, notification emails).
// Page wording is in lib/content.js.
// True when a value has been filled in (not empty and not a [bracketed] placeholder)
export const filled = (v) => Boolean(v) && !String(v).trim().startsWith("[");

export const ORG = {
  name: "IBIGANZA",
  tagline: "Building confidence, preserving culture, inspiring purpose.",

  // Contact details shown on the site. Replace the bracketed placeholders.
  location: "Kigali, Rwanda",
  email: "info@ibiganza.org.rw",
  // Add these when you have them (remove the // at the start of each line). They stay hidden until then.
  // phone: "[Phone number]",
  // whatsapp: "[WhatsApp number]",
  // Example: { label: "Instagram", url: "https://instagram.com/yourpage" }
  social: [],

  // Everyone here gets an email for each new message. NOTIFY_EMAIL (comma separated) overrides this list.
  notifyEmails: [],
  // Replies from people who wrote to you go here. REPLY_TO_EMAIL overrides it.
  replyTo: "",

  // Donations. The buttons open the phone dialer with the code ready (a # is encoded as %23 automatically).
  support: {
    momo: {
      code: "1905474", // MoMo code shown on the card
      ussd: "*182*8*1*1905474#",
      holder: "Ibiganza Byurukundo Ltd", // name registered on the MoMo code
    },
    bank: {
      bank: "Bank of Kigali",
      account: "100023425089",
      ekash: "*182*1*2*100023425089#",
      holder: "Ibiganza Byurukundo", // name on the bank account
      swift: "BKIGRWRW",
    },
  },

  // Options in the "Partnership interest" menu. The last one is the fallback.
  // These also become the filter tabs in the admin page.
  interests: [
    "Program partnership",
    "Institutional partnership",
    "Sponsorship",
    "Strategic and funding partnership",
    "Something else",
  ],

  // Sections hidden until you have real content. Set to true to show them.
  show: {
    impact: false, // needs real figures (replace the [000] samples in lib/content.js first)
    stories: false, // needs real stories (replace the samples in lib/content.js first)
    involved: false, // overlaps with Partnerships and Donate
    closingBand: false, // repeats the buttons above, right before the footer
  },

  // Photos: put files in /public/img and list them here, for example "/img/hero.jpg".
  // An empty value shows a placeholder block.
  images: {
    hero: "/img/hero.jpg",
    about: "/img/about.jpg",
    featured: "/img/featured.jpg",
    culture: "/img/culture.jpg",
    // faith: "/img/faith.jpg", // add a photo and remove the // to show it
    // why: "/img/why.jpg", // add a photo and remove the // to show it
    stories: ["", "", ""],
    gallery: ["/img/gallery-1.jpg", "/img/gallery-2.jpg", "/img/gallery-3.jpg", "/img/gallery-4.jpg"],
  },
  // Short descriptions of each photo, read aloud by screen readers. Update them if you swap a photo.
  alts: {
    about: "Girls in green dresses and pearl necklaces dancing together",
    featured: "A speaker in traditional dress addressing a gathering",
    culture: "Three boys in traditional dance costume kneeling with arms outstretched",
    faith: "Young people gathered together",
    why: "A community moment",
    stories: ["Story photo", "Story photo", "Story photo"],
    gallery: [
      "Girls in green dresses posing in a dance",
      "Children dancing in front of a seated audience",
      "Three boys performing a traditional dance",
      "A speaker holding a microphone",
    ],
  },
};
