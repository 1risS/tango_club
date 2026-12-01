// Base dictionary. es.ts and pt.ts must match this shape (enforced by the Dictionary type).
// Placeholders in {braces} are filled with `fill()` from "@/lib/i18n/fill".

const en = {
  meta: {
    title: "La Yunta · Real milonga nights in Buenos Aires",
    description:
      "Skip the tango dinner show. Join a small group with a local host for a night at a real Buenos Aires milonga: beginner class, exhibition and live orchestra.",
  },
  nav: {
    nights: "Upcoming nights",
    how: "How it works",
    about: "About",
    faq: "FAQ",
    book: "Book a night",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    home: "La Yunta home",
  },
  footer: {
    tagline: "Real milonga nights in Buenos Aires, in good company.",
    questions: "Questions? Reply to any of our emails and Iris will get back to you.",
  },
  photos: {
    hero: "A couple dancing tango in a close embrace, in warm evening light",
    milonga: "Couples dancing on the floor while others watch from their tables",
    exhibition: "A couple in a red dress and dark suit dancing tango as people watch",
    orchestra: "Musicians in silhouette, playing on stage",
    late: "Dancers' feet on the floor under string lights, late in the night",
    floor: "Couples dancing on a milonga floor",
    host: "Iris dancing at a milonga, seen from behind",
  },
  common: {
    perPerson: "per person",
    price: "USD {price}",
    cash: "Cash on the night — US dollars, or pesos at the day's exchange rate",
    backToNights: "All upcoming nights",
    seeNight: "See the night",
    exhibition: "Exhibition",
    orchestra: "Live orchestra",
    meetAt: "Meet at {time}",
  },
  home: {
    eyebrow: "Tango nights in Buenos Aires",
    title: "Skip the tango show. Go where *porteños* actually dance.",
    subtitle:
      "Join a small group, led by a local host, for a night at a real neighborhood milonga. Take a beginner class, watch a professional couple dance, and stay for the live orchestra.",
    ctaPrimary: "See upcoming nights",
    ctaSecondary: "How it works",
    facts: [
      "USD {price} per person",
      "Entry + beginner class",
      "Small groups, up to {group}",
      "No dance experience needed",
    ],
    compare: {
      eyebrow: "Not a dinner show",
      title: "The show is part of the night — not the *whole* night.",
      intro:
        "Tango dinner shows put you in a theater with hundreds of tourists, watching acrobatics on a stage. A milonga is where people in Buenos Aires actually go to dance. We take you there, like friends would.",
      showHeader: "Tango dinner show",
      usHeader: "A night with La Yunta",
      rows: [
        {
          label: "Where you are",
          show: "A theater seat facing a stage",
          us: "A table at the edge of a real dance floor",
        },
        {
          label: "Who's around you",
          show: "Hundreds of tourists",
          us: "Your small group and the locals who dance there every week",
        },
        {
          label: "The performance",
          show: "Stage tango with acrobatics",
          us: "A professional couple dancing salon tango on the floor, a few meters away",
        },
        {
          label: "The music",
          show: "A show orchestra on stage",
          us: "A live orchestra late in the night — dance to it or just listen",
        },
        {
          label: "Dancing",
          show: "You watch",
          us: "A beginner class first, then dance if you want",
        },
        {
          label: "How it feels",
          show: "Being an audience",
          us: "Going out with porteño friends",
        },
      ],
    },
    how: {
      eyebrow: "How a night goes",
      title: "From a café to the last tango.",
      steps: [
        {
          when: "30 min before the class",
          title: "Meet the group",
          text: "We meet at a café near the milonga, 30 minutes before the class. You pay there, meet the group and get a few tips for the night.",
        },
        {
          when: "Then, for an hour",
          title: "Beginner class",
          text: "The milonga's own teachers give a one-hour class for beginners. Dance it, or watch from our table — both are fine.",
        },
        {
          when: "After the class",
          title: "The milonga",
          text: "The floor fills up with locals. Iris explains how it works: the cabeceo (how people invite each other to dance), tandas and cortinas.",
        },
        {
          when: "Later in the night",
          title: "The exhibition",
          text: "A professional couple takes the floor alone and dances salon tango: no stage acrobatics, just a richer, more expressive version of what you saw at the milonga.",
        },
        {
          when: "Toward the end",
          title: "Live orchestra",
          text: "Late in the night a tango orchestra plays live. Dance to it or listen from the table.",
        },
        {
          when: "Until late",
          title: "Stay as long as you like",
          text: "Iris stays until the end. Leave whenever you want.",
        },
      ],
    },
    included: {
      eyebrow: "What's included",
      title: "Simple, and paid on the night.",
      yesTitle: "Included",
      yes: [
        "Entry to the milonga",
        "One-hour beginner class",
        "A reserved table for the group",
        "A local host with you all night",
      ],
      noTitle: "Not included",
      no: [
        "Food and drinks — you order and pay at the bar, at local prices",
        "Transport to and from the milonga",
      ],
    },
    host: {
      eyebrow: "Your host",
      title: "Hi, I'm Iris.",
      languages: "I speak {languages}.",
      cta: "More about La Yunta",
    },
    upcoming: {
      eyebrow: "Upcoming nights",
      title: "Pick your night.",
      seeAll: "See all nights",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Good to know before you go.",
      seeAll: "All questions",
    },
    final: {
      title: "Spend a night in Buenos Aires like a *local*.",
      text: "Groups are small. Book your spot and we'll email you everything you need.",
      cta: "See upcoming nights",
    },
  },
  host: {
    bioPlaceholder:
      "[Iris's bio goes here: who she is, how she found tango, the milongas she loves, and why she started La Yunta.]",
  },
  faq: {
    items: [
      {
        q: "Do I need to know how to dance?",
        a: "Not at all. The night starts with a one-hour beginner class given by the milonga. If you'd rather not dance, you can watch from our table — many people do.",
      },
      {
        q: "Can I come on my own?",
        a: "Yes. Many people come alone and leave with new friends. You're part of the group from the first coffee.",
      },
      {
        q: "How much is it and how do I pay?",
        a: "USD {price} per person, paid in cash at the meeting point before the class. You can pay in US dollars or in Argentine pesos at the day's exchange rate. Nothing is charged online.",
      },
      {
        q: "What's included?",
        a: "Entry to the milonga, the beginner class, a reserved table and a local host all night. Food and drinks are not included; you order and pay for them at the bar.",
      },
      {
        q: "Where do we meet?",
        a: "At a café or bar near the milonga, 30 minutes before the class. The exact address changes with each milonga, so we send it by email after you book.",
      },
      {
        q: "What if I'm running late?",
        a: "Please be on time. We go into the milonga together before the class starts, and it's very hard to get you in and sorted once it has begun.",
      },
      {
        q: "What should I wear?",
        a: "Smart casual is perfect. If you want to dance, wear shoes that can pivot: smooth or leather soles work best, grippy rubber soles don't.",
      },
      {
        q: "What time does it end?",
        a: "Milongas go on late, usually past midnight. Iris stays until the end and you can leave whenever you like.",
      },
      {
        q: "What if I can't make it?",
        a: "No problem, there's nothing to refund. The day before the night we'll email you to confirm whether you're still coming — just tell us there.",
      },
    ],
  },
  nights: {
    eyebrow: "Upcoming nights",
    title: "Pick a night at the *milonga*.",
    intro:
      "Each night is at a different milonga Iris loves. Same plan every time: meet at a café, beginner class, exhibition, live orchestra.",
    empty: "New nights are coming soon. Check back in a few days.",
  },
  outing: {
    date: "Date",
    meeting: "Meeting time",
    meetingNote: "30 min before the class",
    classTime: "Beginner class",
    price: "Price",
    where: "Where",
    whereText: "{neighborhood}, Buenos Aires. The exact meeting point is sent by email after you book.",
    aboutTitle: "About this milonga",
    defaultDescription:
      "A neighborhood milonga where locals come to dance every week. We'll have a table by the floor for the whole group.",
    tonightTitle: "The night",
    timeline: {
      meet: "Meet the group at a café nearby",
      class: "Beginner class with the milonga's teachers",
      milonga: "The milonga: watch, learn the codes, dance",
      exhibition: "Exhibition by a professional couple",
      orchestra: "Live tango orchestra",
      end: "Stay until the end, or leave whenever you like",
      later: "Later",
    },
    includesTitle: "Included",
    bookTitle: "Book your spot",
    mobileBook: "Book · USD {price}",
    cancelled: "This night was cancelled. Have a look at the other upcoming nights.",
    past: "This night already happened. Have a look at the upcoming ones.",
  },
  form: {
    name: "Your name",
    namePlaceholder: "First and last name",
    email: "Email",
    emailPlaceholder: "you@example.com",
    emailHelp: "We'll send the meeting point and all the details here.",
    party: "How many people?",
    personOne: "1 person",
    personMany: "{count} people",
    level: "Have you danced tango before?",
    levels: {
      first: "Never — it's my first time",
      some: "I've taken a few classes",
      dancer: "Yes, I dance tango",
    },
    punctuality:
      "I'll be at the meeting point at {time}. I understand latecomers can't join once the class has started.",
    payNote: "Nothing to pay now. USD {price} per person, cash on the night.",
    submit: "Book my spot",
    submitting: "Booking…",
    successTitle: "You're in!",
    successText:
      "We've emailed the details to {email}. The day before, we'll ask you to confirm you're still coming.",
    successNoEmail:
      "Your booking is saved. We couldn't send the email just now — Iris will get in touch with you at {email}.",
    another: "Make another booking",
    errors: {
      name: "Please tell us your name.",
      email: "Please enter a valid email address.",
      party: "Please choose how many people are coming.",
      level: "Please tell us if you've danced before.",
      punctuality: "Please confirm you'll be on time.",
      unavailable: "This night is no longer available.",
      generic: "Something went wrong. Please try again.",
    },
  },
  attendance: {
    eyebrow: "Confirm your spot",
    title: "Are you still coming?",
    intro: "{name}, you booked for {milonga} on {date}. We meet at {time}.",
    count: "How many of you are coming?",
    yes: "Yes, we'll be there",
    no: "We can't make it",
    confirmedTitle: "See you there!",
    confirmedText: "We've saved {count}. Remember: we meet at {time}, and latecomers can't join once the class has started.",
    declinedTitle: "Thanks for letting us know.",
    declinedText: "We hope to see you at another night.",
    changeAnswer: "Changed your mind? You can update your answer below.",
    invalid: "We couldn't find this booking. The link may be incomplete — try opening it again from the email.",
    cancelledOuting: "This night was cancelled. Sorry about that — have a look at the other upcoming nights.",
    meetingPoint: "Meeting point",
  },
  about: {
    eyebrow: "About",
    title: "A night out at the milonga, in good company.",
    yuntaTitle: "Why “La Yunta”?",
    yuntaText:
      "In Buenos Aires slang, your yunta is your partner in crime — the friend you always go out with. That's the idea: you don't book a tour, you go out with a local friend who knows where the real milongas are.",
    whyTitle: "Why we do this",
    whyText:
      "Most visitors only see tango on a stage. But tango lives in the milongas: neighborhood dance halls where people of all ages dance every night of the week. La Yunta brings small groups into that world, with someone who knows its codes and makes you feel at home.",
    hostTitle: "Your host",
  },
  emails: {
    greeting: "Hi {name},",
    signoff: "See you at the milonga,\nIris — La Yunta",
    detailsTitle: "The details",
    date: "Date",
    meeting: "We meet at",
    classTime: "Beginner class",
    meetingPoint: "Meeting point",
    meetingPointTbd: "We'll email you the exact address the day before.",
    milonga: "Milonga",
    people: "People",
    payment: "Payment",
    paymentText: "USD {price} per person, in cash at the meeting point (US dollars, or pesos at the day's exchange rate).",
    included: "Included",
    includedText: "Entry and the beginner class. Food and drinks are paid separately at the bar.",
    booking: {
      subject: "You're booked: {milonga}, {date}",
      intro: "Thanks for booking a night with La Yunta! Here's everything you need.",
      punctuality:
        "Please be on time: we go into the milonga together before the class starts, and latecomers can't join once it has begun.",
      reminder: "The day before, we'll send you an email to confirm you're still coming.",
      cantMake: "If your plans change, just reply to this email.",
    },
    attendance: {
      subject: "Are you still coming? {milonga}, {date}",
      intro: "The night is almost here! Please let us know if you're still coming, and how many of you — it helps us book the right table.",
      cta: "Confirm my spot",
      ctaHelp: "Or open this link:",
    },
    cancelled: {
      subject: "Cancelled: {milonga}, {date}",
      intro: "We're sorry, but the night at {milonga} on {date} has been cancelled.",
      next: "Have a look at the other upcoming nights — we'd love to see you there:",
    },
  },
};

export default en;

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? Widen<U>[]
    : T extends object
      ? { [K in keyof T]: Widen<T[K]> }
      : T;

export type Dictionary = Widen<typeof en>;
