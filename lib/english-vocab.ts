// The USCIS Reading and Writing Vocabulary for the Naturalization Test
// (rev. 07/14), as published at uscis.gov, grouped under USCIS's own
// headings. The Spanish meanings are ours, for the Spanish pages.

export interface VocabWord {
  word: string
  es: string
}

export interface VocabGroup {
  heading: { en: string; es: string }
  words: VocabWord[]
}

export const READING_VOCAB_URL =
  'https://www.uscis.gov/sites/default/files/document/questions-and-answers/reading_vocab.txt'
export const WRITING_VOCAB_URL =
  'https://www.uscis.gov/sites/default/files/document/questions-and-answers/writing_vocab.txt'

const HOLIDAYS: VocabWord[] = [
  { word: "Presidents' Day", es: 'Día de los Presidentes' },
  { word: 'Memorial Day', es: 'Día de los Caídos' },
  { word: 'Flag Day', es: 'Día de la Bandera' },
  { word: 'Independence Day', es: 'Día de la Independencia' },
  { word: 'Labor Day', es: 'Día del Trabajo' },
  { word: 'Columbus Day', es: 'Día de Colón' },
  { word: 'Thanksgiving', es: 'Día de Acción de Gracias' },
]

export const READING_VOCAB: VocabGroup[] = [
  {
    heading: { en: 'People', es: 'Personas' },
    words: [
      { word: 'Abraham Lincoln', es: 'Abraham Lincoln' },
      { word: 'George Washington', es: 'George Washington' },
    ],
  },
  {
    heading: { en: 'Civics', es: 'Educación cívica' },
    words: [
      { word: 'American flag', es: 'la bandera estadounidense' },
      { word: 'Bill of Rights', es: 'la Carta de Derechos' },
      { word: 'capital', es: 'la capital' },
      { word: 'citizen', es: 'ciudadano' },
      { word: 'city', es: 'la ciudad' },
      { word: 'Congress', es: 'el Congreso' },
      { word: 'country', es: 'el país' },
      { word: 'Father of Our Country', es: 'Padre de Nuestra Patria' },
      { word: 'government', es: 'el gobierno' },
      { word: 'President', es: 'el presidente' },
      { word: 'right', es: 'el derecho' },
      { word: 'Senators', es: 'los senadores' },
      { word: 'state/states', es: 'estado, estados' },
      { word: 'White House', es: 'la Casa Blanca' },
    ],
  },
  {
    heading: { en: 'Places', es: 'Lugares' },
    words: [
      { word: 'America', es: 'América' },
      { word: 'United States', es: 'Estados Unidos' },
      { word: 'U.S.', es: 'EE. UU.' },
    ],
  },
  { heading: { en: 'Holidays', es: 'Días festivos' }, words: HOLIDAYS },
  {
    heading: { en: 'Question words', es: 'Palabras para preguntar' },
    words: [
      { word: 'How', es: 'cómo' },
      { word: 'What', es: 'qué' },
      { word: 'When', es: 'cuándo' },
      { word: 'Where', es: 'dónde' },
      { word: 'Who', es: 'quién' },
      { word: 'Why', es: 'por qué' },
    ],
  },
  {
    heading: { en: 'Verbs', es: 'Verbos' },
    words: [
      { word: 'can', es: 'poder' },
      { word: 'come', es: 'venir' },
      { word: 'do/does', es: 'hacer (y para hacer preguntas)' },
      { word: 'elects', es: 'elige' },
      { word: 'have/has', es: 'tener, tiene' },
      { word: 'is/are/was/be', es: 'ser o estar' },
      { word: 'lives/lived', es: 'vive, vivió' },
      { word: 'meet', es: 'reunirse' },
      { word: 'name', es: 'nombrar' },
      { word: 'pay', es: 'pagar' },
      { word: 'vote', es: 'votar' },
      { word: 'want', es: 'querer' },
    ],
  },
  {
    heading: { en: 'Other (function)', es: 'Otras (palabras de función)' },
    words: [
      { word: 'a', es: 'un, una' },
      { word: 'for', es: 'para, por' },
      { word: 'here', es: 'aquí' },
      { word: 'in', es: 'en' },
      { word: 'of', es: 'de' },
      { word: 'on', es: 'en, sobre' },
      { word: 'the', es: 'el, la, los, las' },
      { word: 'to', es: 'a, para' },
      { word: 'we', es: 'nosotros' },
    ],
  },
  {
    heading: { en: 'Other (content)', es: 'Otras (palabras de contenido)' },
    words: [
      { word: 'colors', es: 'los colores' },
      { word: 'dollar bill', es: 'el billete de un dólar' },
      { word: 'first', es: 'primero' },
      { word: 'largest', es: 'el más grande' },
      { word: 'many', es: 'muchos' },
      { word: 'most', es: 'la mayoría, el más' },
      { word: 'north', es: 'el norte' },
      { word: 'one', es: 'uno' },
      { word: 'people', es: 'la gente' },
      { word: 'second', es: 'segundo' },
      { word: 'south', es: 'el sur' },
    ],
  },
]

export const WRITING_VOCAB: VocabGroup[] = [
  {
    heading: { en: 'People', es: 'Personas' },
    words: [
      { word: 'Adams', es: 'Adams' },
      { word: 'Lincoln', es: 'Lincoln' },
      { word: 'Washington', es: 'Washington' },
    ],
  },
  {
    heading: { en: 'Civics', es: 'Educación cívica' },
    words: [
      { word: 'American Indians', es: 'los indígenas americanos' },
      { word: 'capital', es: 'la capital' },
      { word: 'citizens', es: 'los ciudadanos' },
      { word: 'Civil War', es: 'la Guerra Civil' },
      { word: 'Congress', es: 'el Congreso' },
      { word: 'Father of Our Country', es: 'Padre de Nuestra Patria' },
      { word: 'flag', es: 'la bandera' },
      { word: 'free', es: 'libre' },
      { word: 'freedom of speech', es: 'la libertad de expresión' },
      { word: 'President', es: 'el presidente' },
      { word: 'right', es: 'el derecho' },
      { word: 'Senators', es: 'los senadores' },
      { word: 'state/states', es: 'estado, estados' },
      { word: 'White House', es: 'la Casa Blanca' },
    ],
  },
  {
    heading: { en: 'Places', es: 'Lugares' },
    words: [
      { word: 'Alaska', es: 'Alaska' },
      { word: 'California', es: 'California' },
      { word: 'Canada', es: 'Canadá' },
      { word: 'Delaware', es: 'Delaware' },
      { word: 'Mexico', es: 'México' },
      { word: 'New York City', es: 'la ciudad de Nueva York' },
      { word: 'United States', es: 'Estados Unidos' },
      { word: 'Washington', es: 'Washington (el estado)' },
      { word: 'Washington, D.C.', es: 'Washington, D.C.' },
    ],
  },
  {
    heading: { en: 'Months', es: 'Meses' },
    words: [
      { word: 'February', es: 'febrero' },
      { word: 'May', es: 'mayo' },
      { word: 'June', es: 'junio' },
      { word: 'July', es: 'julio' },
      { word: 'September', es: 'septiembre' },
      { word: 'October', es: 'octubre' },
      { word: 'November', es: 'noviembre' },
    ],
  },
  { heading: { en: 'Holidays', es: 'Días festivos' }, words: HOLIDAYS },
  {
    heading: { en: 'Verbs', es: 'Verbos' },
    words: [
      { word: 'can', es: 'poder' },
      { word: 'come', es: 'venir' },
      { word: 'elect', es: 'elegir' },
      { word: 'have/has', es: 'tener, tiene' },
      { word: 'is/was/be', es: 'ser o estar' },
      { word: 'lives/lived', es: 'vive, vivió' },
      { word: 'meets', es: 'se reúne' },
      { word: 'pay', es: 'pagar' },
      { word: 'vote', es: 'votar' },
      { word: 'want', es: 'querer' },
    ],
  },
  {
    heading: { en: 'Other (function)', es: 'Otras (palabras de función)' },
    words: [
      { word: 'and', es: 'y' },
      { word: 'during', es: 'durante' },
      { word: 'for', es: 'para, por' },
      { word: 'here', es: 'aquí' },
      { word: 'in', es: 'en' },
      { word: 'of', es: 'de' },
      { word: 'on', es: 'en, sobre' },
      { word: 'the', es: 'el, la, los, las' },
      { word: 'to', es: 'a, para' },
      { word: 'we', es: 'nosotros' },
    ],
  },
  {
    heading: { en: 'Other (content)', es: 'Otras (palabras de contenido)' },
    words: [
      { word: 'blue', es: 'azul' },
      { word: 'dollar bill', es: 'el billete de un dólar' },
      { word: 'fifty/50', es: 'cincuenta' },
      { word: 'first', es: 'primero' },
      { word: 'largest', es: 'el más grande' },
      { word: 'most', es: 'la mayoría, el más' },
      { word: 'north', es: 'el norte' },
      { word: 'one', es: 'uno' },
      { word: 'one hundred/100', es: 'cien' },
      { word: 'people', es: 'la gente' },
      { word: 'red', es: 'rojo' },
      { word: 'second', es: 'segundo' },
      { word: 'south', es: 'el sur' },
      { word: 'taxes', es: 'los impuestos' },
      { word: 'white', es: 'blanco' },
    ],
  },
]

export const VOCAB_PATHS = {
  reading: { en: '/reading-vocabulary', es: '/es/vocabulario-de-lectura' },
  writing: { en: '/writing-vocabulary', es: '/es/vocabulario-de-escritura' },
} as const
