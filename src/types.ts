export type StepId = 'dates' | 'category' | 'language' | 'details' | 'application';

export type CategoryId = 'club_works' | 'sick_absent' | 'below_50' | 'competition';

export type Language = 'en' | 'bn';

export type AddressTo = 'sir' | 'maam' | 'both';

export type ToneOption = 'formal' | 'polite' | 'concise';

export type CompetitionPurpose = 'permission' | 'recovery';

export type CompetitionMode = '' | 'in_person' | 'online';

export interface StudentDetails {
  studentName: string;
  studentId: string;
  semester: string;
  batch: string;
  section: string;
  department: string;
  contactNumber: string;
  universityName: string;
  recipientTo: string;
  addressTo: AddressTo | '';
  // Category-specific fields
  clubName: string;
  eventName: string;
  sickReason: string;
  courseName: string;
  below50Reason: string;
  competitionPurpose: CompetitionPurpose | '';
  competitionName: string;
  competitionType: string;
  competitionTypeOther: string;
  competitionOrganizer: string;
  competitionMode: CompetitionMode;
  competitionVenue: string;
  competitionTeamName: string;
  competitionDateDuration: string;
}

export interface BanglaConvertedFields {
  studentName: string;
  studentId: string;
  semester: string;
  batch: string;
  department: string;
  contactNumber: string;
  universityName: string;
  recipientTo: string;
  clubName: string;
  eventName: string;
  sickReason: string;
  courseName: string;
  below50Reason: string;
  competitionName: string;
  competitionType: string;
  competitionOrganizer: string;
  competitionVenue: string;
  competitionTeamName: string;
  competitionDateDuration: string;
}

export interface GeneratedApplication {
  dateLine: string;
  toLines: string[];
  subject: string;
  salutation: string;
  body: string;
  closingTitle: string;
  closingLines: string[];
}
