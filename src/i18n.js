const phrases = {
  title: ['Your year in WhatsApp', 'Tvoja godina na WhatsAppu'],
  intro: ['See who texts first, when the chat goes quiet, and what kept you talking.', 'Saznaj ko prvi piše, kad chat utihne i šta vas je držalo u razgovoru.'],
  private: ['Your chat is processed on this device.', 'Chat se obrađuje na tvom uređaju.'],
  choose: ['Choose chat export', 'Odaberi izvezeni chat'],
  drop: ['or drop a .txt or .zip file here', 'ili prevuci .txt ili .zip fajl ovdje'],
  demo: ['Try a demo', 'Isprobaj demo'],
  demoLabel: ['Example recap · fictional chat', 'Demo pregled · izmišljeni chat'],
  importOwn: ['Import your chat', 'Uvezi svoj chat'],
  instructions: ['How to export a chat', 'Kako izvesti chat'],
  iphone: ['Open a chat → tap its name → Export Chat → Without Media → Save to Files.', 'Otvori chat → dodirni naziv → Export Chat → Without Media → Save to Files.'],
  android: ['Open a chat → tap ⋮ → More → Export chat → Without media → save the file.', 'Otvori chat → dodirni ⋮ → More → Export chat → Without media → sačuvaj fajl.'],
  zipHint: ['Choose the exported .zip or .txt file. ZIP files open on this device.', 'Odaberi izvezeni .zip ili .txt fajl. ZIP se otvara na tvom uređaju.'],
  zipError: ['Could not open this ZIP. Try a new export or select the .txt inside.', 'ZIP se ne može otvoriti. Izvezi chat ponovo ili odaberi .txt iz arhive.'],
  zipTooLarge: ['This ZIP or its chat text is too large. Export again without media.', 'ZIP ili tekst chata je prevelik. Izvezi chat ponovo bez medija.'],
  zipNoChat: ['No .txt chat found in this ZIP. Choose a WhatsApp export.', 'U ZIP-u nema .txt chata. Odaberi WhatsApp izvoz.'],
  zipMultiple: ['This ZIP contains several .txt files. Extract and select the chat you want.', 'ZIP sadrži više .txt fajlova. Raspakuj ga i odaberi željeni chat.'],
  typeError: ['Choose a .txt or .zip WhatsApp chat export.', 'Odaberi WhatsApp izvoz u .txt ili .zip formatu.'],
  emptyError: ['This file is empty. Try exporting the chat again without media.', 'Fajl je prazan. Ponovo izvezi chat bez medija.'],
  formatError: ['No WhatsApp messages found. Export a chat without media and choose its .txt or .zip file.', 'Nema prepoznatih WhatsApp poruka. Izvezi chat bez medija i odaberi njegov .txt ili .zip fajl.'],
  chooseDateOrder: ['This file could use either date order. How does your export read 04/06?', 'Fajl može koristiti oba formata. Kako tvoj izvoz prikazuje 04/06?'],
  dateOrder: ['Date format', 'Format datuma'],
  selectDateOrder: ['Select a format', 'Odaberi format'],
  dayFirstExample: ['4 June', '4. juni'],
  monthFirstExample: ['6 April', '6. april'],
  continueImport: ['Show recap', 'Prikaži pregled'],
  mixedDates: ['The file contains conflicting date formats. Export the chat again as a single file.', 'Fajl sadrži različite formate datuma. Ponovo izvezi chat kao jedan fajl.'],
  readError: ['Could not read the file. Choose it again or export a fresh copy.', 'Fajl se ne može pročitati. Odaberi ga ponovo ili napravi novi izvoz.'],
  reading: ['Reading your chat…', 'Učitavam chat…'],
  language: ['Language', 'Jezik'],
  year: ['Year', 'Godina'],
  recap: ['Recap', 'Pregled'],
  messages: ['Messages exchanged', 'Razmijenjene poruke'],
  posts: ['messages', 'poruka'],
  first: ['Who texted first?', 'Ko je prvi pisao?'],
  break: ['Longest break', 'Najduža pauza'],
  noBreak: ['No gap between messages to show.', 'Nema razmaka između poruka za prikaz.'],
  starterRule: ['Counts the first message after more than 6 hours of silence.', 'Računa se prva poruka nakon više od 6 sati tišine.'],
  noStarters: ['No pause longer than 6 hours.', 'Nema pauze duže od 6 sati.'],
  tied: ['Joint lead', 'Dijele prvo mjesto'],
  details: ['More about your year', 'Još o vašem chatu'],
  talkative: ['Most talkative', 'Najviše poruka'],
  peak: ['Peak hour', 'Najaktivniji sat'],
  streak: ['Longest streak', 'Najduži niz'],
  replies: ['Average reply time', 'Prosječno vrijeme odgovora'],
  active: ['Active days', 'Aktivni dani'],
  words: ['Words exchanged', 'Razmijenjene riječi'],
  weekday: ['Busiest weekday', 'Najaktivniji dan u sedmici'],
  media: ['Media share', 'Udio medija'],
  average: ['Average messages per day', 'Prosjek poruka po danu'],
  yearAverage: ['Across the whole calendar year', 'Tokom cijele kalendarske godine'],
  dayAverage: ['per active day', 'po aktivnom danu'],
  mediaNote: ['media entries', 'medijskih zapisa'],
  busiest: ['Busiest date', 'Najaktivniji datum'],
  busiestMonth: ['Busiest month', 'Najaktivniji mjesec'],
  weekend: ['Weekend messages', 'Poruke vikendom'],
  lateNight: ['Late-night messages', 'Kasnonoćne poruke'],
  lateNightHours: ['22:00–03:59', '22:00–03:59'],
  months: ['Messages by month', 'Poruke po mjesecima'],
  people: ['Participants', 'Učesnici razgovora'],
  wordsNote: ['Top words', 'Najčešće riječi'],
  vibe: ['Top emojis and words', 'Najčešći emojiji i riječi'],
  longest: ['Longest messages', 'Najduže poruke'],
  wordUnit: ['words', 'riječi'],
  noText: ['No text messages to show.', 'Nema tekstualnih poruka za prikaz.'],
  noData: ['Not enough data', 'Nema dovoljno podataka'],
  shareRecap: ['Share your recap', 'Podijeli pregled'],
  story: ['Story', 'Story'],
  instagram: ['Instagram Story', 'Instagram Story'],
  instagramSteps: ['The URL is printed on the PNG. For a tappable link, paste it into Instagram’s Link sticker.', 'URL je ispisan na slici. Za link koji se može otvoriti zalijepi ga u Instagram naljepnicu Link.'],
  tryApp: ['Make your own recap', 'Napravi svoj pregled'],
  publicLinkPending: ['The public link appears here after the Vercel build has a production domain.', 'Javni link pojavit će se ovdje kad Vercel build dobije produkcijsku domenu.'],
  post: ['Post', 'Objava'],
  names: ['Full names', 'Puna imena'],
  initials: ['Initials', 'Inicijali'],
  nameDisplay: ['Name display', 'Prikaz imena'],
  cardFormat: ['Card format', 'Format kartice'],
  cardTheme: ['Card theme', 'Tema kartice'],
  silence: ['Longest silence', 'Najduža tišina'],
  resumedBy: ['First to text again', 'Ko se prvi javio'],
  noMessagesBetween: ['No messages between these dates', 'Bez poruka između ovih datuma'],
  share: ['Share', 'Podijeli'],
  download: ['Download PNG', 'Preuzmi PNG'],
  copy: ['Copy app link', 'Kopiraj link aplikacije'],
  close: ['Close', 'Zatvori'],
  preview: ['Preview of your share card', 'Pregled kartice za dijeljenje'],
  preparing: ['Preparing image…', 'Pripremam sliku…'],
  failed: ['Could not create the image. Try changing a card option or reopening the preview.', 'Slika se nije generisala. Promijeni opciju ili ponovo otvori pregled.'],
  shareFailed: ['Could not open sharing. You can download the PNG.', 'Dijeljenje se nije otvorilo. Možeš preuzeti PNG.'],
  shareUnavailable: ['Download the PNG to share it from this browser.', 'Preuzmi PNG za dijeljenje iz ovog preglednika.'],
  copied: ['App link copied.', 'Link aplikacije je kopiran.'],
  copyFailed: ['Copy the link from this field.', 'Kopiraj link iz ovog polja.'],
  appLink: ['App link', 'Link aplikacije'],
  shareTip: ['Only the stats and names shown here go into the image.', 'Na sliku idu samo prikazani podaci i imena.'],
};

const storageKey = 'chat-wrapped-language';

export function getLanguage() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'en' || saved === 'bs') return saved;
  } catch { /* Storage is optional. */ }
  return /^(bs|hr|sr)(-|$)/i.test(navigator.language) ? 'bs' : 'en';
}

export function saveLanguage(language) {
  try {
    localStorage.setItem(storageKey, language);
  } catch { /* Keep the current selection in memory. */ }
}

export function getCopy(language) {
  const locale = language === 'bs' ? 'bs-BA' : 'en';
  const copy = Object.fromEntries(Object.entries(phrases).map(([key, values]) => [key, values[Number(language === 'bs')]]));
  const unit = (name) => new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: 'short' }).format;
  const day = unit('day'), hour = unit('hour'), minute = unit('minute');
  return {
    ...copy,
    locale,
    number: new Intl.NumberFormat(locale).format,
    percent: new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format,
    date: new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format,
    days: day,
    duration(milliseconds) {
      const minutes = Math.floor(milliseconds / 60000);
      if (!minutes) return '< ' + minute(1);
      if (minutes < 60) return minute(minutes);
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return [hour(hours), minutes % 60 ? minute(minutes % 60) : ''].filter(Boolean).join(' ');
      return [day(Math.floor(hours / 24)), hours % 24 ? hour(hours % 24) : ''].filter(Boolean).join(' ');
    },
  };
}
