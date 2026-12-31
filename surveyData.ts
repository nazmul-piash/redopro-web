export const SURVEY_PDF_PATH = '/assets/aistudio/Survey_questionnaire_for_print_out_92e6b758.pdf';

export const SURVEY_META = {
  title: 'HOUSEHOLD ELECTRONICS REUSE AND RECYCLING SURVEY',
  subtitle: "Master's thesis research - Rhine-Waal University of Applied Sciences",
  about:
    'This questionnaire examines how adults in North Rhine-Westphalia manage unwanted electronic items and what they would expect from a digital platform supporting reuse and recycling. It takes about 6–8 minutes. Participation is voluntary. The questionnaire does not ask for your name or contact details. Your responses will be used only for academic research and reported without identifying you.',
  consentLabel: 'I have read the information above and voluntarily agree to participate.',
};

export const Q3_OPTIONS = [
  'Yes, to buy only',
  'Yes, to sell only',
  'Yes, both to buy and sell',
  'No',
] as const;

export const Q4_OPTIONS = [
  'Smartphones or mobile phones',
  'Laptops, desktop computers or tablets',
  'Printers or scanners',
  'Televisions or monitors',
  'Headphones, speakers or other audio devices',
  'Small household electrical appliances',
  'Large household electrical appliances',
  'None',
] as const;

export const Q5_OPTIONS = [
  'Kept them at home',
  'Repaired them to continue using them',
  'Sold them to another person',
  'Sold them to a business or used a trade-in service',
  'Gave them to friends, family or another person',
  'Donated them to a charity or reuse organisation',
  'Returned them to an electronics retailer',
  'Took them to a recycling or collection facility',
  'Disposed of them with general household waste',
  'I did not have such items during this period',
] as const;

export const Q6_ROWS = [
  { key: 'passingToIndividuals', label: 'Passing on used electronics to other individuals' },
  { key: 'offeringToBusinesses', label: 'Offering used electronics to businesses' },
  { key: 'usingRecyclingServices', label: 'Using electronics recycling services' },
] as const;

export const Q6_SCALE = [
  { value: 1, label: 'Not at all' },
  { value: 2, label: 'Slightly' },
  { value: 3, label: 'Moderately' },
  { value: 4, label: 'Very' },
  { value: 5, label: 'Extremely' },
] as const;

export const Q7_OPTIONS = [
  'Receiving money for the item',
  'Reducing electronic waste',
  'Extending the useful life of the item',
  'Helping another person who needs the item',
  'Freeing up storage space at home',
  'Having a convenient collection or handover option',
  'Receiving points or other non-monetary rewards',
  'None of these',
] as const;

export const Q8_OPTIONS = [
  'Lack of information about available options',
  'Too much time or effort required',
  'Inconvenient transport or collection',
  'Low or uncertain resale value',
  'Difficulty finding interested people or businesses',
  'Concerns about fraud or unreliable arrangements',
  'Concerns about personal data remaining on devices',
  'Keeping the device for possible future use',
  'No significant difficulties',
] as const;

export const Q10_ROWS = [
  { key: 'offerToIndividual', label: 'Offer the item to another individual through the platform' },
  { key: 'offerToBusiness', label: 'Offer the item to a professional business' },
  { key: 'useRecyclingService', label: 'Use a recycling service' },
  { key: 'giveOrDonate', label: 'Give or donate the item directly to someone' },
  { key: 'keepAtHome', label: 'Keep the item at home for possible future use' },
  { key: 'unsure', label: 'I would be unsure what to do' },
] as const;

export const Q10_COLUMNS = [
  { key: 'fullyWorking', label: 'Fully working' },
  { key: 'partlyWorking', label: 'Partly working / needs repair' },
  { key: 'notWorking', label: 'Not working' },
] as const;

export const Q11_ROWS = [
  { key: 'offerToIndividual', label: 'Offer an item to another individual' },
  { key: 'acquireFromIndividual', label: 'Acquire an item from another individual' },
  { key: 'contactBusiness', label: 'Contact a business about an item' },
  { key: 'findRecyclingService', label: 'Find a recycling service' },
] as const;

export const Q11_SCALE = [
  { value: 1, label: 'Very unlikely' },
  { value: 2, label: 'Unlikely' },
  { value: 3, label: 'Neither' },
  { value: 4, label: 'Likely' },
  { value: 5, label: 'Very likely' },
] as const;

export const Q12_OPTIONS = [
  'Brand and model',
  'Actual photographs of the item',
  'Working condition and existing defects',
  'Age of the item',
  'User ratings or verification',
  'Available accessories',
  'Location of the person offering the item',
  'Points required, if applicable',
  'I would not consider acquiring used electronics',
] as const;

export const Q13_OPTIONS = [
  'Knowing whether the business accepts my device',
  'Knowing what will happen to the item',
  'Knowing that the business is legitimate',
  'Clear contact information',
  'Receiving a quick response',
  'Convenient collection or drop-off arrangements',
  'Information about removing personal data',
  'I would not consider offering items to businesses',
] as const;

export const Q14A_OPTIONS = [
  'Create a listing to offer an electronic item',
  'Browse and search for available used items',
  'Contact other users through the platform',
  'Find professional businesses that accept used electronics',
  'Find nearby electronics recycling points',
  'Identify the type of device from an uploaded photograph using AI',
  'Check and correct the AI identification',
  'Receive suggestions for suitable reuse or recycling routes',
  'Receive guidance on removing personal data',
  'Use a points or reward system',
  'Follow a simple step-by-step item submission process',
  'None of these',
] as const;

export const Q14B_OPTIONS = [
  'Not at all useful',
  'Slightly useful',
  'Moderately useful',
  'Very useful',
  'Extremely useful',
  'Not sure',
] as const;

export const SURVEY_LIMITS = {
  otherMaxLength: 200,
  textMaxLength: 1000,
  q4Max: 9,
  q5Max: 11,
  q7Max: 3,
  q8Max: 3,
  q10RowMax: 3,
  q12Max: 3,
  q13Max: 3,
  q14aMax: 4,
} as const;

export interface SurveyFormState {
  consent: 'yes' | 'no' | '';
  q1Age: string;
  q2LivesInNRW: 'yes' | 'no' | '';
  q3MarketplaceUse: string;
  q4UnusedItems: string[];
  q4OtherChecked: boolean;
  q4Other: string;
  q5PastActions: string[];
  q5OtherChecked: boolean;
  q5Other: string;
  q6Familiarity: {
    passingToIndividuals: number;
    offeringToBusinesses: number;
    usingRecyclingServices: number;
  };
  q7Motivations: string[];
  q7OtherChecked: boolean;
  q7Other: string;
  q8Barriers: string[];
  q8OtherChecked: boolean;
  q8Other: string;
  q9OwnIdea: string;
  q10Conditions: {
    offerToIndividual: string[];
    offerToBusiness: string[];
    useRecyclingService: string[];
    giveOrDonate: string[];
    keepAtHome: string[];
    unsure: string[];
  };
  q11Likelihood: {
    offerToIndividual: number;
    acquireFromIndividual: number;
    contactBusiness: number;
    findRecyclingService: number;
  };
  q12AcquireInfo: string[];
  q12OtherChecked: boolean;
  q12Other: string;
  q13BusinessInfo: string[];
  q13OtherChecked: boolean;
  q13Other: string;
  q14aUsefulFeatures: string[];
  q14aOtherChecked: boolean;
  q14aOther: string;
  q14bPointsUseful: string;
  q15Wish: string;
}

export const INITIAL_SURVEY_STATE: SurveyFormState = {
  consent: '',
  q1Age: '',
  q2LivesInNRW: '',
  q3MarketplaceUse: '',
  q4UnusedItems: [],
  q4OtherChecked: false,
  q4Other: '',
  q5PastActions: [],
  q5OtherChecked: false,
  q5Other: '',
  q6Familiarity: {
    passingToIndividuals: 0,
    offeringToBusinesses: 0,
    usingRecyclingServices: 0,
  },
  q7Motivations: [],
  q7OtherChecked: false,
  q7Other: '',
  q8Barriers: [],
  q8OtherChecked: false,
  q8Other: '',
  q9OwnIdea: '',
  q10Conditions: {
    offerToIndividual: [],
    offerToBusiness: [],
    useRecyclingService: [],
    giveOrDonate: [],
    keepAtHome: [],
    unsure: [],
  },
  q11Likelihood: {
    offerToIndividual: 0,
    acquireFromIndividual: 0,
    contactBusiness: 0,
    findRecyclingService: 0,
  },
  q12AcquireInfo: [],
  q12OtherChecked: false,
  q12Other: '',
  q13BusinessInfo: [],
  q13OtherChecked: false,
  q13Other: '',
  q14aUsefulFeatures: [],
  q14aOtherChecked: false,
  q14aOther: '',
  q14bPointsUseful: '',
  q15Wish: '',
};

export interface SurveyDocumentPayload {
  consent: 'yes';
  q1Age: number;
  q2LivesInNRW: 'yes';
  q3MarketplaceUse: string;
  q4UnusedItems: string[];
  q4Other: string;
  q5PastActions: string[];
  q5Other: string;
  q6PassingToIndividuals: number;
  q6OfferingToBusinesses: number;
  q6UsingRecyclingServices: number;
  q7Motivations: string[];
  q7Other: string;
  q8Barriers: string[];
  q8Other: string;
  q9OwnIdea: string;
  q10OfferToIndividual: string[];
  q10OfferToBusiness: string[];
  q10UseRecyclingService: string[];
  q10GiveOrDonate: string[];
  q10KeepAtHome: string[];
  q10Unsure: string[];
  q11OfferToIndividual: number;
  q11AcquireFromIndividual: number;
  q11ContactBusiness: number;
  q11FindRecyclingService: number;
  q12AcquireInfo: string[];
  q12Other: string;
  q13BusinessInfo: string[];
  q13Other: string;
  q14aUsefulFeatures: string[];
  q14aOther: string;
  q14bPointsUseful: string;
  q15Wish: string;
  surveyVersion: string;
  viewMode: 'guided' | 'original';
}
