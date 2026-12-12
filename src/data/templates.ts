import {
  AddressTo,
  BanglaConvertedFields,
  CategoryId,
  GeneratedApplication,
  Language,
  StudentDetails,
} from '../types';
import {
  sanitizeBanglaSegment,
  sanitizeBanglaTextPreservingSection,
  toBanglaBatch,
  toBanglaDigits,
} from '../utils/banglaSafety';

export { toBanglaDigits };

const EN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const EN_MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

export function formatIsoDate(isoDate: string, language: Language): string {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  const year = Number(yearStr);
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);

  if (!year || monthIdx < 0 || monthIdx > 11 || !day) {
    return isoDate;
  }

  if (language === 'bn') {
    return `${toBanglaDigits(day)} ${BN_MONTHS[monthIdx]} ${toBanglaDigits(year)}`;
  }
  return `${day} ${EN_MONTHS_SHORT[monthIdx]} ${year}`;
}

export function formatTodayDate(language: Language, now: Date = new Date()): string {
  const day = now.getDate();
  const monthIdx = now.getMonth();
  const year = now.getFullYear();

  if (language === 'bn') {
    return `${toBanglaDigits(day)} ${BN_MONTHS[monthIdx]} ${toBanglaDigits(year)}`;
  }
  return `${day} ${EN_MONTHS_LONG[monthIdx]} ${year}`;
}

export function formatDatesList(dates: string[], language: Language): string {
  const sorted = [...dates].sort();
  return sorted.map((d) => formatIsoDate(d, language)).join(', ');
}

export function getAddressTerm(addressTo: AddressTo | '', language: Language): string {
  if (language === 'bn') {
    if (addressTo === 'maam') return 'ম্যাডাম';
    if (addressTo === 'both') return 'স্যার/ম্যাডাম';
    return 'স্যার';
  }
  if (addressTo === 'maam') return "Ma'am";
  if (addressTo === 'both') return "Sir/Ma'am";
  return 'Sir';
}

export function getSalutation(addressTo: AddressTo | '', language: Language): string {
  const term = getAddressTerm(addressTo, language);
  return language === 'bn' ? `সম্মানিত ${term},` : `Dear ${term},`;
}

export function getCategoryLabel(category: CategoryId, language: Language): string {
  if (language === 'bn') {
    switch (category) {
      case 'club_works':
        return 'ক্লাবের কাজের জন্য উপস্থিতি পুনরুদ্ধার';
      case 'sick_absent':
        return 'অসুস্থতাজনিত অনুপস্থিতি পুনরুদ্ধার';
      case 'below_50':
        return '৫০% এর কম উপস্থিতি';
      case 'competition':
        return 'প্রতিযোগিতা / কনটেস্টে অংশগ্রহণ';
    }
  }
  switch (category) {
    case 'club_works':
      return 'Attendance Recovery for Club Works';
    case 'sick_absent':
      return 'Sick Absent Recovery';
    case 'below_50':
      return 'Attendance Below 50%';
    case 'competition':
      return 'Competition / Contest Participation';
  }
}

export function getCategoryFilenameSlug(category: CategoryId): string {
  switch (category) {
    case 'club_works':
      return 'Club_Works';
    case 'sick_absent':
      return 'Sick_Absent';
    case 'below_50':
      return 'Below_50_Percent';
    case 'competition':
      return 'Competition_Participation';
  }
}

export function getSubjectLine(
  category: CategoryId,
  language: Language,
  details: StudentDetails
): string {
  if (language === 'bn') {
    switch (category) {
      case 'club_works':
        return details.clubName.trim()
          ? `বিষয়: ${details.clubName.trim()}-এর কার্যক্রমে অংশগ্রহণের কারণে উপস্থিতি পুনরুদ্ধারের জন্য আবেদন।`
          : 'বিষয়: ক্লাবের কাজের জন্য উপস্থিতি পুনরুদ্ধারের আবেদন।';
      case 'sick_absent':
        return 'বিষয়: অসুস্থতাজনিত অনুপস্থিতি পুনরুদ্ধারের জন্য আবেদন।';
      case 'below_50':
        return details.courseName.trim()
          ? `বিষয়: ${details.courseName.trim()} কোর্সে ৫০%-এর কম উপস্থিতির বিষয়ে সদয় বিবেচনার জন্য আবেদন।`
          : 'বিষয়: ৫০%-এর কম উপস্থিতির বিষয়ে সদয় বিবেচনার জন্য আবেদন।';
      case 'competition': {
        const compName = details.competitionName.trim() || 'প্রতিযোগিতা';
        if (details.competitionPurpose === 'recovery') {
          return `বিষয়: ${compName}-এ অংশগ্রহণের কারণে উপস্থিতি পুনরুদ্ধারের জন্য আবেদন।`;
        }
        return `বিষয়: ${compName}-এ অংশগ্রহণের অনুমতির জন্য আবেদন।`;
      }
    }
  }

  switch (category) {
    case 'club_works':
      return details.clubName.trim()
        ? `Subject: Application for Attendance Recovery for ${details.clubName.trim()} Activities.`
        : 'Subject: Application for Attendance Recovery due to Club Activities.';
    case 'sick_absent':
      return 'Subject: Application for Attendance Recovery due to Medical Illness.';
    case 'below_50':
      return details.courseName.trim()
        ? `Subject: Application for Consideration of Attendance Below 50% in ${details.courseName.trim()}.`
        : 'Subject: Application for Consideration of Attendance Below 50%.';
    case 'competition': {
      const compName = details.competitionName.trim() || 'Competition';
      if (details.competitionPurpose === 'recovery') {
        return `Subject: Application for Attendance Recovery for Participation in ${compName}.`;
      }
      return `Subject: Application for Permission to Participate in ${compName}.`;
    }
  }
}

interface TemplateContext {
  details: StudentDetails;
  formattedDates: string;
  hasDates: boolean;
  dateCount: number;
  addressTerm: string;
}

type BodyBuilder = (ctx: TemplateContext) => string;

const ENGLISH_TEMPLATES: Record<CategoryId, BodyBuilder[]> = {
  club_works: [
    ({ details, formattedDates, hasDates, dateCount, addressTerm }) => {
      const club = details.clubName.trim() || 'our university club';
      const event = details.eventName.trim() || 'scheduled club activities';
      const datePhrase = hasDates
        ? ` on ${formattedDates}`
        : ' during recent academic sessions';
      const classWord = dateCount === 1 ? 'class' : 'classes';

      return [
        `With due respect, I would like to state that I am ${details.studentName.trim()}, a regular student of ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}), Department of ${details.department.trim()}, bearing Student ID ${details.studentId.trim()}.`,
        `I am writing to inform you that I was actively engaged as a member of ${club} for "${event}"${datePhrase}. Due to my organizational responsibilities and participation in this university-affiliated event, I could not attend my scheduled ${classWord}${hasDates ? ` on the mentioned ${dateCount === 1 ? 'date' : 'dates'}` : ''}.`,
        `Therefore, I kindly request you, ${addressTerm}, to grant my attendance for the missed ${classWord} in recognition of my contribution to ${club}. I assure you that I have collected the class notes and will stay up to date with all coursework.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const club = details.clubName.trim() || 'the university club';
      const event = details.eventName.trim() || 'an official club program';
      const dateSentence = hasDates
        ? `Specifically, I had to miss classes on ${formattedDates} while coordinating tasks for the program.`
        : 'As a result, I was unable to attend a few scheduled classes during the event.';

      return [
        `I am ${details.studentName.trim()} (ID: ${details.studentId.trim()}), currently enrolled in ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()} in the Department of ${details.department.trim()}.`,
        `As an active participant in ${club}, I was assigned duties for "${event}", which required my full presence on campus. ${dateSentence} My involvement was aimed at representing our department and supporting student co-curricular excellence.`,
        `I humbly request your kind consideration, ${addressTerm}, to approve my attendance recovery for those sessions. Necessary participation records can be provided upon request.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const club = details.clubName.trim() || 'the student club';
      const event = details.eventName.trim() || 'club duties';
      const dateClause = hasDates ? ` on ${formattedDates}` : '';

      return [
        `Most respectfully, I beg to state that I am ${details.studentName.trim()}, Student ID ${details.studentId.trim()}, studying in ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}) in the Department of ${details.department.trim()}.`,
        `During "${event}" organized by ${club}${dateClause}, I was entrusted with key coordination duties that overlapped with my regular class schedule. Despite my sincere intention to attend lectures, my presence at the club event was essential.`,
        `In view of the above, I earnestly appeal to you, ${addressTerm}, to kindly consider my case and restore my attendance for the classes missed due to club responsibilities.`,
      ].join('\n\n');
    },
  ],

  sick_absent: [
    ({ details, formattedDates, hasDates, dateCount, addressTerm }) => {
      const reason = details.sickReason.trim();
      const reasonClause = reason ? ` due to ${reason}` : ' due to sudden illness';
      const dateClause = hasDates
        ? ` on ${formattedDates}`
        : ' over the past few days';
      const classWord = dateCount === 1 ? 'class' : 'classes';

      return [
        `With due respect, I would like to bring to your kind notice that I am ${details.studentName.trim()} (Student ID: ${details.studentId.trim()}), a student of ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()}, Department of ${details.department.trim()}.`,
        `Unfortunately, I was unable to attend my regular ${classWord}${dateClause}${reasonClause}. Because of my health condition, I was advised to take rest and could not commute to the university.`,
        `I have now recovered and resumed my academic activities. I kindly request you, ${addressTerm}, to consider my genuine medical situation and grant attendance recovery for the missed ${classWord}.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const reason = details.sickReason.trim();
      const illnessSentence = reason
        ? `I was suffering from ${reason}, which rendered me unable to attend lectures.`
        : 'I fell unexpectedly ill and was physically unable to attend lectures.';
      const dateSentence = hasDates
        ? `Consequently, I missed my classes on ${formattedDates}.`
        : 'Consequently, I remained absent from my scheduled classes during my recovery period.';

      return [
        `I am writing to respectfully inform you that I am ${details.studentName.trim()}, bearing ID ${details.studentId.trim()}, enrolled in ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}) of the Department of ${details.department.trim()}.`,
        `${illnessSentence} ${dateSentence} I have already caught up on the missed lectures and completed the assigned coursework.`,
        `Therefore, I humbly pray and hope that you, ${addressTerm}, would be kind enough to grant me attendance for the absent days on medical grounds.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const reason = details.sickReason.trim();
      const datePhrase = hasDates ? ` (${formattedDates})` : '';
      const medicalDetail = reason ? ` owing to ${reason}` : ' owing to ill health';

      return [
        `Most respectfully, I wish to state that I am ${details.studentName.trim()}, Student ID ${details.studentId.trim()}, studying in ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()}, Department of ${details.department.trim()}.`,
        `I remained absent from my classes${datePhrase}${medicalDetail}. My absence was entirely involuntary and unavoidable under the medical circumstances at that time.`,
        `I sincerely apologize for any inconvenience caused and kindly request you, ${addressTerm}, to sympathetically approve my attendance recovery so that my academic standing is not adversely affected.`,
      ].join('\n\n');
    },
  ],

  below_50: [
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const courseClause = course ? ` in ${course}` : '';
      const reasonSentence = reason
        ? `This shortfall occurred primarily because of ${reason}.`
        : 'This shortfall occurred due to unavoidable personal and unforeseen circumstances during the semester.';
      const dateSentence = hasDates
        ? ` In particular, my absences on ${formattedDates} significantly affected my attendance percentage.`
        : '';

      return [
        `With due respect, I am ${details.studentName.trim()}, bearing Student ID ${details.studentId.trim()}, a regular student of ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}) in the Department of ${details.department.trim()}.`,
        `I am writing with deep concern regarding my attendance${courseClause}, which has fallen below the required 50% threshold. ${reasonSentence}${dateSentence} I fully understand the importance of regular class attendance and sincerely regret this situation.`,
        `I earnestly assure you, ${addressTerm}, that I will maintain full regularity in all upcoming classes and academic assessments. I kindly request your compassionate consideration to allow me to continue coursework and sit for the examinations.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const courseText = course ? ` for the course "${course}"` : '';
      const explanation = reason
        ? `Unfortunately, due to ${reason}, I was unable to attend a number of lectures`
        : 'Due to unavoidable difficulties beyond my control, I missed several lectures';
      const datesNote = hasDates ? `, notably on ${formattedDates}` : '';

      return [
        `I beg most respectfully to state that I am ${details.studentName.trim()} (ID: ${details.studentId.trim()}), enrolled in ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()}, Department of ${details.department.trim()}.`,
        `${explanation}${datesNote}, resulting in my attendance dropping below 50%${courseText}. I have consistently worked to cover all missed lecture materials and remain committed to my academic responsibilities.`,
        `Therefore, I humbly appeal to you, ${addressTerm}, to kindly review my situation favorably and grant me permission to attend the upcoming evaluations.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const courseRef = course ? ` in ${course}` : '';
      const reasonPart = reason ? ` on account of ${reason}` : ' due to genuine unavoidable circumstances';
      const datePart = hasDates ? ` (including ${formattedDates})` : '';

      return [
        `Respectfully, I would like to submit that I am ${details.studentName.trim()}, Student ID ${details.studentId.trim()}, currently pursuing ${details.semester.trim()} semester in Batch ${details.batch.trim()}, Section ${details.section.trim()}, Department of ${details.department.trim()}.`,
        `My attendance record${courseRef} currently stands below 50%${reasonPart}${datePart}. Please note that my absences were not out of negligence, and I am actively making up for all missed topics.`,
        `I sincerely apologize for the shortfall and kindly beseech you, ${addressTerm}, to show leniency and consider my attendance so I may complete the semester smoothly.`,
      ].join('\n\n');
    },
  ],

  competition: [
    ({ details, formattedDates, hasDates, dateCount, addressTerm }) => {
      const compName = details.competitionName.trim() || 'the competition';
      const compType =
        details.competitionType === 'Other'
          ? details.competitionTypeOther.trim()
          : details.competitionType.trim();
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const modeText =
        details.competitionMode === 'in_person'
          ? 'in-person'
          : details.competitionMode === 'online'
            ? 'online'
            : '';
      const team = details.competitionTeamName.trim();
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const detailParts: string[] = [];
      if (compType) detailParts.push(`a ${compType}`);
      if (organizer) detailParts.push(`organized by ${organizer}`);
      const detailClause = detailParts.length > 0 ? ` (${detailParts.join(', ')})` : '';

      const venueModeParts: string[] = [];
      if (modeText) venueModeParts.push(`in ${modeText} mode`);
      if (venue) venueModeParts.push(`at ${venue}`);
      const venueModeClause = venueModeParts.length > 0 ? ` ${venueModeParts.join(' ')}` : '';
      const teamSentence = team ? ` I will be representing our university with team "${team}".` : '';
      const teamPastSentence = team ? ` I represented our university as part of team "${team}".` : '';
      const datePhrase = dateOrDuration ? ` on ${dateOrDuration}` : '';

      if (details.competitionPurpose === 'recovery') {
        const classWord = dateCount === 1 ? 'class' : 'classes';
        return [
          `With due respect, I would like to state that I am ${details.studentName.trim()}, a regular student of ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}), Department of ${details.department.trim()}, bearing Student ID ${details.studentId.trim()}.`,
          `I am writing to inform you that I participated in "${compName}"${detailClause}${venueModeClause}${datePhrase}.${teamPastSentence} Due to my active participation in this competition, I could not attend my scheduled ${classWord}${dateOrDuration ? ` during the event` : ''}.`,
          `Therefore, I kindly request you, ${addressTerm}, to grant my attendance recovery for the missed ${classWord}. I have already collected the lecture notes and completed the missed coursework.`,
        ].join('\n\n');
      }

      return [
        `With due respect, I would like to state that I am ${details.studentName.trim()}, a regular student of ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}), Department of ${details.department.trim()}, bearing Student ID ${details.studentId.trim()}.`,
        `I wish to seek your kind permission to participate in "${compName}"${detailClause}${venueModeClause}${datePhrase}.${teamSentence} Taking part in this competition is a valuable opportunity for practical learning, teamwork, and skill development while representing our department.`,
        dateOrDuration
          ? `I kindly request you, ${addressTerm}, to grant me permission to participate and cooperate regarding my absence from classes on ${dateOrDuration}. I assure you that I will make up for any missed lectures promptly.`
          : `I kindly request you, ${addressTerm}, to grant me permission to participate and extend your kind cooperation for any scheduled classes I may miss during the event. I assure you that I will cover all missed coursework promptly.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const compName = details.competitionName.trim() || 'the contest';
      const compType =
        details.competitionType === 'Other'
          ? details.competitionTypeOther.trim()
          : details.competitionType.trim();
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const modeText =
        details.competitionMode === 'in_person'
          ? 'in-person'
          : details.competitionMode === 'online'
            ? 'online'
            : '';
      const team = details.competitionTeamName.trim();
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const metaBits: string[] = [];
      if (compType) metaBits.push(`Type: ${compType}`);
      if (organizer) metaBits.push(`Host: ${organizer}`);
      if (modeText || venue) {
        metaBits.push(
          [modeText ? `Mode: ${modeText}` : '', venue ? `Venue/Platform: ${venue}` : '']
            .filter(Boolean)
            .join(', ')
        );
      }
      if (team) metaBits.push(`Team: ${team}`);
      const metaSentence = metaBits.length > 0 ? ` (${metaBits.join('; ')})` : '';
      const dateSentence = dateOrDuration
        ? ` The competition schedule falls on ${dateOrDuration}.`
        : '';

      if (details.competitionPurpose === 'recovery') {
        const missedClause = dateOrDuration
          ? `Specifically, I had to miss classes on ${dateOrDuration} while competing.`
          : 'As a result, I was unable to attend scheduled classes during the competition.';
        return [
          `I am ${details.studentName.trim()} (ID: ${details.studentId.trim()}), currently enrolled in ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()} in the Department of ${details.department.trim()}.`,
          `I recently participated in "${compName}"${metaSentence}. ${missedClause} Representing our university at this academic forum was a rewarding experience.`,
          `I humbly request your kind consideration, ${addressTerm}, to approve attendance recovery for those sessions. Participation proof can be submitted upon request.`,
        ].join('\n\n');
      }

      return [
        `I am ${details.studentName.trim()} (ID: ${details.studentId.trim()}), currently enrolled in ${details.semester.trim()} semester, Batch ${details.batch.trim()}, Section ${details.section.trim()} in the Department of ${details.department.trim()}.`,
        `I am eager to represent our department in "${compName}"${metaSentence}.${dateSentence} Participating in this event will significantly strengthen my technical and problem-solving skills.`,
        dateOrDuration
          ? `Therefore, I humbly request you, ${addressTerm}, to grant me permission to attend the event and excuse my class absence on ${dateOrDuration}.`
          : `Therefore, I humbly request you, ${addressTerm}, to grant me permission to participate and kindly excuse my absence from any overlapping classes.`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const compName = details.competitionName.trim() || 'the competition';
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const team = details.competitionTeamName.trim();
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const orgPart = organizer ? ` hosted by ${organizer}` : '';
      const venuePart = venue ? ` at ${venue}` : '';
      const teamPart = team ? ` with my team "${team}"` : '';
      const datePart = dateOrDuration ? ` on ${dateOrDuration}` : '';

      if (details.competitionPurpose === 'recovery') {
        return [
          `Most respectfully, I beg to state that I am ${details.studentName.trim()}, Student ID ${details.studentId.trim()}, studying in ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}) in the Department of ${details.department.trim()}.`,
          `While competing in "${compName}"${orgPart}${venuePart}${teamPart}${datePart}, my competition schedule overlapped with regular university lectures, leaving me unable to attend class.`,
          `In view of the above, I earnestly appeal to you, ${addressTerm}, to kindly consider my participation and restore my attendance for the missed classes.`,
        ].join('\n\n');
      }

      return [
        `Most respectfully, I beg to state that I am ${details.studentName.trim()}, Student ID ${details.studentId.trim()}, studying in ${details.semester.trim()} semester (Batch ${details.batch.trim()}, Section ${details.section.trim()}) in the Department of ${details.department.trim()}.`,
        `I would like to participate in "${compName}"${orgPart}${venuePart}${teamPart}${datePart}. This event offers strong exposure to competitive excellence and hands-on learning alongside peers from other institutions.`,
        dateOrDuration
          ? `I earnestly request you, ${addressTerm}, to grant me official permission and cooperate regarding my absence from classes on ${dateOrDuration}.`
          : `I earnestly request you, ${addressTerm}, to grant me official permission to participate and cooperate regarding any classes missed during the competition.`,
      ].join('\n\n');
    },
  ],
};

function formatBanglaDeptLabel(dept: string): string {
  const trimmed = dept.trim();
  if (!trimmed) return '';
  return trimmed.endsWith('বিভাগ') ? trimmed : `${trimmed} বিভাগ`;
}

const BANGLA_TEMPLATES: Record<CategoryId, BodyBuilder[]> = {
  club_works: [
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const club = details.clubName.trim() || 'বিশ্ববিদ্যালয়ের ক্লাব';
      const event = details.eventName.trim() || 'নির্ধারিত ক্লাবের কার্যক্রম';
      const dept = formatBanglaDeptLabel(details.department);
      const dateClause = hasDates
        ? `গত ${formattedDates} তারিখে`
        : 'সাম্প্রতিক ক্লাবের কার্যক্রম চলাকালীন';

      return [
        `যথাবিহিত সম্মানপূর্বক বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী। আমার শিক্ষার্থী আইডি ${details.studentId.trim()}।`,
        `সবিনয়ে জানাচ্ছি যে, ${dateClause} আমি ${club}-এর "${event}" কার্যক্রমে সক্রিয়ভাবে সাংগঠনিক দায়িত্ব পালন করেছি। বিশ্ববিদ্যালয়ের এই সহ-শিক্ষা কার্যক্রমে অংশগ্রহণের কারণে নির্ধারিত শ্রেণি কার্যক্রমে উপস্থিত থাকা আমার পক্ষে সম্ভব হয়নি।`,
        `অতএব, ${addressTerm}, আমার ক্লাবের কার্যক্রমে অংশগ্রহণের বিষয়টি সদয় বিবেচনা করে উক্ত ${hasDates ? 'তারিখগুলোর' : 'সময়ের'} অনুপস্থিত শ্রেণিসমূহে উপস্থিতি পুনরুদ্ধারের অনুমতি প্রদানের জন্য বিনীত আবেদন জানাচ্ছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const club = details.clubName.trim() || 'বিশ্ববিদ্যালয়ের ক্লাব';
      const event = details.eventName.trim() || 'আয়োজিত অনুষ্ঠান';
      const dept = formatBanglaDeptLabel(details.department);
      const datePart = hasDates
        ? `${formattedDates} তারিখের নির্ধারিত শ্রেণিগুলোতে`
        : 'কয়েকটি নির্ধারিত শ্রেণিতে';

      return [
        `সবিনয় নিবেদন এই যে, আমি ${details.studentName.trim()} (শিক্ষার্থী আইডি: ${details.studentId.trim()}), ${dept}-এর ${details.semester.trim()} সেমিস্টার, ব্যাচ ${details.batch.trim()}, সেকশন ${details.section.trim()}-এর একজন শিক্ষার্থী।`,
        `${club}-এর "${event}" সফলভাবে আয়োজনের লক্ষ্যে দায়িত্ব পালনের কারণে ${datePart} আমি শ্রেণিকক্ষে উপস্থিত হতে পারিনি। তবে আমি সহপাঠীদের নিকট থেকে অনুপস্থিত দিনের পাঠ্যনোট ও পড়াশোনার বিষয়বস্তু ইতোমধ্যে সংগ্রহ করে নিয়েছি।`,
        `এমতাবস্থায়, ${addressTerm}, আমার সহ-শিক্ষা কার্যক্রমে অংশগ্রহণ বিবেচনায় নিয়ে অনুপস্থিত শ্রেণিগুলোর উপস্থিতি পুনরুদ্ধার মঞ্জুর করলে আপনার নিকট চিরকৃতজ্ঞ থাকব।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const club = details.clubName.trim() || 'বিশ্ববিদ্যালয়ের ক্লাব';
      const event = details.eventName.trim() || 'ক্লাবের আয়োজন';
      const dept = formatBanglaDeptLabel(details.department);
      const dateInfo = hasDates ? ` (${formattedDates})` : '';

      return [
        `বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, শিক্ষার্থী আইডি ${details.studentId.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী।`,
        `${club}-এর উদ্যোগে আয়োজিত "${event}" অনুষ্ঠানে${dateInfo} গুরুত্বপূর্ণ দায়িত্ব পালনের কারণে নির্ধারিত সময়ে পাঠদানে উপস্থিত হওয়া আমার পক্ষে সম্ভব হয়নি। উক্ত সময়ে ক্লাবের দায়িত্বে থাকা ছিল অপরিহার্য।`,
        `সুতরাং, ${addressTerm}-এর নিকট আমার আকুল আবেদন, বিষয়টি সহানুভূতির সঙ্গে বিবেচনা করে উক্ত শ্রেণিগুলোর উপস্থিতি পুনরুদ্ধার করে বাধিত করবেন।`,
      ].join('\n\n');
    },
  ],

  sick_absent: [
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const reason = details.sickReason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const reasonPart = reason ? ` (${reason})` : '';
      const datePhrase = hasDates
        ? `গত ${formattedDates} তারিখে`
        : 'বিগত কয়েকদিন';

      return [
        `যথাবিহিত সম্মানপূর্বক বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী। আমার শিক্ষার্থী আইডি ${details.studentId.trim()}।`,
        `অত্যন্ত দুঃখের সাথে জানাচ্ছি যে, হঠাৎ শারীরিক অসুস্থতার কারণে${reasonPart} ${datePhrase} আমি নিয়মিত শ্রেণি কার্যক্রমে উপস্থিত হতে পারিনি। চিকিৎসকের পরামর্শ অনুযায়ী পূর্ণ বিশ্রামে থাকায় বিশ্ববিদ্যালয়ে আসা আমার পক্ষে সম্ভব হয়নি।`,
        `বর্তমানে আমি সুস্থ হয়ে নিয়মিত পাঠদানে অংশগ্রহণ করছি। অতএব, ${addressTerm}, আমার অসুস্থতার বিষয়টি সদয় বিবেচনা করে উক্ত ${hasDates ? 'তারিখগুলোর' : 'সময়ের'} উপস্থিতি পুনরুদ্ধার মঞ্জুর করার জন্য বিনীত আবেদন জানাচ্ছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const reason = details.sickReason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const illnessText = reason
        ? `আমি ${reason}-এ আক্রান্ত হয়ে শারীরিকভাবে অত্যন্ত দুর্বল হয়ে পড়ি`
        : 'আমি হঠাৎ অসুস্থ হয়ে পড়ি';
      const dateText = hasDates
        ? ` এবং ${formattedDates} তারিখের শ্রেণিগুলোতে উপস্থিত থাকতে পারিনি।`
        : ' এবং নির্ধারিত কয়েকটি শ্রেণিতে উপস্থিত থাকতে পারিনি।';

      return [
        `সবিনয় নিবেদন এই যে, আমি ${details.studentName.trim()} (শিক্ষার্থী আইডি: ${details.studentId.trim()}), ${dept}-এর ${details.semester.trim()} সেমিস্টার, ব্যাচ ${details.batch.trim()}, সেকশন ${details.section.trim()}-এর একজন শিক্ষার্থী।`,
        `${illnessText}${dateText} অনুপস্থিত থাকাকালীন সময়ের সকল পাঠ্যবিষয় আমি ইতোমধ্যে সংগ্রহ ও সম্পন্ন করেছি।`,
        `অতএব, ${addressTerm}, আমার অনিচ্ছাকৃত অনুপস্থিতির বিষয়টি মানবিক দৃষ্টিকোণ থেকে বিবেচনা করে উপস্থিতি পুনরুদ্ধারের আবেদনটি অনুমোদন করার জন্য বিনীত অনুরোধ করছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const reason = details.sickReason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const dateClause = hasDates ? `গত ${formattedDates} তারিখে ` : '';
      const reasonClause = reason ? `${reason}-জনিত অসুস্থতার` : 'শারীরিক অসুস্থতার';

      return [
        `বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, শিক্ষার্থী আইডি ${details.studentId.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন শিক্ষার্থী।`,
        `${dateClause}${reasonClause} কারণে আমার পক্ষে শ্রেণিকক্ষে উপস্থিত থাকা সম্ভব হয়নি। উক্ত অনুপস্থিতি সম্পূর্ণভাবে আমার শারীরিক অবস্থার কারণে ঘটেছে এবং তা আমার নিয়ন্ত্রণের বাইরে ছিল।`,
        `এমতাবস্থায়, ${addressTerm}-এর নিকট সবিনয় আবেদন, অনুগ্রহপূর্বক আমার চিকিৎসাগত কারণটি বিবেচনা করে অনুপস্থিত শ্রেণিগুলোর উপস্থিতি পুনরুদ্ধার করে বাধিত করবেন।`,
      ].join('\n\n');
    },
  ],

  below_50: [
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const coursePart = course ? `${course} কোর্সে ` : '';
      const reasonPart = reason
        ? `মূলত ${reason}-এর কারণে`
        : 'অনিবার্য ব্যক্তিগত ও পারিবারিক সমস্যার কারণে';
      const dateNote = hasDates
        ? ` বিশেষ করে ${formattedDates} তারিখে অনুপস্থিত থাকার ফলে উপস্থিতির শতকরা হার কমে গেছে।`
        : '';

      return [
        `যথাবিহিত সম্মানপূর্বক বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন শিক্ষার্থী। আমার শিক্ষার্থী আইডি ${details.studentId.trim()}।`,
        `অত্যন্ত উদ্বেগের সাথে জানাচ্ছি যে, ${coursePart}আমার উপস্থিতির হার নির্ধারিত ৫০%-এর নিচে নেমে এসেছে। ${reasonPart} নিয়মিত শ্রেণি কার্যক্রমে উপস্থিত থাকা সম্ভব হয়নি।${dateNote} শ্রেণিকক্ষে নিয়মিত উপস্থিতির গুরুত্ব সম্পর্কে আমি সম্পূর্ণ সচেতন এবং এই ঘাটতির জন্য আন্তরিকভাবে দুঃখিত।`,
        `আমি আপনাকে দৃঢ়ভাবে আশ্বস্ত করছি যে, ভবিষ্যতে প্রতিটি শ্রেণি ও পরীক্ষায় নিয়মিত অংশগ্রহণ করব। অতএব, ${addressTerm}, আমার পরিস্থিতি সহানুভূতির সঙ্গে বিবেচনা করে সেমিস্টার ও পরীক্ষায় অংশগ্রহণের সুযোগ প্রদানের জন্য বিনীত আবেদন জানাচ্ছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const courseInfo = course ? `"${course}" কোর্সে ` : '';
      const causeText = reason ? `${reason}-এর কারণে` : 'অনিবার্য পরিস্থিতির কারণে';
      const datesPart = hasDates ? ` (${formattedDates})` : '';

      return [
        `সবিনয় নিবেদন এই যে, আমি ${details.studentName.trim()} (শিক্ষার্থী আইডি: ${details.studentId.trim()}), ${dept}-এর ${details.semester.trim()} সেমিস্টার, ব্যাচ ${details.batch.trim()}, সেকশন ${details.section.trim()}-এর একজন নিয়মিত শিক্ষার্থী।`,
        `দুর্ভাগ্যবশত, ${causeText} বেশ কয়েকটি শ্রেণি${datesPart} মিস হওয়ায় ${courseInfo}আমার উপস্থিতি ৫০%-এর কম হয়েছে। তবে আমি ইতোমধ্যে অনুপস্থিত শ্রেণিগুলোর সকল পাঠ্যবিষয় সম্পন্ন করেছি।`,
        `অতএব, ${addressTerm}-এর নিকট আমার আকুল আবেদন, বিষয়টি সদয় বিবেচনা করে আমাকে পরবর্তী মূল্যায়ন ও পরীক্ষাসমূহে অংশগ্রহণের অনুমতি প্রদান করে কৃতার্থ করবেন।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const course = details.courseName.trim();
      const reason = details.below50Reason.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const coursePhrase = course ? `${course} কোর্সের ` : '';
      const reasonPhrase = reason ? ` (${reason})` : '';
      const datePhrase = hasDates ? ` — বিশেষত ${formattedDates} তারিখে` : '';

      return [
        `বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, শিক্ষার্থী আইডি ${details.studentId.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন শিক্ষার্থী।`,
        `অনিবার্য কারণবশত${reasonPhrase}${datePhrase} শ্রেণিকক্ষে উপস্থিত থাকতে না পারায় ${coursePhrase}আমার উপস্থিতির শতকরা হার নির্ধারিত ৫০%-এর নিচে অবস্থান করছে। কোনো প্রকার অবহেলার কারণে নয়, বরং বাস্তব পরিস্থিতির কারণেই এই অনুপস্থিতি ঘটেছে।`,
        `সুতরাং, ${addressTerm}, আমার শিক্ষাজীবনের কথা বিবেচনা করে অনুগ্রহপূর্বক বিষয়টি ক্ষমা ও সহানুভূতির দৃষ্টিতে দেখার জন্য বিনীত প্রার্থনা করছি।`,
      ].join('\n\n');
    },
  ],

  competition: [
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const compName = details.competitionName.trim() || 'প্রতিযোগিতা';
      const compType =
        details.competitionType === 'Other'
          ? details.competitionTypeOther.trim()
          : details.competitionType.trim();
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const modeText =
        details.competitionMode === 'in_person'
          ? 'সশরীরে'
          : details.competitionMode === 'online'
            ? 'অনলাইনে'
            : '';
      const team = details.competitionTeamName.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const contextParts: string[] = [];
      if (compType) contextParts.push(compType);
      if (organizer) contextParts.push(`${organizer}-এর আয়োজনে`);
      const contextPhrase = contextParts.length > 0 ? ` (${contextParts.join(', ')})` : '';
      const modeVenueParts: string[] = [];
      if (modeText) modeVenueParts.push(modeText);
      if (venue) modeVenueParts.push(`${venue}-এ`);
      const modeVenuePhrase = modeVenueParts.length > 0 ? ` ${modeVenueParts.join(' ')}` : '';
      const teamSentence = team ? ` এই প্রতিযোগিতায় "${team}" দলের সদস্য হিসেবে আমি অংশ নিচ্ছি।` : '';
      const teamPastSentence = team ? ` উক্ত প্রতিযোগিতায় "${team}" দলের সদস্য হিসেবে আমি বিশ্ববিদ্যালয়ের প্রতিনিধিত্ব করেছি।` : '';
      const datePhrase = dateOrDuration ? ` আগামী ${dateOrDuration} তারিখে` : '';
      const pastDatePhrase = dateOrDuration ? ` গত ${dateOrDuration} তারিখে` : '';

      if (details.competitionPurpose === 'recovery') {
        return [
          `যথাবিহিত সম্মানপূর্বক বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী। আমার শিক্ষার্থী আইডি ${details.studentId.trim()}।`,
          `সবিনয়ে জানাচ্ছি যে,${pastDatePhrase} "${compName}"${contextPhrase} প্রতিযোগিতায়${modeVenuePhrase} সক্রিয়ভাবে অংশগ্রহণ করার কারণে আমি নির্ধারিত শ্রেণি কার্যক্রমে উপস্থিত থাকতে পারিনি।${teamPastSentence}`,
          `অতএব, ${addressTerm}, প্রতিযোগিতায় আমার অংশগ্রহণের বিষয়টি সদয় বিবেচনা করে উক্ত ${dateOrDuration ? 'তারিখগুলোর' : 'সময়ের'} অনুপস্থিত শ্রেণিসমূহের উপস্থিতি পুনরুদ্ধার মঞ্জুর করার জন্য বিনীত আবেদন জানাচ্ছি।`,
        ].join('\n\n');
      }

      return [
        `যথাবিহিত সম্মানপূর্বক বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী। আমার শিক্ষার্থী আইডি ${details.studentId.trim()}।`,
        `সবিনয়ে জানাচ্ছি যে, আমি${datePhrase} অনুষ্ঠিতব্য "${compName}"${contextPhrase} প্রতিযোগিতায়${modeVenuePhrase} অংশগ্রহণ করতে আগ্রহী।${teamSentence} এটি আমার বাস্তব জ্ঞান অর্জন, দক্ষতা বৃদ্ধি ও আমাদের বিভাগকে উপস্থাপনের একটি গুরুত্বপূর্ণ সুযোগ।`,
        dateOrDuration
          ? `অতএব, ${addressTerm}, আমাকে উক্ত প্রতিযোগিতায় অংশগ্রহণের অনুমতি প্রদান এবং ${dateOrDuration} তারিখে শ্রেণিতে অনুপস্থিতির বিষয়ে সদয় সহযোগিতা করার জন্য বিনীত আবেদন জানাচ্ছি।`
          : `অতএব, ${addressTerm}, আমাকে উক্ত প্রতিযোগিতায় অংশগ্রহণের অনুমতি প্রদান এবং প্রতিযোগিতা চলাকালীন শ্রেণিতে অনুপস্থিতির বিষয়ে সদয় সহযোগিতা করার জন্য বিনীত আবেদন জানাচ্ছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const compName = details.competitionName.trim() || 'প্রতিযোগিতা';
      const compType =
        details.competitionType === 'Other'
          ? details.competitionTypeOther.trim()
          : details.competitionType.trim();
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const modeText =
        details.competitionMode === 'in_person'
          ? 'সশরীরে'
          : details.competitionMode === 'online'
            ? 'অনলাইনে'
            : '';
      const team = details.competitionTeamName.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const infoBits: string[] = [];
      if (compType) infoBits.push(`ধরন: ${compType}`);
      if (organizer) infoBits.push(`আয়োজক: ${organizer}`);
      if (modeText || venue) {
        infoBits.push([modeText, venue].filter(Boolean).join(', '));
      }
      if (team) infoBits.push(`দল: ${team}`);
      const infoClause = infoBits.length > 0 ? ` (${infoBits.join('; ')})` : '';
      const dateSentence = dateOrDuration ? ` প্রতিযোগিতাটি ${dateOrDuration} তারিখে নির্ধারিত রয়েছে।` : '';

      if (details.competitionPurpose === 'recovery') {
        const missedSentence = dateOrDuration
          ? `উক্ত কারণে ${dateOrDuration} তারিখের নির্ধারিত শ্রেণিগুলোতে আমি উপস্থিত হতে পারিনি।`
          : 'উক্ত কারণে প্রতিযোগিতা চলাকালীন নির্ধারিত কয়েকটি শ্রেণিতে আমি উপস্থিত হতে পারিনি।';
        return [
          `সবিনয় নিবেদন এই যে, আমি ${details.studentName.trim()} (শিক্ষার্থী আইডি: ${details.studentId.trim()}), ${dept}-এর ${details.semester.trim()} সেমিস্টার, ব্যাচ ${details.batch.trim()}, সেকশন ${details.section.trim()}-এর একজন শিক্ষার্থী।`,
          `আমি সম্প্রতি "${compName}"${infoClause}-এ অংশগ্রহণ করেছি। ${missedSentence} তবে অনুপস্থিত সময়ের সকল পাঠ্যবিষয় আমি সহপাঠীদের কাছ থেকে সংগ্রহ করে সম্পন্ন করেছি।`,
          `এমতাবস্থায়, ${addressTerm}, আমার প্রতিযোগিতামূলক অংশগ্রহণ বিবেচনায় নিয়ে অনুপস্থিত শ্রেণিগুলোর উপস্থিতি পুনরুদ্ধারের আবেদন মঞ্জুর করলে চিরকৃতজ্ঞ থাকব।`,
        ].join('\n\n');
      }

      return [
        `সবিনয় নিবেদন এই যে, আমি ${details.studentName.trim()} (শিক্ষার্থী আইডি: ${details.studentId.trim()}), ${dept}-এর ${details.semester.trim()} সেমিস্টার, ব্যাচ ${details.batch.trim()}, সেকশন ${details.section.trim()}-এর একজন শিক্ষার্থী।`,
        `আমি "${compName}"${infoClause}-এ অংশগ্রহণ করে আমাদের বিভাগ ও বিশ্ববিদ্যালয়ের প্রতিনিধিত্ব করতে চাই।${dateSentence} এই আয়োজন আমার মেধা ও ব্যবহারিক দক্ষতা বিকাশে বিশেষ সহায়ক হবে।`,
        dateOrDuration
          ? `সুতরাং, ${addressTerm}, আমাকে অংশগ্রহণের অনুমতি প্রদানসহ ${dateOrDuration} তারিখের শ্রেণি অনুপস্থিতি মার্জনা করার জন্য সবিনয় অনুরোধ জানাচ্ছি।`
          : `সুতরাং, ${addressTerm}, আমাকে অংশগ্রহণের অনুমতি প্রদানসহ প্রতিযোগিতা চলাকালীন শ্রেণি অনুপস্থিতি মার্জনা করার জন্য সবিনয় অনুরোধ জানাচ্ছি।`,
      ].join('\n\n');
    },
    ({ details, formattedDates, hasDates, addressTerm }) => {
      const compName = details.competitionName.trim() || 'প্রতিযোগিতা';
      const organizer = details.competitionOrganizer.trim();
      const venue = details.competitionVenue.trim();
      const team = details.competitionTeamName.trim();
      const dept = formatBanglaDeptLabel(details.department);
      const dateOrDuration = hasDates
        ? formattedDates
        : details.competitionDateDuration.trim();

      const orgPart = organizer ? `${organizer} আয়োজিত ` : '';
      const venuePart = venue ? ` (${venue})` : '';
      const teamPart = team ? ` "${team}" দলের পক্ষ থেকে` : '';
      const datePart = dateOrDuration ? ` ${dateOrDuration} তারিখে` : '';

      if (details.competitionPurpose === 'recovery') {
        return [
          `বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, শিক্ষার্থী আইডি ${details.studentId.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী।`,
          `${orgPart}"${compName}" প্রতিযোগিতায়${venuePart}${datePart}${teamPart} অংশগ্রহণ করার সময় আমার নিয়মিত পাঠদানের সময়সূচির সাথে প্রতিযোগিতার সময় মিলে যাওয়ায় আমি শ্রেণিকক্ষে উপস্থিত থাকতে পারিনি।`,
          `সুতরাং, ${addressTerm}-এর নিকট আমার আকুল আবেদন, বিষয়টি সহানুভূতির সঙ্গে বিবেচনা করে উক্ত শ্রেণিগুলোর উপস্থিতি পুনরুদ্ধার করে বাধিত করবেন।`,
        ].join('\n\n');
      }

      return [
        `বিনীত নিবেদন এই যে, আমি ${details.studentName.trim()}, শিক্ষার্থী আইডি ${details.studentId.trim()}, ${dept}-এর ${details.semester.trim()} সেমিস্টারের (ব্যাচ: ${details.batch.trim()}, সেকশন: ${details.section.trim()}) একজন নিয়মিত শিক্ষার্থী।`,
        `আমি ${orgPart}"${compName}" প্রতিযোগিতায়${venuePart}${datePart}${teamPart} অংশগ্রহণ করতে ইচ্ছুক। এই প্রতিযোগিতায় অংশগ্রহণ আমার শিক্ষাগত ও পেশাগত প্রস্তুতির জন্য অত্যন্ত গুরুত্বপূর্ণ।`,
        dateOrDuration
          ? `অতএব, ${addressTerm}-এর নিকট বিনীত অনুরোধ, আমাকে অংশগ্রহণের অনুমোদন দিয়ে ${dateOrDuration} তারিখের শ্রেণি অনুপস্থিতি সদয়ভাবে বিবেচনা করবেন।`
          : `অতএব, ${addressTerm}-এর নিকট বিনীত অনুরোধ, আমাকে অংশগ্রহণের অনুমোদন দিয়ে উক্ত সময়ের শ্রেণি অনুপস্থিতি সদয়ভাবে বিবেচনা করবেন।`,
      ].join('\n\n');
    },
  ],
};

export function getTemplateCount(category: CategoryId, language: Language): number {
  const pool = language === 'bn' ? BANGLA_TEMPLATES[category] : ENGLISH_TEMPLATES[category];
  return pool.length;
}

export function mergeBanglaDetails(
  original: StudentDetails,
  converted: BanglaConvertedFields | null
): StudentDetails {
  const baseId = toBanglaDigits(original.studentId.trim());
  const baseContact = toBanglaDigits(original.contactNumber.trim());
  const baseBatch = toBanglaBatch(original.batch.trim());
  const rawType =
    original.competitionType === 'Other'
      ? original.competitionTypeOther.trim()
      : original.competitionType.trim();

  if (!converted) {
    return {
      ...original,
      studentId: baseId,
      contactNumber: baseContact,
      batch: baseBatch,
      semester: toBanglaBatch(original.semester.trim()),
      section: original.section.trim(),
      competitionDateDuration: toBanglaDigits(original.competitionDateDuration.trim()),
    };
  }

  return {
    ...original,
    studentName: sanitizeBanglaSegment(converted.studentName || original.studentName),
    studentId: toBanglaDigits(converted.studentId || baseId),
    semester: sanitizeBanglaSegment(converted.semester || toBanglaBatch(original.semester)),
    batch: sanitizeBanglaSegment(toBanglaBatch(converted.batch || baseBatch)),
    section: original.section.trim(), // NEVER translated or transliterated
    department: sanitizeBanglaSegment(converted.department || original.department),
    contactNumber: toBanglaDigits(converted.contactNumber || baseContact),
    universityName: sanitizeBanglaSegment(converted.universityName || original.universityName),
    recipientTo: sanitizeBanglaSegment(converted.recipientTo || original.recipientTo),
    clubName: sanitizeBanglaSegment(converted.clubName || original.clubName),
    eventName: sanitizeBanglaSegment(converted.eventName || original.eventName),
    sickReason: sanitizeBanglaSegment(converted.sickReason || original.sickReason),
    courseName: sanitizeBanglaSegment(converted.courseName || original.courseName),
    below50Reason: sanitizeBanglaSegment(converted.below50Reason || original.below50Reason),
    competitionName: sanitizeBanglaSegment(converted.competitionName || original.competitionName),
    competitionType: sanitizeBanglaSegment(converted.competitionType || rawType),
    competitionTypeOther: sanitizeBanglaSegment(converted.competitionType || rawType),
    competitionOrganizer: sanitizeBanglaSegment(
      converted.competitionOrganizer || original.competitionOrganizer
    ),
    competitionVenue: sanitizeBanglaSegment(converted.competitionVenue || original.competitionVenue),
    competitionTeamName: sanitizeBanglaSegment(
      converted.competitionTeamName || original.competitionTeamName
    ),
    competitionDateDuration: sanitizeBanglaSegment(
      toBanglaDigits(converted.competitionDateDuration || original.competitionDateDuration)
    ),
  };
}

export function buildApplicationContent(params: {
  category: CategoryId;
  language: Language;
  details: StudentDetails;
  selectedDates: string[];
  useDates: boolean;
  templateIndex: number;
}): GeneratedApplication {
  const { category, language, details, selectedDates, useDates, templateIndex } = params;
  const activeDates = useDates ? selectedDates : [];
  const formattedDates = formatDatesList(activeDates, language);
  const addressTerm = getAddressTerm(details.addressTo, language);

  const safeDetails: StudentDetails =
    language === 'bn'
      ? {
          ...details,
          studentName: sanitizeBanglaSegment(details.studentName),
          studentId: sanitizeBanglaSegment(toBanglaDigits(details.studentId)),
          semester: sanitizeBanglaSegment(toBanglaBatch(details.semester)),
          batch: sanitizeBanglaSegment(toBanglaBatch(details.batch)),
          section: details.section.trim(), // Exact as typed!
          department: sanitizeBanglaSegment(details.department),
          contactNumber: sanitizeBanglaSegment(toBanglaDigits(details.contactNumber)),
          universityName: sanitizeBanglaSegment(details.universityName),
          recipientTo: sanitizeBanglaSegment(details.recipientTo),
          clubName: sanitizeBanglaSegment(details.clubName),
          eventName: sanitizeBanglaSegment(details.eventName),
          sickReason: sanitizeBanglaSegment(details.sickReason),
          courseName: sanitizeBanglaSegment(details.courseName),
          below50Reason: sanitizeBanglaSegment(details.below50Reason),
          competitionName: sanitizeBanglaSegment(details.competitionName),
          competitionType: sanitizeBanglaSegment(details.competitionType),
          competitionTypeOther: sanitizeBanglaSegment(details.competitionTypeOther),
          competitionOrganizer: sanitizeBanglaSegment(details.competitionOrganizer),
          competitionVenue: sanitizeBanglaSegment(details.competitionVenue),
          competitionTeamName: sanitizeBanglaSegment(details.competitionTeamName),
          competitionDateDuration: sanitizeBanglaSegment(
            toBanglaDigits(details.competitionDateDuration)
          ),
        }
      : details;

  const pool = language === 'bn' ? BANGLA_TEMPLATES[category] : ENGLISH_TEMPLATES[category];
  const safeIndex = ((templateIndex % pool.length) + pool.length) % pool.length;
  const rawBody = pool[safeIndex]({
    details: safeDetails,
    formattedDates,
    hasDates: activeDates.length > 0,
    dateCount: activeDates.length,
    addressTerm,
  });

  const body =
    language === 'bn'
      ? sanitizeBanglaTextPreservingSection(rawBody, safeDetails.section)
      : rawBody;

  const dateLine =
    language === 'bn'
      ? `তারিখ: ${formatTodayDate('bn')}`
      : `Date: ${formatTodayDate('en')}`;

  const toHeader = language === 'bn' ? 'বরাবর,' : 'To,';
  const toLines = [
    toHeader,
    safeDetails.recipientTo.trim() ||
      (language === 'bn' ? 'বিভাগীয় প্রধান' : 'Head of Department'),
    safeDetails.department.trim()
      ? language === 'bn'
        ? formatBanglaDeptLabel(safeDetails.department)
        : `Department of ${safeDetails.department.trim()}`
      : '',
    safeDetails.universityName.trim(),
  ].filter(Boolean);

  const subject =
    language === 'bn'
      ? sanitizeBanglaSegment(getSubjectLine(category, language, safeDetails))
      : getSubjectLine(category, language, safeDetails);

  const salutation = getSalutation(safeDetails.addressTo, language);

  const closingTitle = language === 'bn' ? 'বিনীত নিবেদক,' : 'Yours sincerely,';
  const closingLines =
    language === 'bn'
      ? [
          `নাম: ${safeDetails.studentName.trim()}`,
          `শিক্ষার্থী আইডি: ${safeDetails.studentId.trim()}`,
          `সেমিস্টার: ${safeDetails.semester.trim()} | ব্যাচ: ${safeDetails.batch.trim()} | সেকশন: ${safeDetails.section.trim()}`,
          `বিভাগ: ${safeDetails.department.trim()}`,
          `মোবাইল নম্বর: ${safeDetails.contactNumber.trim()}`,
        ]
      : [
          safeDetails.studentName.trim(),
          `Student ID: ${safeDetails.studentId.trim()}`,
          `Semester: ${safeDetails.semester.trim()} | Batch: ${safeDetails.batch.trim()} | Section: ${safeDetails.section.trim()}`,
          `Department: ${safeDetails.department.trim()}`,
          `Contact: ${safeDetails.contactNumber.trim()}`,
        ];

  return {
    dateLine,
    toLines,
    subject,
    salutation,
    body,
    closingTitle,
    closingLines,
  };
}
