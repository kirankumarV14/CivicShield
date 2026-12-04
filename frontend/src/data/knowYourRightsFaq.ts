import { FaqCategory, FaqItem } from '../types/legal';

export const FAQ_CATEGORIES: FaqCategory[] = [
  'Family and Marriage Rights',
  'Divorce and Maintenance',
  'Road Safety and Motor Vehicle Rights',
  'Criminal Law and Personal Safety',
  'Constitutional Rights',
  'Financial and Cheque-related Disputes',
];

export const KNOW_YOUR_RIGHTS_FAQS: FaqItem[] = [
  {
    id: 'faq-cheque-dishonour',
    category: 'Financial and Cheque-related Disputes',
    question: 'What can I do if a cheque issued to me is dishonoured?',
    answer:
      'Under Section 138 of the Negotiable Instruments Act, 1881, when a cheque is returned unpaid by the bank due to insufficient funds or exceeding the arranged amount, it can constitute a criminal offence if statutory notice and timeline conditions are met. You must send a written demand notice to the drawer within 30 days of receiving the bank return memo, giving the drawer 15 days to make payment.',
    relatedLaws: [
      {
        lawId: 'negotiable-instruments-act',
        actName: 'Negotiable Instruments Act, 1881',
        sectionNumber: '138',
        label: 'NI Act — Section 138',
      },
      {
        lawId: 'negotiable-instruments-act',
        actName: 'Negotiable Instruments Act, 1881',
        sectionNumber: '142',
        label: 'NI Act — Section 142',
      },
    ],
    relatedTopics: ['Cheque bounce', 'Written notice', 'Bank return memo'],
    aiPrompt: 'What can I do if a cheque issued to me is dishonoured due to insufficient funds?',
  },
  {
    id: 'faq-cheque-process',
    category: 'Financial and Cheque-related Disputes',
    question: 'What is the general legal process following cheque dishonour?',
    answer:
      'Sections 138, 139, 142, and 143A of the Negotiable Instruments Act, 1881 outline the process: (1) Present the cheque within its validity period, (2) Issue a written demand notice within 30 days of bank dishonour intimation, (3) Allow 15 days for the drawer to pay, and (4) File a written complaint before a Judicial Magistrate First Class / Metropolitan Magistrate under Section 142 if unpaid. Under Section 139, there is a legal presumption that the cheque was issued for a legally enforceable debt or liability unless proven otherwise.',
    relatedLaws: [
      {
        lawId: 'negotiable-instruments-act',
        actName: 'Negotiable Instruments Act, 1881',
        sectionNumber: '139',
        label: 'NI Act — Section 139',
      },
      {
        lawId: 'negotiable-instruments-act',
        actName: 'Negotiable Instruments Act, 1881',
        sectionNumber: '143A',
        label: 'NI Act — Section 143A',
      },
    ],
    relatedTopics: ['Interim compensation', 'Presumption in favour of holder', 'Magistrate complaint'],
    aiPrompt: 'Explain the step-by-step legal process and timelines for a cheque bounce case under Section 138 NI Act.',
  },
  {
    id: 'faq-hindu-marriage-conditions',
    category: 'Family and Marriage Rights',
    question: 'What are the legal requirements for a valid Hindu marriage?',
    answer:
      'Section 5 of the Hindu Marriage Act, 1955 specifies the conditions for a valid Hindu marriage: neither party has a living spouse at the time of marriage; neither party is incapable of giving valid consent due to unsoundness of mind; the bridegroom has completed 21 years and the bride has completed 18 years; and the parties are not within prohibited degrees of relationship or sapindas unless custom permits. Section 7 recognizes customary rites and ceremonies (including Saptapadi).',
    relatedLaws: [
      {
        lawId: 'hindu-marriage-act',
        actName: 'Hindu Marriage Act, 1955',
        sectionNumber: '5',
        label: 'Hindu Marriage Act — Section 5',
      },
      {
        lawId: 'hindu-marriage-act',
        actName: 'Hindu Marriage Act, 1955',
        sectionNumber: '7',
        label: 'Hindu Marriage Act — Section 7',
      },
    ],
    relatedTopics: ['Marriage age', 'Ceremonies', 'Registration of marriage'],
    aiPrompt: 'What are the legal conditions for a valid marriage under the Hindu Marriage Act?',
  },
  {
    id: 'faq-divorce-remedies',
    category: 'Divorce and Maintenance',
    question: 'What legal remedies may be available in a divorce?',
    answer:
      'Both the Hindu Marriage Act, 1955 (Sections 13 and 13B) and the Divorce Act, 1869 (Sections 10 and 10A) provide grounds for contested divorce as well as divorce by mutual consent. Courts can also grant judicial separation, interim maintenance during proceedings, and permanent alimony.',
    relatedLaws: [
      {
        lawId: 'hindu-marriage-act',
        actName: 'Hindu Marriage Act, 1955',
        sectionNumber: '13',
        label: 'Hindu Marriage Act — Section 13',
      },
      {
        lawId: 'hindu-marriage-act',
        actName: 'Hindu Marriage Act, 1955',
        sectionNumber: '13B',
        label: 'Hindu Marriage Act — Section 13B',
      },
      {
        lawId: 'divorce-act',
        actName: 'Divorce Act, 1869',
        sectionNumber: '10',
        label: 'Divorce Act — Section 10',
      },
    ],
    relatedTopics: ['Mutual consent divorce', 'Contested divorce', 'Judicial separation'],
    aiPrompt: 'What are the legal grounds and options for divorce and mutual consent divorce in India?',
  },
  {
    id: 'faq-maintenance',
    category: 'Divorce and Maintenance',
    question: 'What should I know about maintenance and alimony?',
    answer:
      'Under Section 24 of the Hindu Marriage Act, 1955 (and Section 36 of the Divorce Act, 1869), a spouse who has no independent income sufficient for support and litigation expenses may apply for interim maintenance during court proceedings. Section 25 of the Hindu Marriage Act (and Section 37 of the Divorce Act) provides for permanent alimony and maintenance. Additionally, Section 144 of the Bharatiya Nagarik Suraksha Sanhita, 2023 provides a summary remedy for maintenance of wives, children, and parents unable to maintain themselves.',
    relatedLaws: [
      {
        lawId: 'hindu-marriage-act',
        actName: 'Hindu Marriage Act, 1955',
        sectionNumber: '24',
        label: 'Hindu Marriage Act — Section 24',
      },
      {
        lawId: 'bnss',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: '144',
        label: 'BNSS — Section 144',
      },
    ],
    relatedTopics: ['Interim maintenance', 'Permanent alimony', 'BNSS Section 144'],
    aiPrompt: 'How can someone claim maintenance or alimony under Indian law?',
  },
  {
    id: 'faq-road-accident',
    category: 'Road Safety and Motor Vehicle Rights',
    question: 'What should I do after a road accident?',
    answer:
      'Under Section 134 of the Motor Vehicles Act, 1988, the driver or person in charge of a vehicle involved in an accident causing injury must take all reasonable steps to secure medical attention for the injured person and report the accident to the nearest police station within 24 hours. Claims for compensation arising out of motor vehicle accidents can be filed before the Motor Accidents Claims Tribunal under Section 166.',
    relatedLaws: [
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '134',
        label: 'Motor Vehicles Act — Section 134',
      },
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '166',
        label: 'Motor Vehicles Act — Section 166',
      },
    ],
    relatedTopics: ['Medical aid duty', 'Police reporting', 'Accident compensation claim'],
    aiPrompt: 'What are the legal duties and compensation rights after a road accident under the Motor Vehicles Act?',
  },
  {
    id: 'faq-vehicle-owner-duties',
    category: 'Road Safety and Motor Vehicle Rights',
    question: 'What are the basic legal responsibilities of a vehicle owner?',
    answer:
      'Under the Motor Vehicles Act, 1988, a driver must hold an effective driving licence (Section 3), the vehicle must be validly registered (Section 39), and the vehicle must not be used in a public place without third-party insurance coverage (Section 146).',
    relatedLaws: [
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '3',
        label: 'Motor Vehicles Act — Section 3',
      },
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '39',
        label: 'Motor Vehicles Act — Section 39',
      },
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '146',
        label: 'Motor Vehicles Act — Section 146',
      },
    ],
    relatedTopics: ['Driving licence', 'Vehicle registration', 'Third-party insurance'],
    aiPrompt: 'What are the mandatory legal requirements for driving and owning a motor vehicle in India?',
  },
  {
    id: 'faq-helmet-drunk-driving',
    category: 'Road Safety and Motor Vehicle Rights',
    question: 'What are the legal rules on wearing helmets and drunk driving?',
    answer:
      'Section 129 of the Motor Vehicles Act, 1988 mandates that every person above four years of age driving or riding a motorcycle in a public place must wear protective headgear (helmet), with penalties prescribed under Section 194D. Under Section 185, driving or attempting to drive a motor vehicle with blood alcohol exceeding 30 mg per 100 ml of blood, or under the influence of a drug, is a punishable offence.',
    relatedLaws: [
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '129',
        label: 'Motor Vehicles Act — Section 129',
      },
      {
        lawId: 'motor-vehicles-act',
        actName: 'Motor Vehicles Act, 1988',
        sectionNumber: '185',
        label: 'Motor Vehicles Act — Section 185',
      },
    ],
    relatedTopics: ['Helmet rule', 'Drunk driving limit', 'Traffic penalties'],
    aiPrompt: 'What are the legal rules and penalties for not wearing a helmet or drunk driving under the Motor Vehicles Act?',
  },
  {
    id: 'faq-police-questioning-arrest',
    category: 'Criminal Law and Personal Safety',
    question: 'What are your rights during arrest or police questioning?',
    answer:
      'Both the Constitution of India (Article 22) and the Bharatiya Nagarik Suraksha Sanhita, 2023 (Sections 35 and 47) protect citizens during arrest. An arrested person has the right to be informed of the grounds of arrest, the right to consult and be defended by a legal practitioner of their choice, and the right to be produced before a Magistrate within 24 hours (excluding journey time).',
    relatedLaws: [
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 22',
        label: 'Constitution — Article 22',
      },
      {
        lawId: 'bnss',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: '47',
        label: 'BNSS — Section 47',
      },
    ],
    relatedTopics: ['Grounds of arrest', 'Right to lawyer', '24-hour Magistrate rule'],
    aiPrompt: 'What are my legal rights if I am arrested or called for questioning by the police?',
  },
  {
    id: 'faq-fir-registration',
    category: 'Criminal Law and Personal Safety',
    question: 'How does filing an FIR work under BNSS?',
    answer:
      'Under Section 173 of the Bharatiya Nagarik Suraksha Sanhita, 2023, information relating to the commission of a cognizable offence may be given orally or electronically to an officer in charge of a police station. It must be recorded, read over to the informant, signed, and a copy must be given free of cost to the informant.',
    relatedLaws: [
      {
        lawId: 'bnss',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: '173',
        label: 'BNSS — Section 173',
      },
    ],
    relatedTopics: ['FIR', 'Cognizable offence', 'Free copy of FIR'],
    aiPrompt: 'How do I file an FIR and what if the police refuse to register it under BNSS?',
  },
  {
    id: 'faq-bail-anticipatory',
    category: 'Criminal Law and Personal Safety',
    question: 'What should I know about regular bail and anticipatory bail?',
    answer:
      'Section 480 of the Bharatiya Nagarik Suraksha Sanhita, 2023 governs when a person accused of a non-bailable offence may be released on bail by a court (other than High Court or Court of Session). Section 482 allows a person who has reason to believe they may be arrested for a non-bailable offence to apply to the High Court or Court of Session for anticipatory bail before arrest.',
    relatedLaws: [
      {
        lawId: 'bnss',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: '480',
        label: 'BNSS — Section 480',
      },
      {
        lawId: 'bnss',
        actName: 'Bharatiya Nagarik Suraksha Sanhita, 2023',
        sectionNumber: '482',
        label: 'BNSS — Section 482',
      },
    ],
    relatedTopics: ['Bail', 'Anticipatory bail', 'Non-bailable offence'],
    aiPrompt: 'Explain the difference between regular bail and anticipatory bail under BNSS Sections 480 and 482.',
  },
  {
    id: 'faq-cheating-bns',
    category: 'Criminal Law and Personal Safety',
    question: 'What counts as cheating or fraud under BNS?',
    answer:
      'Under Section 318 of the Bharatiya Nyaya Sanhita, 2023, cheating occurs when someone deceives a person and fraudulently or dishonestly induces them to deliver or retain property, or intentionally induces them to do or omit something they would not otherwise do, causing or likely to cause damage or harm to body, mind, reputation, or property.',
    relatedLaws: [
      {
        lawId: 'bns',
        actName: 'Bharatiya Nyaya Sanhita, 2023',
        sectionNumber: '318',
        label: 'BNS — Section 318',
      },
    ],
    relatedTopics: ['Cheating', 'Fraud', 'Property harm'],
    aiPrompt: 'What is the legal definition and punishment for cheating under Section 318 of BNS?',
  },
  {
    id: 'faq-police-confession-bsa',
    category: 'Criminal Law and Personal Safety',
    question: 'Is a confession made to a police officer admissible in court?',
    answer:
      'Under Section 23 of the Bharatiya Sakshya Adhiniyam, 2023, no confession made to a police officer—or while in police custody unless made in the immediate presence of a Magistrate—can be proved against the accused person. Under Section 22, a confession caused by inducement, threat, coercion, or promise is also irrelevant in a criminal proceeding.',
    relatedLaws: [
      {
        lawId: 'bsa',
        actName: 'Bharatiya Sakshya Adhiniyam, 2023',
        sectionNumber: '23',
        label: 'BSA — Section 23',
      },
      {
        lawId: 'bsa',
        actName: 'Bharatiya Sakshya Adhiniyam, 2023',
        sectionNumber: '22',
        label: 'BSA — Section 22',
      },
    ],
    relatedTopics: ['Police confession', 'Coerced confession', 'Custody safeguards'],
    aiPrompt: 'Can a statement or confession given to the police be used as evidence against me under BSA 2023?',
  },
  {
    id: 'faq-electronic-evidence',
    category: 'Criminal Law and Personal Safety',
    question: 'Are WhatsApp messages, emails, or digital records admissible as evidence?',
    answer:
      'Under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023 (read with Section 61), electronic records printed on paper, stored, recorded, or copied in optical or magnetic media or semiconductor memory are admissible as documents when accompanied by the required certificate.',
    relatedLaws: [
      {
        lawId: 'bsa',
        actName: 'Bharatiya Sakshya Adhiniyam, 2023',
        sectionNumber: '63',
        label: 'BSA — Section 63',
      },
      {
        lawId: 'bsa',
        actName: 'Bharatiya Sakshya Adhiniyam, 2023',
        sectionNumber: '61',
        label: 'BSA — Section 61',
      },
    ],
    relatedTopics: ['Electronic evidence', 'Digital records', 'Admissibility certificate'],
    aiPrompt: 'How are digital messages, screenshots, and electronic records proved in court under BSA 2023?',
  },
  {
    id: 'faq-fundamental-rights',
    category: 'Constitutional Rights',
    question: 'What are fundamental rights and how are they enforced?',
    answer:
      'Part III of the Constitution of India guarantees Fundamental Rights, including Equality before the Law (Article 14), Freedom of Speech and Expression (Article 19), Protection of Life and Personal Liberty (Article 21), and Protection Against Arrest and Detention (Article 22). Under Article 32, citizens have the right to move the Supreme Court for the enforcement of these Fundamental Rights.',
    relatedLaws: [
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 14',
        label: 'Constitution — Article 14',
      },
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 21',
        label: 'Constitution — Article 21',
      },
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 32',
        label: 'Constitution — Article 32',
      },
    ],
    relatedTopics: ['Equality before law', 'Personal liberty', 'Writ remedies'],
    aiPrompt: 'What are the key Fundamental Rights guaranteed by the Constitution of India?',
  },
  {
    id: 'faq-equality-arbitrary',
    category: 'Constitutional Rights',
    question: 'What protections exist against arbitrary state action?',
    answer:
      'Article 14 of the Constitution of India guarantees equality before the law and equal protection of the laws within India. Article 21 ensures that no person shall be deprived of their life or personal liberty except according to procedure established by law.',
    relatedLaws: [
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 14',
        label: 'Constitution — Article 14',
      },
      {
        lawId: 'constitution',
        actName: 'Constitution of India',
        sectionNumber: 'Article 21',
        label: 'Constitution — Article 21',
      },
    ],
    relatedTopics: ['Article 14', 'Procedure established by law', 'Constitutional remedies'],
    aiPrompt: 'How do Article 14 and Article 21 protect citizens against arbitrary government or police actions?',
  },
];
