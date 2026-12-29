// Hard words from Form N-400, Part 11, explained simply in English and
// Spanish. General meanings only, not legal advice: how a term applies to
// one person's case is a question for an immigration attorney or a
// DOJ-accredited representative.

import type { N400Topic } from './n400'

export interface N400Term {
  term: string
  topic: N400Topic
  /** Part 11 item numbers where the word appears. */
  items: string[]
  en: string
  es: string
}

export const N400_TERMS_PATHS = { en: '/n-400-terms', es: '/es/terminos-n-400' } as const

export const N400_TERMS: N400Term[] = [
  { term: 'Lawful permanent resident', topic: 'taxes', items: ['4'], en: 'Someone allowed to live and work in the United States permanently: a green card holder.', es: 'Alguien con permiso para vivir y trabajar en Estados Unidos de forma permanente: quien tiene la tarjeta de residencia (green card).' },
  { term: 'Overdue taxes', topic: 'taxes', items: ['3'], en: 'Taxes that were not paid by the date they were due.', es: 'Impuestos que no se pagaron en la fecha en que se debían.' },
  { term: 'Nonresident alien', topic: 'taxes', items: ['4'], en: 'For taxes, a non-citizen who is treated as not living in the United States. The form asks if you called yourself one on a tax return after getting your green card.', es: 'En impuestos, un no ciudadano al que se trata como si no viviera en Estados Unidos. El formulario pregunta si te declaraste así en impuestos después de recibir tu tarjeta de residencia.' },
  { term: 'Totalitarian party', topic: 'groups', items: ['5.a'], en: 'A political party that rules alone, allows no opposition and tries to control every part of life.', es: 'Un partido político que gobierna solo, no permite oposición y trata de controlar todos los aspectos de la vida.' },
  { term: 'Advocated', topic: 'groups', items: ['5.b', '6.c'], en: 'Supported and promoted an idea or action. The form explains it this way itself.', es: 'Apoyar y promover una idea o acción. El propio formulario lo explica así.' },
  { term: 'Sabotage', topic: 'groups', items: ['5.b', '6.b'], en: 'Damaging or destroying something on purpose, often in secret, to cause harm or disruption.', es: 'Dañar o destruir algo a propósito, a menudo en secreto, para causar daño o desorden.' },
  { term: 'Conspired', topic: 'groups', items: ['6.c'], en: 'Planned with other people to do something illegal or harmful.', es: 'Planear con otras personas hacer algo ilegal o dañino.' },
  { term: 'Incited', topic: 'groups', items: ['6.c'], en: 'Encouraged or pushed other people to do something, usually something violent.', es: 'Animar o empujar a otras personas a hacer algo, normalmente algo violento.' },
  { term: 'Torture', topic: 'harm', items: ['7.a'], en: 'Causing someone severe pain or suffering on purpose.', es: 'Causar a alguien un dolor o sufrimiento grave a propósito.' },
  { term: 'Genocide', topic: 'harm', items: ['7.b'], en: 'Trying to destroy a national, ethnic, racial or religious group.', es: 'Intentar destruir a un grupo nacional, étnico, racial o religioso.' },
  { term: 'Consent', topic: 'harm', items: ['7.e'], en: 'Freely agreeing to something. The form explains "did not consent" as "did not agree".', es: 'Estar de acuerdo con algo libremente. El formulario explica "did not consent" como "no estuvo de acuerdo".' },
  { term: 'Persecution', topic: 'harm', items: ['7.g'], en: 'Hurting someone or making them suffer because of their race, religion, national origin, social group or political opinion. The form describes it this way without using the word.', es: 'Hacer daño o sufrir a alguien por su raza, religión, origen nacional, grupo social u opinión política. El formulario lo describe así sin usar la palabra.' },
  { term: 'Paramilitary unit', topic: 'armed', items: ['8.b', '12'], en: 'A group that acts like an army but is not part of a country\'s official military.', es: 'Un grupo que actúa como un ejército pero no forma parte de las fuerzas armadas oficiales de un país.' },
  { term: 'Vigilante unit', topic: 'armed', items: ['8.b'], en: 'A group of people who take the law into their own hands, without legal authority.', es: 'Un grupo de personas que toman la justicia por su cuenta, sin autoridad legal.' },
  { term: 'Guerrilla group', topic: 'armed', items: ['8.b'], en: 'A small armed group that fights against a government or army, often in irregular ways.', es: 'Un grupo armado pequeño que lucha contra un gobierno o ejército, a menudo de forma irregular.' },
  { term: 'Detained', topic: 'armed', items: ['9', '15.b'], en: 'Held somewhere and not allowed to leave. The form explains it as "forced to stay".', es: 'Retenido en un lugar sin poder salir. El formulario lo explica como "obligado a quedarse".' },
  { term: 'Conscripted', topic: 'armed', items: ['13'], en: 'Required to join a military or armed group.', es: 'Obligado a unirse a un ejército o grupo armado.' },
  { term: 'Hostilities', topic: 'armed', items: ['14'], en: 'Fighting in a war or armed conflict. The form includes jobs like carrying messages or supplies.', es: 'Combates en una guerra o conflicto armado. El formulario incluye tareas como llevar mensajes o suministros.' },
  { term: 'Cited', topic: 'crimes', items: ['15.b'], en: 'Given a citation: an official notice, such as a ticket, saying you broke a law.', es: 'Recibir una citación: un aviso oficial, como una multa, que dice que infringiste una ley.' },
  { term: 'Charged', topic: 'crimes', items: ['15.b'], en: 'Formally accused of a crime by the authorities.', es: 'Acusado formalmente de un delito por las autoridades.' },
  { term: 'Sealed or expunged record', topic: 'crimes', items: ['15'], en: 'A criminal record a court has hidden from the public or erased. The form says to list these crimes anyway.', es: 'Un antecedente penal que un tribunal ocultó al público o borró. El formulario dice que los incluyas de todos modos.' },
  { term: 'Diversion or deferred adjudication', topic: 'crimes', items: ['15'], en: 'Programs where a court delays or drops a case if you meet conditions, such as classes or community service. The form asks you to include these.', es: 'Programas en los que un tribunal pospone o retira un caso si cumples condiciones, como clases o servicio comunitario. El formulario pide que los incluyas.' },
  { term: 'Suspended sentence', topic: 'crimes', items: ['16'], en: 'A sentence a court gives but does not carry out, as long as you follow certain rules.', es: 'Una condena que el tribunal impone pero no se cumple, siempre que sigas ciertas reglas.' },
  { term: 'Probation', topic: 'crimes', items: ['16'], en: 'A period when someone convicted of a crime lives in the community under supervision instead of in jail.', es: 'Un período en que alguien condenado por un delito vive en la comunidad bajo supervisión en lugar de en la cárcel.' },
  { term: 'Parole (criminal)', topic: 'crimes', items: ['16'], en: 'Early release from prison under supervision. In item 16 it means criminal parole, which is different from immigration parole.', es: 'Salida anticipada de prisión bajo supervisión. En el punto 16 se refiere a la libertad condicional penal, que es distinta del "parole" migratorio.' },
  { term: 'Controlled substance', topic: 'conduct', items: ['17.b'], en: 'A drug or chemical whose making, sale and use the law restricts, such as many narcotics.', es: 'Una droga o sustancia química cuya fabricación, venta y uso restringe la ley, como muchos narcóticos.' },
  { term: 'Drug paraphernalia', topic: 'conduct', items: ['17.b'], en: 'Equipment used to make, hide or use illegal drugs.', es: 'Objetos que se usan para fabricar, esconder o consumir drogas ilegales.' },
  { term: 'Trafficked', topic: 'conduct', items: ['17.b'], en: 'Smuggled or sold illegally. The form uses it about drugs.', es: 'Contrabandeado o vendido ilegalmente. El formulario lo usa sobre las drogas.' },
  { term: 'Dependents', topic: 'conduct', items: ['17.g'], en: 'People who rely on you for financial support, such as your children.', es: 'Personas que dependen de ti económicamente, como tus hijos.' },
  { term: 'Alimony', topic: 'conduct', items: ['17.g'], en: 'Money a court orders one former spouse to pay the other after a divorce or separation.', es: 'Dinero que un tribunal ordena que un excónyuge pague al otro tras un divorcio o separación.' },
  { term: 'Misrepresentation', topic: 'conduct', items: ['17.h'], en: 'Giving false or misleading information.', es: 'Dar información falsa o engañosa.' },
  { term: 'Public benefit', topic: 'conduct', items: ['17.h'], en: 'Help paid for by the government, such as food assistance or health coverage.', es: 'Ayuda pagada por el gobierno, como asistencia alimentaria o cobertura médica.' },
  { term: 'Fraudulent', topic: 'honesty', items: ['18'], en: 'False on purpose, to trick someone.', es: 'Falso a propósito, para engañar a alguien.' },
  { term: 'Immigration benefit', topic: 'honesty', items: ['17.d', '19'], en: 'Something granted by immigration authorities, such as a visa, a green card or citizenship.', es: 'Algo que otorgan las autoridades de inmigración, como una visa, la tarjeta de residencia o la ciudadanía.' },
  { term: 'Removal proceedings', topic: 'removal', items: ['20'], en: 'A case in immigration court to decide whether someone must leave the United States. "Removal" is the current word for deportation.', es: 'Un caso en la corte de inmigración para decidir si alguien debe salir de Estados Unidos. "Removal" es la palabra actual para deportación.' },
  { term: 'Rescission', topic: 'removal', items: ['20'], en: 'A process to cancel someone\'s permanent resident status because it should not have been granted.', es: 'Un proceso para cancelar la residencia permanente de alguien porque no se le debió otorgar.' },
  { term: 'Selective Service', topic: 'military', items: ['22.a', '22.b'], en: 'The U.S. system that keeps a list of men who could be called to serve in the military in an emergency. Most men living in the U.S. must register between ages 18 and 25.', es: 'El sistema de EE. UU. que mantiene una lista de hombres a quienes se podría llamar al servicio militar en una emergencia. La mayoría de los hombres que viven en EE. UU. deben registrarse entre los 18 y los 25 años.' },
  { term: 'Drafted', topic: 'military', items: ['23'], en: 'Required by the government to join the military.', es: 'Obligado por el gobierno a entrar en las fuerzas armadas.' },
  { term: 'Exemption', topic: 'military', items: ['24'], en: 'Permission not to do something that is otherwise required, such as military service.', es: 'Permiso para no hacer algo que de otro modo es obligatorio, como el servicio militar.' },
  { term: 'Court-martial', topic: 'military', items: ['27'], en: 'A military court that tries members of the armed forces.', es: 'Un tribunal militar que juzga a miembros de las fuerzas armadas.' },
  { term: 'Discharge', topic: 'military', items: ['27', '28'], en: 'Leaving the military officially. A discharge can be honorable or less than honorable.', es: 'Salir oficialmente de las fuerzas armadas. La baja puede ser honorable o no honorable.' },
  { term: 'Deserted', topic: 'military', items: ['29'], en: 'Left the military without permission, intending not to return.', es: 'Dejar las fuerzas armadas sin permiso y con la intención de no volver.' },
  { term: 'Hereditary title', topic: 'oath', items: ['30.a'], en: 'A noble title passed down in a family, such as duke or countess. New citizens give these up.', es: 'Un título de nobleza que se hereda en la familia, como duque o condesa. Los nuevos ciudadanos renuncian a ellos.' },
  { term: 'Oath of Allegiance', topic: 'oath', items: ['32', '34'], en: 'The promise of loyalty to the United States you make at the naturalization ceremony. You become a citizen when you take it.', es: 'La promesa de lealtad a Estados Unidos que haces en la ceremonia de naturalización. Te conviertes en ciudadano al hacerla.' },
  { term: 'Bear arms', topic: 'oath', items: ['35'], en: 'Carry weapons, here meaning on behalf of the United States if the law requires it.', es: 'Portar armas, aquí por Estados Unidos si la ley lo exige.' },
  { term: 'Noncombatant service', topic: 'oath', items: ['36'], en: 'Work in the military that does not involve fighting, such as medical or support roles.', es: 'Trabajo en las fuerzas armadas que no incluye combatir, como funciones médicas o de apoyo.' },
  { term: 'Work of national importance', topic: 'oath', items: ['37'], en: 'Non-military work that the U.S. government says is important to the country, done under civilian direction.', es: 'Trabajo no militar que el gobierno de EE. UU. considera importante para el país, bajo dirección civil.' },
]
