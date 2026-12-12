import { AddressTo, Language, StudentDetails, ToneOption } from '../types';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function hasDisallowedLatinLetters(text: string, sectionValue?: string): boolean {
  let checkTarget = text;
  const trimmedSection = (sectionValue ?? '').trim();
  if (trimmedSection) {
    const sectionRegex = new RegExp(
      `(^|[^A-Za-z0-9])${escapeRegExp(trimmedSection)}(?=$|[^A-Za-z0-9])`,
      'g'
    );
    checkTarget = checkTarget.replace(sectionRegex, '$1');
  }
  return /[A-Za-z]/.test(checkTarget);
}

export function cleanImprovedBody(raw: string): string {
  let text = raw.replace(/\r\n/g, '\n').trim();

  // Remove fenced code blocks if the model wrapped output in ```
  text = text.replace(/^```[a-zA-Z]*\n?/gm, '').replace(/```$/gm, '').trim();

  // Strip common markdown emphasis and heading markers
  text = text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '');

  const lines = text.split('\n');

  // Drop leading Date / To / Subject / Salutation lines if echoed by the model
  while (lines.length > 0) {
    const line = lines[0].trim();
    if (!line) {
      lines.shift();
      continue;
    }
    if (
      /^(date|তারিখ)\s*[:：]/i.test(line) ||
      /^(to|বরাবর)\s*[,:]?$/i.test(line) ||
      /^(subject|বিষয়|বিষয়)\s*[:：]/i.test(line) ||
      /^(dear|respected)\s+(sir|ma'am|madam|sir\/ma'am|sir\/madam)[,:]?$/i.test(line) ||
      /^(সম্মানিত|মাননীয়|জনাব)\s*(স্যার|ম্যাডাম|স্যার\/ম্যাডাম)?[,:]?$/i.test(line)
    ) {
      lines.shift();
      continue;
    }
    break;
  }

  // Drop trailing closing / signature block if added by the model
  const closingStartIndex = lines.findIndex((rawLine) => {
    const line = rawLine.trim();
    return (
      /^(yours\s+(sincerely|faithfully|obediently|truly)|sincerely|warm regards|best regards|thanking you)[,.]?$/i.test(
        line
      ) ||
      /^(বিনীত(\s+নিবেদক)?|আপনার\s+(একান্ত\s+)?অনুগত|ধন্যবাদান্তে)[,।:]?$/i.test(line)
    );
  });

  const bodyLines =
    closingStartIndex !== -1 ? lines.slice(0, closingStartIndex) : lines;

  return bodyLines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildBanglaConversionRequestPayload(details: StudentDetails) {
  const effectiveCompetitionType =
    details.competitionType === 'Other'
      ? details.competitionTypeOther.trim()
      : details.competitionType.trim();

  const inputPayload = {
    studentName: details.studentName.trim(),
    semester: details.semester.trim(),
    department: details.department.trim(),
    universityName: details.universityName.trim(),
    recipientTo: details.recipientTo.trim(),
    clubName: details.clubName.trim(),
    eventName: details.eventName.trim(),
    sickReason: details.sickReason.trim(),
    courseName: details.courseName.trim(),
    below50Reason: details.below50Reason.trim(),
    competitionName: details.competitionName.trim(),
    competitionType: effectiveCompetitionType,
    competitionOrganizer: details.competitionOrganizer.trim(),
    competitionVenue: details.competitionVenue.trim(),
    competitionTeamName: details.competitionTeamName.trim(),
    competitionDateDuration: details.competitionDateDuration.trim(),
  };

  const prompt = [
    'Convert the following university student application fields into natural formal Bangla (Bengali Unicode script).',
    'Rules:',
    '- studentName: transliterate phonetically into Bangla letters (e.g. "Shuvo Ahmed" -> "শুভ আহমেদ").',
    '- semester: convert to formal Bangla with Bangla digits (e.g. "8th" -> "অষ্টম", "Spring 2026" -> "বসন্ত ২০২৬", "Fall 2026" -> "শরৎ ২০২৬").',
    '- department: expand abbreviations and write full formal Bangla department name (e.g. "CSE" -> "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং", "EEE" -> "ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক ইঞ্জিনিয়ারিং", "BBA" -> "ব্যবসায় প্রশাসন").',
    '- universityName: translate/transliterate to formal Bangla (e.g. "Varendra University" -> "বরেন্দ্র বিশ্ববিদ্যালয়").',
    '- recipientTo: translate/transliterate to formal Bangla title (e.g. "Batch Coordinator" -> "ব্যাচ কোঅর্ডিনেটর", "Head of Department" -> "বিভাগীয় প্রধান").',
    '- clubName, eventName, courseName, sickReason, below50Reason, competitionName, competitionType, competitionOrganizer, competitionVenue, competitionTeamName, competitionDateDuration: translate or transliterate naturally into Bangla.',
    '- Convert any digits to Bangla digits (০-৯) and any month names to Bangla.',
    '- Return empty string "" for any input field that is empty.',
    '- Do NOT leave any English/Latin letters [A-Za-z] or English digits [0-9] in any value.',
    '',
    JSON.stringify(inputPayload, null, 2),
  ].join('\n');

  return {
    inputPayload,
    requestBody: {
      prompt,
      systemInstruction:
        'You convert university student application metadata into accurate, formal Bangla Unicode text. Output strictly valid JSON matching the schema with zero English letters or English digits.',
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          studentName: { type: 'STRING' },
          semester: { type: 'STRING' },
          department: { type: 'STRING' },
          universityName: { type: 'STRING' },
          recipientTo: { type: 'STRING' },
          clubName: { type: 'STRING' },
          eventName: { type: 'STRING' },
          sickReason: { type: 'STRING' },
          courseName: { type: 'STRING' },
          below50Reason: { type: 'STRING' },
          competitionName: { type: 'STRING' },
          competitionType: { type: 'STRING' },
          competitionOrganizer: { type: 'STRING' },
          competitionVenue: { type: 'STRING' },
          competitionTeamName: { type: 'STRING' },
          competitionDateDuration: { type: 'STRING' },
        },
      },
    },
  };
}

function getToneInstruction(tone: ToneOption): string {
  switch (tone) {
    case 'polite':
      return 'Use an extra polite, humble, and deeply respectful academic tone.';
    case 'concise':
      return 'Use a short, direct, and crisp formal academic tone without losing courtesy.';
    case 'formal':
    default:
      return 'Use a polished, standard formal academic tone suitable for university administration.';
  }
}

export function buildImproveWordingRequestPayload(params: {
  bodyText: string;
  language: Language;
  tone: ToneOption;
  addressTo: AddressTo | '';
  section: string;
}) {
  const { bodyText, language, tone, addressTo, section } = params;
  const isBangla = language === 'bn';
  const langLabel = isBangla ? 'Bangla (Unicode Bengali script)' : 'English';
  const salutationLabel =
    addressTo === 'maam'
      ? isBangla
        ? 'ম্যাডাম'
        : "Ma'am"
      : addressTo === 'both'
        ? isBangla
          ? 'স্যার/ম্যাডাম'
          : "Sir/Ma'am"
        : isBangla
          ? 'স্যার'
          : 'Sir';

  const toneGuidance = getToneInstruction(tone);
  const trimmedSection = section.trim();

  const prompt = isBangla
    ? [
        'Rewrite this student application in more polished, formal, respectful and natural Bangla (consistent প্রমিত চলিত রীতি).',
        'The output MUST be 100% Bangla Unicode text with Bangla digits (০-৯) and ZERO English words or Latin letters.',
        trimmedSection
          ? `Exception: keep the Section value "${trimmedSection}" exactly as written (do not translate or change "${trimmedSection}").`
          : '',
        `Keep all facts exactly the same: dates, names, IDs, reason, and the ${salutationLabel} salutation.`,
        'Do not add new facts. Keep it concise, one page long.',
        toneGuidance,
        'Return only the application body text, no explanations, no markdown, no Subject line, no salutation, and no signature/closing block.',
        '',
        'Original application body:',
        bodyText.trim(),
      ]
        .filter(Boolean)
        .join('\n')
    : [
        'Rewrite this student application in more polished, formal, respectful and natural wording.',
        `Keep the same language (${langLabel}).`,
        `Keep all facts exactly the same: dates, names, IDs, reason, and the ${salutationLabel} salutation.`,
        'Do not add new facts. Keep it concise, one page long.',
        toneGuidance,
        'Return only the application body text, no explanations, no markdown, no Subject line, no salutation, and no signature/closing block.',
        '',
        'Original application body:',
        bodyText.trim(),
      ].join('\n');

  const systemInstruction = isBangla
    ? 'You are an expert university academic writing editor fluent in formal Bangla. Output only plain-text Bangla body paragraphs separated by blank lines, with Bangla digits (০-৯), no markdown, and no English/Latin letters (except the exact Section code if present).'
    : 'You are an expert university academic writing editor fluent in formal English and formal Bangla. Output only plain-text body paragraphs separated by blank lines, with no markdown.';

  return { prompt, systemInstruction };
}

export function buildBanglaCleanupRetryPayload(textWithLatin: string, section: string) {
  const trimmedSection = section.trim();
  const prompt = [
    'Convert EVERY English word, English letter, and English digit in the following Bangla application body into natural formal Bangla and Bangla digits (০-৯).',
    trimmedSection
      ? `Keep ONLY the Section code "${trimmedSection}" unchanged if it refers to the student's section.`
      : '',
    'Keep all meanings, facts, and paragraph structure identical. Return ONLY the plain-text Bangla body paragraphs, no markdown, no Subject, no salutation, no signature.',
    '',
    textWithLatin,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    prompt,
    systemInstruction:
      'Output strictly 100% Bangla Unicode text with Bangla digits (০-৯) and zero English letters (except the exact Section code).',
  };
}
