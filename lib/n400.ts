// The yes/no questions from Part 11 of Form N-400 (edition 01/30/26, the
// edition USCIS requires from January 19, 2027), copied word for word,
// with a plain explanation of what each one asks. Explanations stay close
// to the form's own wording and never say how anyone should answer.
//
// Officers go through these at the interview, often in their own words.
// Someone who filed an older edition is asked the questions on the form
// they filed, which can differ slightly.

export const N400_EDITION = '01/30/26'
export const N400_FORM_URL = 'https://www.uscis.gov/n-400'
export const FREE_N400 = 12

export type N400Topic =
  | 'citizenship'
  | 'taxes'
  | 'groups'
  | 'harm'
  | 'armed'
  | 'crimes'
  | 'conduct'
  | 'honesty'
  | 'removal'
  | 'military'
  | 'oath'

export const N400_TOPICS: Record<N400Topic, { en: string; es: string }> = {
  citizenship: { en: 'Claiming citizenship or voting', es: 'Decir que eres ciudadano o votar' },
  taxes: { en: 'Taxes', es: 'Impuestos' },
  groups: { en: 'Communist, totalitarian or violent groups', es: 'Grupos comunistas, totalitarios o violentos' },
  harm: { en: 'Hurting or persecuting people', es: 'Hacer daño o perseguir a personas' },
  armed: { en: 'Weapons, armed groups and detention', es: 'Armas, grupos armados y detención' },
  crimes: { en: 'Crimes and arrests', es: 'Delitos y arrestos' },
  conduct: { en: 'Drugs, marriage, money and other conduct', es: 'Drogas, matrimonio, dinero y otras conductas' },
  honesty: { en: 'Lying or false information', es: 'Mentir o dar información falsa' },
  removal: { en: 'Deportation', es: 'Deportación' },
  military: { en: 'Selective Service and the U.S. military', es: 'Servicio Selectivo y las fuerzas armadas' },
  oath: { en: 'The Oath of Allegiance', es: 'El Juramento de Lealtad' },
}

export interface N400Question {
  /** Item number on the form, such as "15.b". */
  item: string
  topic: N400Topic
  /** The question as printed on the form. */
  text: string
  en: string
  es: string
}

const EVER_GROUP =
  'Have you EVER been a member of, involved in, or in any way associated with, or have you EVER provided money, a thing of value, services or labor, or any other assistance or support to a group that:'
const EVER_DID =
  'Have you EVER ordered, incited, called for, committed, assisted, helped with, or otherwise participated in any of the following:'

export const N400_QUESTIONS: N400Question[] = [
  {
    item: '1',
    topic: 'citizenship',
    text: 'Have you EVER claimed to be a U.S. citizen (in writing or any other way)?',
    en: 'Asks if you have ever said you were a U.S. citizen when you were not, for example on a form or out loud.',
    es: 'Pregunta si alguna vez dijiste que eras ciudadano de EE. UU. sin serlo, por ejemplo en un formulario o de palabra.',
  },
  {
    item: '2',
    topic: 'citizenship',
    text: 'Have you EVER registered to vote or voted in any Federal, state, or local election in the United States?',
    en: 'Asks if you have ever registered to vote or voted in a U.S. election. The form says you can answer "No" if you only voted lawfully in a local election where non-citizens are allowed to vote.',
    es: 'Pregunta si alguna vez te registraste para votar o votaste en una elección de EE. UU. El formulario dice que puedes responder "No" si solo votaste legalmente en una elección local donde los no ciudadanos pueden votar.',
  },
  {
    item: '3',
    topic: 'taxes',
    text: 'Do you currently owe any overdue Federal, state, or local taxes in the United States?',
    en: 'Asks if, right now, you owe taxes that are past their due date. "Overdue" means late.',
    es: 'Pregunta si ahora mismo debes impuestos que ya pasaron su fecha de pago. "Overdue" significa atrasado.',
  },
  {
    item: '4',
    topic: 'taxes',
    text: 'Since you became a lawful permanent resident, have you called yourself a "nonresident alien" on a Federal, state, or local tax return or decided not to file a tax return because you considered yourself to be a nonresident?',
    en: 'Asks if, since getting your green card, you said on a tax return that you were not a U.S. resident, or skipped filing taxes because you thought you were not a resident.',
    es: 'Pregunta si, desde que recibiste tu tarjeta de residencia, dijiste en una declaración de impuestos que no eras residente de EE. UU., o no presentaste impuestos porque pensabas que no eras residente.',
  },
  {
    item: '5.a',
    topic: 'groups',
    text: 'Have you EVER been a member of, involved in, or in any way associated with any Communist or totalitarian party anywhere in the world?',
    en: 'Asks if you have ever been part of, or connected in any way to, a Communist party or a totalitarian party (one that allows no other parties and controls everything), in any country.',
    es: 'Pregunta si alguna vez formaste parte de un partido comunista o totalitario (uno que no permite otros partidos y lo controla todo), o tuviste alguna relación con él, en cualquier país.',
  },
  {
    item: '5.b',
    topic: 'groups',
    text: 'Have you EVER advocated (supported and promoted) any of the following, or been a member of, involved in, or in any way associated with any group anywhere in the world that advocated any of the following: opposition to all organized government; world communism; the establishment in the United States of a totalitarian dictatorship; the overthrow by force or violence or other unconstitutional means of the Government of the United States or all forms of law; the unlawful assaulting or killing of any officer or officers of the Government of the United States or of any other organized government because of their official character; the unlawful damage, injury, or destruction of property; or sabotage?',
    en: 'Asks if you, or any group you were part of, ever supported things like overthrowing the U.S. government by force, attacking or killing government officials, destroying property, or sabotage (secretly damaging things to cause harm).',
    es: 'Pregunta si tú, o algún grupo del que formaste parte, apoyaron cosas como derrocar al gobierno de EE. UU. por la fuerza, atacar o matar a funcionarios del gobierno, destruir propiedad o el sabotaje (dañar cosas en secreto para causar daño).',
  },
  {
    item: '6.a',
    topic: 'groups',
    text: `${EVER_GROUP} Used a weapon or explosive with intent to harm another person or cause damage to property?`,
    en: 'Asks if you were ever part of, or gave money or help to, a group that used weapons or explosives to hurt people or damage property.',
    es: 'Pregunta si alguna vez formaste parte de un grupo que usó armas o explosivos para herir a personas o dañar propiedad, o si le diste dinero o ayuda.',
  },
  {
    item: '6.b',
    topic: 'groups',
    text: `${EVER_GROUP} Engaged (participated) in kidnapping, assassination, or hijacking or sabotage of an airplane, ship, vehicle, or other mode of transportation?`,
    en: 'Asks if you were ever part of, or gave money or help to, a group that kidnapped people, killed someone for political reasons (assassination), or took over or damaged a plane, ship or vehicle.',
    es: 'Pregunta si alguna vez formaste parte de un grupo que secuestró a personas, asesinó a alguien por motivos políticos o tomó o dañó un avión, barco o vehículo, o si le diste dinero o ayuda.',
  },
  {
    item: '6.c',
    topic: 'groups',
    text: `${EVER_GROUP} Threatened, attempted (tried), conspired (planned with others), prepared, planned, advocated for, or incited (encouraged) others to commit any of the acts listed in Item Numbers 6.a. or 6.b.?`,
    en: 'Asks if you were ever part of, or helped, a group that threatened, planned or encouraged the violent acts in the two questions before.',
    es: 'Pregunta si alguna vez formaste parte de un grupo que amenazó, planeó o animó a otros a cometer los actos violentos de las dos preguntas anteriores, o si lo ayudaste.',
  },
  {
    item: '7.a',
    topic: 'harm',
    text: `${EVER_DID} Torture?`,
    en: 'Asks if you have ever taken part in torture (causing someone severe pain on purpose), including ordering it or helping with it.',
    es: 'Pregunta si alguna vez participaste en tortura (causar a alguien un dolor grave a propósito), incluido ordenarla o ayudar con ella.',
  },
  {
    item: '7.b',
    topic: 'harm',
    text: `${EVER_DID} Genocide?`,
    en: 'Asks if you have ever taken part in genocide (trying to destroy a whole national, ethnic, racial or religious group), including ordering it or helping with it.',
    es: 'Pregunta si alguna vez participaste en un genocidio (intentar destruir a todo un grupo nacional, étnico, racial o religioso), incluido ordenarlo o ayudar con él.',
  },
  {
    item: '7.c',
    topic: 'harm',
    text: `${EVER_DID} Killing or trying to kill any person?`,
    en: 'Asks if you have ever killed or tried to kill anyone, or ordered or helped someone else do it.',
    es: 'Pregunta si alguna vez mataste o intentaste matar a alguien, o si lo ordenaste o ayudaste a otra persona a hacerlo.',
  },
  {
    item: '7.d',
    topic: 'harm',
    text: `${EVER_DID} Intentionally and severely injuring or trying to injure any person?`,
    en: 'Asks if you have ever badly hurt someone on purpose, or tried to, or ordered or helped someone else do it.',
    es: 'Pregunta si alguna vez heriste gravemente a alguien a propósito, o lo intentaste, o lo ordenaste o ayudaste a otra persona a hacerlo.',
  },
  {
    item: '7.e',
    topic: 'harm',
    text: `${EVER_DID} Any kind of sexual contact or activity with any person who did not consent (did not agree) or was unable to consent (could not agree), or was being forced or threatened by you or by someone else?`,
    en: 'Asks if you have ever had any sexual contact with someone who did not agree, could not agree, or was forced or threatened, or helped someone else do this.',
    es: 'Pregunta si alguna vez tuviste contacto sexual con alguien que no estuvo de acuerdo, no podía estar de acuerdo o fue forzado o amenazado, o si ayudaste a otra persona a hacerlo.',
  },
  {
    item: '7.f',
    topic: 'harm',
    text: `${EVER_DID} Not letting someone practice his or her religion?`,
    en: 'Asks if you have ever stopped someone from practicing their religion, or ordered or helped someone else do it.',
    es: 'Pregunta si alguna vez impediste que alguien practicara su religión, o si lo ordenaste o ayudaste a otra persona a hacerlo.',
  },
  {
    item: '7.g',
    topic: 'harm',
    text: `${EVER_DID} Causing harm or suffering to any person because of his or her race, religion, national origin, membership in a particular social group, or political opinion?`,
    en: 'Asks if you have ever hurt or caused suffering to someone because of their race, religion, country of origin, social group or political views (persecution), or helped someone else do it.',
    es: 'Pregunta si alguna vez hiciste daño o causaste sufrimiento a alguien por su raza, religión, país de origen, grupo social u opiniones políticas (persecución), o si ayudaste a otra persona a hacerlo.',
  },
  {
    item: '8.a',
    topic: 'armed',
    text: 'Have you EVER served in, been a member of, assisted (helped), or participated in any military or police unit?',
    en: 'Asks if you have ever served in or helped any military or police unit, in any country. If yes, the form asks for the country, unit, your rank and dates.',
    es: 'Pregunta si alguna vez serviste en una unidad militar o policial de cualquier país, o la ayudaste. Si es así, el formulario pide el país, la unidad, tu rango y las fechas.',
  },
  {
    item: '8.b',
    topic: 'armed',
    text: 'Have you EVER served in, been a member of, assisted (helped), or participated in any armed group (a group that carries weapons), for example: paramilitary unit (a group of people who act like a military group but are not part of the official military), self-defense unit, vigilante unit, rebel group, or guerrilla group?',
    en: 'Asks if you have ever been part of or helped a group with weapons that is not an official military, such as a rebel, guerrilla, self-defense or vigilante group.',
    es: 'Pregunta si alguna vez formaste parte de un grupo armado que no es un ejército oficial, como un grupo rebelde, guerrillero, de autodefensa o de vigilantes, o si lo ayudaste.',
  },
  {
    item: '9',
    topic: 'armed',
    text: 'Have you EVER worked, volunteered, or otherwise served in a place where people were detained (forced to stay), for example, a prison, jail, prison camp (a camp where prisoners of war or political prisoners are kept), detention facility, or labor camp, or have you EVER directed or participated in any other activity that involved detaining people?',
    en: 'Asks if you have ever worked or volunteered in a place where people were held against their will, such as a prison, jail or camp, or took part in holding people.',
    es: 'Pregunta si alguna vez trabajaste o fuiste voluntario en un lugar donde retenían a personas contra su voluntad, como una prisión, cárcel o campo, o si participaste en retener a personas.',
  },
  {
    item: '10.a',
    topic: 'armed',
    text: 'Were you EVER a part of any group, or did you EVER help any group, unit, or organization that used a weapon against any person, or threatened to do so?',
    en: 'Asks if you were ever part of, or helped, any group that used a weapon against a person or threatened to. If yes, the form asks two follow-up questions about whether you did so yourself.',
    es: 'Pregunta si alguna vez formaste parte de un grupo que usó un arma contra una persona o amenazó con hacerlo, o si lo ayudaste. Si es así, el formulario hace dos preguntas más sobre si tú lo hiciste.',
  },
  {
    item: '11',
    topic: 'armed',
    text: 'Have you EVER sold, provided, or transported weapons, or assisted any person in selling, providing, or transporting weapons, which you knew or believed would be used against another person?',
    en: 'Asks if you have ever sold, given or moved weapons, or helped someone do it, when you knew or believed they would be used against people.',
    es: 'Pregunta si alguna vez vendiste, diste o transportaste armas, o ayudaste a alguien a hacerlo, sabiendo o creyendo que se usarían contra personas.',
  },
  {
    item: '12',
    topic: 'armed',
    text: 'Have you EVER received any weapons training, paramilitary training, or other military-type training?',
    en: 'Asks if you have ever been trained to use weapons or had military-style training, in any country.',
    es: 'Pregunta si alguna vez recibiste entrenamiento con armas o entrenamiento de tipo militar, en cualquier país.',
  },
  {
    item: '13',
    topic: 'armed',
    text: 'Have you EVER recruited (asked), enlisted (signed up), conscripted (required to join), or used any person under 15 years of age to serve in or help an armed group, or attempted or worked with others to do so?',
    en: 'Asks if you have ever brought a child under 15 into an armed group, or tried to.',
    es: 'Pregunta si alguna vez reclutaste o usaste a un menor de 15 años en un grupo armado, o lo intentaste.',
  },
  {
    item: '14',
    topic: 'armed',
    text: 'Have you EVER used any person under 15 years of age to take part in hostilities or attempted or worked with others to do so?',
    en: 'Asks if you have ever used a child under 15 in fighting, including as a messenger or to carry supplies, or tried to.',
    es: 'Pregunta si alguna vez usaste a un menor de 15 años en combates, incluso como mensajero o para llevar suministros, o lo intentaste.',
  },
  {
    item: '15.a',
    topic: 'crimes',
    text: 'Have you EVER committed, agreed to commit, asked someone else to commit, helped commit, or tried to commit a crime or offense for which you were NOT arrested?',
    en: 'Asks if you have ever done, tried or helped with a crime or offense, anywhere in the world, even if you were never arrested for it.',
    es: 'Pregunta si alguna vez cometiste, intentaste o ayudaste a cometer un delito o infracción, en cualquier país, aunque nunca te arrestaran por ello.',
  },
  {
    item: '15.b',
    topic: 'crimes',
    text: 'Have you EVER been arrested, cited, detained or confined by any law enforcement officer, military official (in the U.S. or elsewhere), or immigration official for any reason, or been charged with a crime or offense?',
    en: 'Asks if you have ever been arrested, given a citation (a ticket), held by police, military or immigration officials, or charged with a crime, for any reason. The form says to include records that were sealed or cleared.',
    es: 'Pregunta si alguna vez te arrestaron, te dieron una citación (una multa), te retuvo la policía, el ejército o inmigración, o te acusaron de un delito, por cualquier motivo. El formulario dice que incluyas antecedentes sellados o borrados.',
  },
  {
    item: '16',
    topic: 'crimes',
    text: 'If you received a suspended sentence, were placed on probation, or were paroled, have you completed your suspended sentence, probation, or parole?',
    en: 'Only if you had a suspended sentence, probation or parole: asks if you have finished it.',
    es: 'Solo si tuviste una sentencia suspendida, libertad condicional o libertad bajo palabra: pregunta si ya la terminaste.',
  },
  {
    item: '17.a',
    topic: 'conduct',
    text: 'Have you EVER engaged in prostitution, attempted to procure or import prostitutes or persons for the purpose of prostitution, or received any proceeds or money from prostitution?',
    en: 'Asks if you have ever been involved in prostitution (sex for money), brought people in for it, or received money from it.',
    es: 'Pregunta si alguna vez participaste en la prostitución (sexo por dinero), trajiste personas para ello o recibiste dinero de ello.',
  },
  {
    item: '17.b',
    topic: 'conduct',
    text: 'Have you EVER manufactured, cultivated, produced, distributed, dispensed, sold, or smuggled (trafficked) any controlled substances, illegal drugs, narcotics, or drug paraphernalia in violation of any law or regulation of a U.S. state, the United States, or a foreign country?',
    en: 'Asks if you have ever made, grown, sold, given out or smuggled illegal drugs or drug equipment against the law of any state or country.',
    es: 'Pregunta si alguna vez fabricaste, cultivaste, vendiste, distribuiste o contrabandeaste drogas ilegales o artículos para drogas en contra de la ley de algún estado o país.',
  },
  {
    item: '17.c',
    topic: 'conduct',
    text: 'Have you EVER been married to more than one person at the same time?',
    en: 'Asks if you have ever been married to two or more people at the same time.',
    es: 'Pregunta si alguna vez estuviste casado con dos o más personas al mismo tiempo.',
  },
  {
    item: '17.d',
    topic: 'conduct',
    text: 'Have you EVER married someone in order to obtain an immigration benefit?',
    en: 'Asks if you ever married someone so that you could get an immigration benefit, such as a green card.',
    es: 'Pregunta si alguna vez te casaste con alguien para obtener un beneficio migratorio, como la tarjeta de residencia.',
  },
  {
    item: '17.e',
    topic: 'conduct',
    text: 'Have you EVER helped anyone to enter, or try to enter, the United States illegally?',
    en: 'Asks if you have ever helped someone come into the United States illegally, or try to.',
    es: 'Pregunta si alguna vez ayudaste a alguien a entrar ilegalmente a Estados Unidos, o a intentarlo.',
  },
  {
    item: '17.f',
    topic: 'conduct',
    text: 'Have you EVER gambled illegally or received income from illegal gambling?',
    en: 'Asks if you have ever gambled (bet money) illegally or earned money from illegal gambling.',
    es: 'Pregunta si alguna vez apostaste dinero de forma ilegal o ganaste dinero con apuestas ilegales.',
  },
  {
    item: '17.g',
    topic: 'conduct',
    text: 'Have you EVER failed to support your dependents (pay child support) or to pay alimony (court-ordered financial support after divorce or separation)?',
    en: 'Asks if you have ever not paid support you owed to people who depend on you, such as child support, or alimony a court ordered after a divorce or separation.',
    es: 'Pregunta si alguna vez no pagaste la manutención que debías a las personas que dependen de ti, como la pensión de los hijos, o la pensión que ordenó un tribunal tras un divorcio o separación.',
  },
  {
    item: '17.h',
    topic: 'conduct',
    text: 'Have you EVER made any misrepresentation to obtain any public benefit in the United States?',
    en: 'Asks if you have ever given false or misleading information to get a government benefit in the United States.',
    es: 'Pregunta si alguna vez diste información falsa o engañosa para recibir un beneficio público del gobierno en Estados Unidos.',
  },
  {
    item: '18',
    topic: 'honesty',
    text: 'Have you EVER given any U.S. Government officials any information or documentation that was false, fraudulent, or misleading?',
    en: 'Asks if you have ever given U.S. government officials information or documents that were false, fake or misleading.',
    es: 'Pregunta si alguna vez diste a funcionarios del gobierno de EE. UU. información o documentos falsos, fraudulentos o engañosos.',
  },
  {
    item: '19',
    topic: 'honesty',
    text: 'Have you EVER lied to any U.S. Government officials to gain entry or admission into the United States or to gain immigration benefits while in the United States?',
    en: 'Asks if you have ever lied to U.S. government officials to get into the country or to get an immigration benefit.',
    es: 'Pregunta si alguna vez mentiste a funcionarios del gobierno de EE. UU. para entrar al país o para obtener un beneficio migratorio.',
  },
  {
    item: '20',
    topic: 'removal',
    text: 'Have you EVER been placed in removal, rescission, or deportation proceedings?',
    en: 'Asks if the government has ever started a case to remove (deport) you or to take away your green card.',
    es: 'Pregunta si el gobierno alguna vez inició un proceso para expulsarte (deportarte) o para quitarte la tarjeta de residencia.',
  },
  {
    item: '21',
    topic: 'removal',
    text: 'Have you EVER been removed or deported from the United States?',
    en: 'Asks if you have ever been deported, or removed, from the United States.',
    es: 'Pregunta si alguna vez te deportaron o expulsaron de Estados Unidos.',
  },
  {
    item: '22.a',
    topic: 'military',
    text: 'Are you a male who lived in the United States at any time between your 18th and 26th birthdays?',
    en: 'Asks if you are a man who lived in the U.S. at any time from age 18 to 25. The form says not to answer "Yes" if you were in the U.S. only on a temporary (nonimmigrant) visa that whole time.',
    es: 'Pregunta si eres un hombre que vivió en EE. UU. en algún momento entre los 18 y los 25 años. El formulario dice que no respondas "Sí" si estuviste en EE. UU. solo con una visa temporal (de no inmigrante) todo ese tiempo.',
  },
  {
    item: '22.b',
    topic: 'military',
    text: 'If you answered "Yes," to Item Number 22.a., did you register for the Selective Service?',
    en: 'Asks if you registered with the Selective Service, the U.S. list of men who could be called to serve in the military in an emergency.',
    es: 'Pregunta si te registraste en el Servicio Selectivo, la lista de EE. UU. de hombres a quienes se podría llamar al servicio militar en una emergencia.',
  },
  {
    item: '23',
    topic: 'military',
    text: 'Have you EVER left the United States to avoid being drafted in the U.S. armed forces?',
    en: 'Asks if you ever left the U.S. to avoid being drafted (required to join the U.S. military).',
    es: 'Pregunta si alguna vez saliste de EE. UU. para evitar ser reclutado (obligado a entrar en las fuerzas armadas de EE. UU.).',
  },
  {
    item: '24',
    topic: 'military',
    text: 'Have you EVER applied for any kind of exemption from military service in the U.S. armed forces?',
    en: 'Asks if you have ever asked to be excused from serving in the U.S. military.',
    es: 'Pregunta si alguna vez pediste que te liberaran del servicio en las fuerzas armadas de EE. UU.',
  },
  {
    item: '25',
    topic: 'military',
    text: 'Have you EVER served in the U.S. armed forces?',
    en: 'Asks if you have ever served in the U.S. military. If not, the form skips the next questions about military service.',
    es: 'Pregunta si alguna vez serviste en las fuerzas armadas de EE. UU. Si no, el formulario salta las siguientes preguntas sobre el servicio militar.',
  },
  {
    item: '26.a',
    topic: 'military',
    text: 'Are you currently a member of the U.S. armed forces?',
    en: 'Asks if you are serving in the U.S. military right now.',
    es: 'Pregunta si estás sirviendo en las fuerzas armadas de EE. UU. ahora mismo.',
  },
  {
    item: '27',
    topic: 'military',
    text: 'Have you EVER been court-martialed or have you received a discharge characterized as other than honorable, bad conduct, or dishonorable, while in the U.S. armed forces?',
    en: 'For people who served: asks if you were ever tried in a military court (court-martial) or left the military with a discharge that was not honorable.',
    es: 'Para quienes sirvieron: pregunta si alguna vez te juzgó un tribunal militar o saliste de las fuerzas armadas con una baja que no fue honorable.',
  },
  {
    item: '28',
    topic: 'military',
    text: 'Have you EVER been discharged from training or service in the U.S. armed forces because you were an alien?',
    en: 'For people who served: asks if you were ever sent home from U.S. military training or service because you were not a U.S. citizen.',
    es: 'Para quienes sirvieron: pregunta si alguna vez te dieron de baja del entrenamiento o del servicio militar de EE. UU. por no ser ciudadano.',
  },
  {
    item: '29',
    topic: 'military',
    text: 'Have you EVER deserted from the U.S. armed forces?',
    en: 'For people who served: asks if you ever left the U.S. military without permission and did not intend to come back (desertion).',
    es: 'Para quienes sirvieron: pregunta si alguna vez dejaste las fuerzas armadas de EE. UU. sin permiso y sin intención de volver (deserción).',
  },
  {
    item: '30.a',
    topic: 'oath',
    text: 'Do you now have, or did you EVER have, a hereditary title or an order of nobility in any foreign country?',
    en: 'Asks if you have, or ever had, a noble title from another country that is passed down in families, such as duke or countess. If yes, the next question asks if you will give it up at the ceremony.',
    es: 'Pregunta si tienes, o alguna vez tuviste, un título de nobleza de otro país que se hereda en la familia, como duque o condesa. Si es así, la siguiente pregunta es si renunciarás a él en la ceremonia.',
  },
  {
    item: '31',
    topic: 'oath',
    text: 'Do you support the Constitution and form of Government of the United States?',
    en: 'Asks if you support the U.S. Constitution and the U.S. system of government.',
    es: 'Pregunta si apoyas la Constitución de EE. UU. y su forma de gobierno.',
  },
  {
    item: '32',
    topic: 'oath',
    text: 'Do you understand the full Oath of Allegiance to the United States?',
    en: 'Asks if you understand the Oath of Allegiance, the promise of loyalty to the United States you make at the naturalization ceremony.',
    es: 'Pregunta si entiendes el Juramento de Lealtad, la promesa de lealtad a Estados Unidos que haces en la ceremonia de naturalización.',
  },
  {
    item: '33',
    topic: 'oath',
    text: 'Are you unable to take the Oath of Allegiance because of a physical or developmental disability or mental impairment?',
    en: 'Asks if a physical, developmental or mental disability means you cannot take the Oath. If so, the instructions explain another way to do it.',
    es: 'Pregunta si una discapacidad física, del desarrollo o mental te impide hacer el Juramento. Si es así, las instrucciones explican otra forma de hacerlo.',
  },
  {
    item: '34',
    topic: 'oath',
    text: 'Are you willing to take the full Oath of Allegiance to the United States?',
    en: 'Asks if you are willing to take the Oath of Allegiance.',
    es: 'Pregunta si estás dispuesto a hacer el Juramento de Lealtad.',
  },
  {
    item: '35',
    topic: 'oath',
    text: 'If the law requires it, are you willing to bear arms (carry weapons) on behalf of the United States?',
    en: 'Asks if you are willing to carry weapons for the United States if the law requires it.',
    es: 'Pregunta si estás dispuesto a portar armas por Estados Unidos si la ley lo exige.',
  },
  {
    item: '36',
    topic: 'oath',
    text: 'If the law requires it, are you willing to perform noncombatant services (do something that does not include fighting in a war) in the U.S. armed forces?',
    en: 'Asks if you are willing to do non-fighting work in the U.S. military if the law requires it.',
    es: 'Pregunta si estás dispuesto a hacer trabajos que no sean de combate en las fuerzas armadas de EE. UU. si la ley lo exige.',
  },
  {
    item: '37',
    topic: 'oath',
    text: 'If the law requires it, are you willing to perform work of national importance under civilian direction (do non-military work that the U.S. Government says is important to the country)?',
    en: 'Asks if you are willing to do non-military work that the U.S. government says is important, if the law requires it.',
    es: 'Pregunta si estás dispuesto a hacer trabajos no militares que el gobierno de EE. UU. considere importantes, si la ley lo exige.',
  },
]
