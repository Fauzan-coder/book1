export const STORE_LINKS = [
  {
    id: 'amazon',
    name: 'Amazon — Book Edition',
    shortLabel: 'Amazon',
    subtitle: 'Order directly on Amazon (Print / Book)',
    cta: 'Buy on Amazon →',
    url: 'https://www.amazon.com/dp/B0HJQVRPL2',
    featured: false,
  },
  {
    id: 'kindle',
    name: 'Amazon — Kindle Edition',
    shortLabel: 'Kindle',
    subtitle: 'Instant delivery to your Kindle app or device',
    cta: 'Get Kindle →',
    url: 'https://www.amazon.com/dp/B0HTG28M46',
    featured: false,
  },
  {
    id: 'gumroad',
    name: 'Gumroad — Direct Edition',
    shortLabel: 'Gumroad',
    subtitle: 'Support the author directly with instant download',
    cta: 'Get on Gumroad →',
    url: 'https://fauzangolawala.gumroad.com/l/what-we-buried-alive',
    featured: true,
  },
];

export const CHARACTERS = [
  {
    index: '01 · THE ATTORNEY',
    name: 'Wren Vale',
    bio: 'Methodical, guarded, and built for hard defenses. She has spent twelve years counting missed birthdays and keeping her kitchen window locked—until a single voicemail undoes a decade of careful forgetting.',
  },
  {
    index: '02 · THE MISSING SISTER',
    name: 'June Vale',
    bio: 'Seventeen when her car was found beside the river. As a child, she refused to sleep with both feet under the blankets: “Emergency exit.” Twelve years later, her voice sounds older—and she is no longer alone.',
  },
  {
    index: '03 · THE CONFESSOR',
    name: 'Elias Thorne',
    bio: 'Restrained at a bolted metal table in Morrow County jail. He admits to killing Judge Arthur Alden without blinking—and refuses to explain why June’s bent-wing silver moth was in his truck twelve years ago unless Wren listens first.',
  },
  {
    index: '04 · THE BENEFACTOR',
    name: 'Judge Arthur Alden',
    bio: 'He bought Wren her first interview suit and visited her ailing mother every Sunday. Everyone in Bellweather owed him gratitude—until a keyed deadbolt beyond his service kitchen revealed what kindness costs.',
  },
];

export const QUOTES = [
  {
    text: '“After she disappeared, I dreamed about that foot. Never her face. Never the river where they found her car. Just the vulnerable curve of her heel in the dark, and my hand reaching across the space between our beds to cover it.”',
    cite: 'Chapter 01 · Twelve Years, One Voicemail',
  },
  {
    text: '“Twelve years is long enough for people to retire. Long enough for evidence to be moved to a basement. Long enough for a missing girl to become an anecdote someone tells the new officer taking over a desk.”',
    cite: 'Chapter 01 · Twelve Years, One Voicemail',
  },
  {
    text: '“At the end of the message. After June says, ‘No, don’t.’ Not static. Not a television. A child. The little girl. She repeated my name. Then she called me Mommy.”',
    cite: 'Chapter 01 · Twelve Years, One Voicemail',
  },
  {
    text: '“She said Iris was eleven and she couldn’t be there for another birthday.”',
    cite: 'Chapter 02 · Someone Gave Her My Name',
  },
];

export const VOICEMAIL_BEATS = [
  { atSec: 0, text: '[00:00] For two seconds, nothing. A scrape. Breathing...' },
  { atSec: 1.98, text: '[00:02] “Wren?”' },
  { atSec: 3.1, text: '[00:03] “No. No, don’t—”' },
  { atSec: 5.5, text: '[00:06] A sudden slam—something thin and muffled follows...' },
  { atSec: 6.15, text: '[00:06] “Wren? ... Mommy.”' },
];

export const WAVEFORM_BARS = [
  18, 14, 16, 22, 15, 19, 28, 16, 14, 24, 34, 62, 84, 54, 28, 22, 42, 76, 92, 68, 48, 86,
  96, 72, 40, 26, 20, 32, 58, 78, 52, 24, 18, 30, 56, 74, 60, 34, 20, 16, 14, 12, 10, 12,
];

export const EDITION_OPTIONS = [
  'Amazon Book Edition',
  'Kindle Edition',
  'Gumroad Direct Edition',
  'Advance / PDF Copy',
];

export const FAQ_ITEMS = [
  {
    id: 'faq-0',
    question: 'What is What We Buried Alive by Fabian Zaan about?',
    answer:
      'What We Buried Alive is a 29-chapter psychological thriller following defense attorney Wren Vale. Twelve years after her seventeen-year-old sister June vanished into the Bellweather river, Wren receives a chilling voicemail with June’s voice and a child whispering her name—the same morning her estranged ex confesses to killing the family’s longtime benefactor.',
  },
  {
    id: 'faq-1',
    question: 'Where can I buy What We Buried Alive (Amazon, Kindle, Gumroad)?',
    answer:
      'You can order the print edition on Amazon, read instantly on Amazon Kindle, or purchase the direct digital edition on Gumroad using the buttons on this page.',
  },
  {
    id: 'faq-2',
    question: 'Is What We Buried Alive a standalone psychological thriller?',
    answer:
      'Yes. It is a complete 261-page standalone psychological suspense novel with 29 chapters and a fully resolved ending—ideal for fans of dark domestic mysteries and twist-driven thriller books.',
  },
  {
    id: 'faq-3',
    question: 'Can I read a free sample chapter before buying?',
    answer:
      'Yes. Click "Read Chapter 01" anywhere on this page to read the opening pages of Chapter 01 (Twelve Years, One Voicemail) for free, or press Play above to hear the courthouse voicemail audio teaser.',
  },
];

export const CHAPTER_01_PARAGRAPHS = [
  { type: 'dropcap', text: 'The first time I hear my sister’s voice in twelve years, I’m standing in the courthouse bathroom trying to get another woman’s blood out of my cuff.' },
  { type: 'p', text: 'Cold water. Paper towel. Press, don’t rub. My mother taught me that. She taught me plenty of useful things before grief made her forget my name. How to lift a stain. How to stretch a chicken into three dinners. How to tell whether someone was lying by watching what they did with their hands.' },
  { type: 'p', text: '“Ms. Vale?”' },
  { type: 'p', text: 'A pair of black shoes appears beneath the stall door.' },
  { type: 'p', text: 'I stop scrubbing. “Yes.”' },
  { type: 'p', text: '“Security sent your phone up. Your office keeps calling.”' },
  { type: 'p', text: '“I’ll be there in a minute.”' },
  { type: 'p', text: 'A pause.' },
  { type: 'p', text: '“That wasn’t your fault in there.”' },
  { type: 'p', text: 'I look at the pink water dripping from my sleeve. The soap dispenser smells of artificial cherries. On the other side of the door, the bailiff waits for me to agree. My client’s mother had struck the edge of the defense table when her knees gave out. It was a small cut. Foreheads bleed dramatically. I’d told her that while holding my cuff against her skin, as though the amount of blood was the thing frightening her.' },
  { type: 'p', text: 'Her son had just been sentenced to twenty-six years. He was nineteen. When they took him away, he kept looking over his shoulder, trying to see if his mother had gotten up.' },
  { type: 'p', text: '“Ms. Vale?”' },
  { type: 'p', text: '“I heard you.”' },
  { type: 'p', text: 'I open the stall door. The bailiff hands me my phone, hesitates, then leaves. I go back to the basin and lay it on the dry edge while I give my cuff one last rinse. Eleven missed calls. Ten from my office. One from an unknown number. There is a voicemail.' },
  { type: 'p', text: 'I almost don’t play it.' },
  { type: 'p', text: 'Later, this is the part I keep returning to: how close I come to putting the phone in my bag. How ordinary the fluorescent lights are. How someone outside the bathroom is arguing about a parking ticket while my thumb hovers over a small blue triangle.' },
  { type: 'p', text: 'Then I press it.' },
  { type: 'p', text: 'For two seconds, nothing. A scrape. Breathing.' },
  { type: 'p', text: 'And a woman says, “Wren?”' },
  { type: 'p', text: 'My body recognizes her before I do. My fingers tighten around the phone.' },
  { type: 'p', text: '“No. No, don’t—”' },
  { type: 'p', text: 'Something thin and muffled follows: my name a second time, barely audible, then two blurred syllables. An echo, I think. Or a television somewhere behind her. The message ends. I play it again. Then again. On the fourth time, the tap is still running. I turn it off and stand there holding the phone until the screen goes dark.' },
  { type: 'p', text: 'My sister has been missing for twelve years and eight months. She was seventeen when she disappeared. In the voice message, she sounds older.' },
  { type: 'break' },
  { type: 'p', text: 'When we were children, June refused to sleep with both feet beneath the covers.' },
  { type: 'p', text: '“Emergency exit,” she explained.' },
  { type: 'p', text: '“For what?”' },
  { type: 'p', text: '“If something grabs me.”' },
  { type: 'p', text: 'We shared a room until I left for college. For years, I woke to the sight of one small bare foot hanging off the side of her bed. After she disappeared, I dreamed about that foot. Never her face. Never the river where they found her car. Just the vulnerable curve of her heel in the dark, and my hand reaching across the space between our beds to cover it.' },
  { type: 'p', text: 'My therapist once asked why I thought the dream stopped there. Because I never get to her, I said. She wrote something down. I hated her for that.' },
  { type: 'break' },
  { type: 'p', text: 'My assistant answers before the first ring finishes.' },
  { type: 'p', text: '“Where are you?”' },
  { type: 'p', text: '“Outside the courthouse.”' },
  { type: 'p', text: '“Please tell me you’re sitting down.”' },
  { type: 'p', text: '“Marisol. Did someone call the office about June?”' },
  { type: 'p', text: 'Silence.' },
  { type: 'p', text: '“Why?”' },
  { type: 'p', text: '“Did they?”' },
  { type: 'p', text: '“No.”' },
  { type: 'p', text: 'A bus exhales at the curb. People stream around me, impatient with the woman standing still.' },
  { type: 'p', text: '“Wren,” she says carefully, “Judge Alden was killed this morning.”' },
  { type: 'p', text: 'I look across the street. There is a little girl outside the bakery pulling a piece of bread apart for a pigeon. Her father holds the back of her coat so she won’t step into traffic. I watch his hand.' },
  { type: 'p', text: '“What?”' },
  { type: 'p', text: '“At his house. They haven’t released much.”' },
  { type: 'p', text: '“That’s not possible.”' },
  { type: 'p', text: 'It is a stupid thing to say. I have made a career out of things people insist cannot happen.' },
  { type: 'p', text: '“He called yesterday,” I tell her. “I didn’t call him back.”' },
  { type: 'p', text: 'Arthur Alden bought me my first proper interview suit. He stood beside my mother when the police searched the river. After she became ill, he visited every Sunday, even when she began calling him by my father’s name. Yesterday, he left a message asking whether I was eating enough. I’d deleted it halfway through.' },
  { type: 'p', text: 'Marisol says something I miss.' },
  { type: 'p', text: '“Say that again.”' },
  { type: 'p', text: '“They arrested someone.”' },
  { type: 'p', text: 'The little girl drops her bread. The pigeons descend all at once, and her father lifts her into his arms.' },
  { type: 'p', text: '“Who?”' },
  { type: 'p', text: 'Another silence. This one has weight.' },
  { type: 'p', text: '“Elias Thorne.”' },
];
