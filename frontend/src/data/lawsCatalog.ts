import { LawMetadata } from '../types/legal';

export const LAWS_CATALOG: LawMetadata[] = [
  {
    id: 'bns',
    name: 'Bharatiya Nyaya Sanhita, 2023',
    abbreviation: 'BNS',
    fileName: 'BharatiyaNyayaSanhita.json',
    category: 'Criminal Law',
    shortSummary:
      'Substantive criminal law of India defining offences, general exceptions, and punishments.',
    purpose:
      'Defines criminal offences against the human body, property, public order, and the state, along with prescribed punishments and legal defences.',
    scope:
      'Applies across India to offences committed within Indian territory and specified extraterritorial offences.',
    subjectAreas: [
      'General Explanations & Punishments',
      'Offences Against the Human Body',
      'Offences Against Women & Children',
      'Offences Against Property (Theft, Robbery, Cheating)',
      'Defamation & Criminal Intimidation',
    ],
    importantSectionNumbers: ['1', '103', '115', '303', '318', '351'],
  },
  {
    id: 'bnss',
    name: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
    abbreviation: 'BNSS',
    fileName: 'BharatiyaNagarikSurakshaSanhita.json',
    category: 'Criminal Procedure',
    shortSummary:
      'Procedural criminal law governing FIRs, arrest safeguards, investigation, bail, and criminal trials.',
    purpose:
      'Establishes the legal procedure for police investigation, arrest, rights of arrested persons, bail, summons, and criminal court proceedings.',
    scope:
      'Governs how offences under BNS and other criminal laws are investigated, prosecuted, and tried in India.',
    subjectAreas: [
      'Arrest of Persons & Safeguards',
      'First Information Report (FIR) & Investigation',
      'Bail & Bonds',
      'Maintenance of Wives, Children & Parents',
      'Trial Procedures & Appeals',
    ],
    importantSectionNumbers: ['35', '47', '144', '173', '480', '482'],
  },
  {
    id: 'bsa',
    name: 'Bharatiya Sakshya Adhiniyam, 2023',
    abbreviation: 'BSA',
    fileName: 'BharatiyaSakshyaAdhiniyam.json',
    category: 'Evidence Law',
    shortSummary:
      'Law of evidence governing admissibility of facts, witness testimony, documents, and electronic records.',
    purpose:
      'Specifies what facts, documents, electronic/digital records, and witness statements are legally admissible in courts.',
    scope:
      'Applies to all judicial proceedings in or before any court in India, including civil and criminal trials.',
    subjectAreas: [
      'Relevancy of Facts',
      'Admissions & Confessions',
      'Documentary & Electronic Evidence',
      'Burden of Proof',
      'Examination of Witnesses',
    ],
    importantSectionNumbers: ['1', '22', '57', '61', '63', '104'],
  },
  {
    id: 'constitution',
    name: 'Constitution of India',
    abbreviation: 'COI',
    fileName: 'Constitution.json',
    category: 'Constitutional Law',
    shortSummary:
      'Supreme law of India establishing Fundamental Rights, Directive Principles, and citizens’ constitutional remedies.',
    purpose:
      'Defines the foundational framework of the Republic of India and guarantees enforceable Fundamental Rights to citizens and persons.',
    scope:
      'Applies throughout India as the supreme legal authority to which all laws and state actions must conform.',
    subjectAreas: [
      'Preamble & Union Territory',
      'Citizenship',
      'Right to Equality (Articles 14–18)',
      'Right to Freedom & Personal Liberty (Articles 19–22)',
      'Constitutional Remedies (Article 32)',
    ],
    importantSectionNumbers: ['0', '14', '19', '20', '21', '22', '32'],
  },
  {
    id: 'hindu-marriage-act',
    name: 'Hindu Marriage Act, 1955',
    abbreviation: 'HMA',
    fileName: 'HinduMarriageAct.json',
    category: 'Family Law',
    shortSummary:
      'Governs conditions for a valid Hindu marriage, restitution of conjugal rights, judicial separation, divorce, and maintenance.',
    purpose:
      'Codifies the law relating to marriage, annulment, divorce, alimony, and child custody among Hindus, Buddhists, Jains, and Sikhs.',
    scope:
      'Applies to Hindus (including Buddhists, Jains, and Sikhs) domiciled in India.',
    subjectAreas: [
      'Conditions for Valid Marriage',
      'Registration of Marriages',
      'Restitution & Judicial Separation',
      'Divorce & Mutual Consent Divorce',
      'Maintenance Pendente Lite & Permanent Alimony',
    ],
    importantSectionNumbers: ['5', '7', '9', '13', '13B', '24', '25'],
  },
  {
    id: 'divorce-act',
    name: 'Divorce Act, 1869',
    abbreviation: 'DA',
    fileName: 'DivorceAct.json',
    category: 'Family Law',
    shortSummary:
      'Provides legal grounds and procedures for dissolution of marriage, nullity, judicial separation, and alimony for Christians.',
    purpose:
      'Regulates divorce, nullity of marriage, judicial separation, custody, and maintenance proceedings under the Act.',
    scope:
      'Applies to persons professing the Christian religion in India.',
    subjectAreas: [
      'Jurisdiction of Courts',
      'Grounds for Dissolution of Marriage',
      'Mutual Consent Dissolution',
      'Nullity & Judicial Separation',
      'Alimony & Custody of Children',
    ],
    importantSectionNumbers: ['2', '10', '10A', '18', '22', '36', '37'],
  },
  {
    id: 'motor-vehicles-act',
    name: 'Motor Vehicles Act, 1988',
    abbreviation: 'MVA',
    fileName: 'MotorVehicleAct.json',
    category: 'Road & Transport Law',
    shortSummary:
      'Regulates driving licences, vehicle registration, traffic rules, third-party insurance, and road accident compensation.',
    purpose:
      'Governs road transport safety, licensing, insurance obligations, traffic offences, and Motor Accidents Claims Tribunals.',
    scope:
      'Applies across India to motor vehicles, drivers, owners, and road users.',
    subjectAreas: [
      'Licensing of Drivers',
      'Registration of Motor Vehicles',
      'Duties in Case of Accident',
      'Third-Party Insurance & Liability',
      'Offences, Penalties & Compensation',
    ],
    importantSectionNumbers: ['3', '39', '134', '146', '166', '185'],
  },
  {
    id: 'negotiable-instruments-act',
    name: 'Negotiable Instruments Act, 1881',
    abbreviation: 'NI Act',
    fileName: 'NegotiableInstrumentsAct.json',
    category: 'Financial & Commercial Law',
    shortSummary:
      'Governs promissory notes, bills of exchange, cheques, and criminal liability for cheque dishonour.',
    purpose:
      'Defines negotiable instruments, rules of endorsement and payment, and statutory remedies for dishonoured cheques.',
    scope:
      'Applies across India to negotiable instruments including cheques, bills of exchange, and promissory notes.',
    subjectAreas: [
      'Definitions (Promissory Note, Bill, Cheque)',
      'Negotiation & Endorsement',
      'Presentment & Notice of Dishonour',
      'Dishonour of Cheque (Section 138)',
      'Interim Compensation & Trial Procedure',
    ],
    importantSectionNumbers: ['4', '5', '6', '138', '139', '142', '143A'],
  },
];

export function getLawMetadata(lawId: string): LawMetadata | undefined {
  return LAWS_CATALOG.find((law) => law.id === lawId);
}
