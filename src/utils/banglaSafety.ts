import { BanglaConvertedFields, GeneratedApplication, StudentDetails } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

const ORDINAL_MAP: Record<number, string> = {
  1: '১ম',
  2: '২য়',
  3: '৩য়',
  4: '৪র্থ',
  5: '৫ম',
  6: '৬ষ্ঠ',
  7: '৭ম',
  8: '৮ম',
  9: '৯ম',
  10: '১০ম',
};

export function toBanglaBatch(rawBatch: string): string {
  const trimmed = rawBatch.trim();
  if (!trimmed) return '';

  const match = trimmed.match(/^(\d+)\s*(st|nd|rd|th)?$/i);
  if (match) {
    const num = Number(match[1]);
    if (match[2]) {
      return ORDINAL_MAP[num] ?? `${toBanglaDigits(num)}তম`;
    }
    return toBanglaDigits(trimmed);
  }

  // Replace trailing English ordinal suffixes attached to digits (e.g., "Batch 21st" -> "২১তম")
  return toBanglaDigits(
    trimmed.replace(/(\d+)\s*(st|nd|rd|th)\b/gi, (_m, n: string) => {
      const num = Number(n);
      return ORDINAL_MAP[num] ?? `${toBanglaDigits(num)}তম`;
    })
  );
}

export function buildLocalFallbackBanglaFields(
  details: StudentDetails
): BanglaConvertedFields {
  return {
    studentName: details.studentName.trim(),
    studentId: toBanglaDigits(details.studentId.trim()),
    semester: toBanglaBatch(details.semester.trim()),
    batch: toBanglaBatch(details.batch.trim()),
    department: details.department.trim(),
    contactNumber: toBanglaDigits(details.contactNumber.trim()),
    universityName: details.universityName.trim(),
    recipientTo: details.recipientTo.trim(),
    clubName: details.clubName.trim(),
    eventName: details.eventName.trim(),
    sickReason: details.sickReason.trim(),
    courseName: details.courseName.trim(),
    below50Reason: details.below50Reason.trim(),
  };
}

const WORD_GLOSSARY: Record<string, string> = {
  cse: 'কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং',
  eee: 'ইলেকট্রিক্যাল অ্যান্ড ইলেকট্রনিক ইঞ্জিনিয়ারিং',
  bba: 'ব্যবসায় প্রশাসন',
  mba: 'স্নাতকোত্তর ব্যবসায় প্রশাসন',
  ece: 'ইলেকট্রনিক্স অ্যান্ড কমিউনিকেশন ইঞ্জিনিয়ারিং',
  ete: 'ইলেকট্রনিক্স অ্যান্ড টেলিকমিউনিকেশন ইঞ্জিনিয়ারিং',
  ce: 'সিভিল ইঞ্জিনিয়ারিং',
  me: 'মেকানিক্যাল ইঞ্জিনিয়ারিং',
  llb: 'আইন বিভাগ',
  eng: 'ইংরেজি',
  english: 'ইংরেজি',
  bangla: 'বাংলা',
  university: 'বিশ্ববিদ্যালয়',
  varendra: 'বরেন্দ্র',
  dhaka: 'ঢাকা',
  rajshahi: 'রাজশাহী',
  chittagong: 'চট্টগ্রাম',
  department: 'বিভাগ',
  dept: 'বিভাগ',
  head: 'প্রধান',
  chairman: 'চেয়ারম্যান',
  chairperson: 'চেয়ারপারসন',
  dean: 'ডিন',
  coordinator: 'কোঅর্ডিনেটর',
  batch: 'ব্যাচ',
  semester: 'সেমিস্টার',
  section: 'সেকশন',
  spring: 'বসন্ত',
  summer: 'গ্রীষ্ম',
  fall: 'শরৎ',
  autumn: 'শরৎ',
  winter: 'শীত',
  club: 'ক্লাব',
  society: 'সোসাইটি',
  robotic: 'রোবটিক',
  robotics: 'রোবটিক্স',
  programming: 'প্রোগ্রামিং',
  computer: 'কম্পিউটার',
  science: 'সায়েন্স',
  engineering: 'ইঞ্জিনিয়ারিং',
  tech: 'টেক',
  fest: 'ফেস্ট',
  event: 'অনুষ্ঠান',
  program: 'অনুষ্ঠান',
  activity: 'কার্যক্রম',
  activities: 'কার্যক্রম',
  attendance: 'উপস্থিতি',
  recovery: 'পুনরুদ্ধার',
  application: 'আবেদন',
  course: 'কোর্স',
  teacher: 'শিক্ষক',
  lecturer: 'প্রভাষক',
  professor: 'অধ্যাপক',
  sir: 'স্যার',
  maam: 'ম্যাডাম',
  madam: 'ম্যাডাম',
  fever: 'জ্বর',
  illness: 'অসুস্থতা',
  sick: 'অসুস্থতা',
  medical: 'চিকিৎসা',
  and: 'অ্যান্ড',
  of: 'অব',
  the: 'দ্য',
  for: 'ফর',
  in: 'ইন',
};

function transliterateEnglishWordToBangla(word: string): string {
  const lower = word.toLowerCase();
  if (WORD_GLOSSARY[lower]) {
    return WORD_GLOSSARY[lower];
  }

  let out = '';
  let i = 0;

  while (i < lower.length) {
    const rest = lower.slice(i);
    const isStart = i === 0;

    if (rest.startsWith('sh')) {
      out += 'শ';
      i += 2;
      continue;
    }
    if (rest.startsWith('ch')) {
      out += 'চ';
      i += 2;
      continue;
    }
    if (rest.startsWith('th')) {
      out += 'থ';
      i += 2;
      continue;
    }
    if (rest.startsWith('ph')) {
      out += 'ফ';
      i += 2;
      continue;
    }
    if (rest.startsWith('kh')) {
      out += 'খ';
      i += 2;
      continue;
    }
    if (rest.startsWith('gh')) {
      out += 'ঘ';
      i += 2;
      continue;
    }
    if (rest.startsWith('ng')) {
      out += 'ং';
      i += 2;
      continue;
    }
    if (rest.startsWith('oo') || rest.startsWith('uu')) {
      out += isStart ? 'উ' : 'ু';
      i += 2;
      continue;
    }
    if (rest.startsWith('ee') || rest.startsWith('ii')) {
      out += isStart ? 'ই' : 'ী';
      i += 2;
      continue;
    }
    if (rest.startsWith('ai')) {
      out += isStart ? 'আই' : 'াই';
      i += 2;
      continue;
    }
    if (rest.startsWith('ou') || rest.startsWith('ow')) {
      out += isStart ? 'আউ' : 'াউ';
      i += 2;
      continue;
    }

    const ch = lower[i];
    switch (ch) {
      case 'a':
        out += isStart ? 'আ' : 'া';
        break;
      case 'e':
        out += isStart ? 'এ' : 'ে';
        break;
      case 'i':
        out += isStart ? 'ই' : 'ি';
        break;
      case 'o':
        out += isStart ? 'ও' : 'ো';
        break;
      case 'u':
        out += isStart ? 'উ' : 'ু';
        break;
      case 'b':
        out += 'ব';
        break;
      case 'c':
        out += rest[1] === 'e' || rest[1] === 'i' || rest[1] === 'y' ? 'স' : 'ক';
        break;
      case 'd':
        out += 'দ';
        break;
      case 'f':
        out += 'ফ';
        break;
      case 'g':
        out += 'গ';
        break;
      case 'h':
        out += 'হ';
        break;
      case 'j':
        out += 'জ';
        break;
      case 'k':
        out += 'ক';
        break;
      case 'l':
        out += 'ল';
        break;
      case 'm':
        out += 'ম';
        break;
      case 'n':
        out += 'ন';
        break;
      case 'p':
        out += 'প';
        break;
      case 'q':
        out += 'ক';
        break;
      case 'r':
        out += 'র';
        break;
      case 's':
        out += 'স';
        break;
      case 't':
        out += 'ট';
        break;
      case 'v':
        out += 'ভ';
        break;
      case 'w':
        out += 'ও';
        break;
      case 'x':
        out += 'ক্স';
        break;
      case 'y':
        out += isStart ? 'ইয়' : 'য়';
        break;
      case 'z':
        out += 'জ';
        break;
      default:
        out += ch;
        break;
    }
    i += 1;
  }

  return out;
}

export function sanitizeBanglaSegment(text: string): string {
  if (!text) return text;
  const withBanglaDigits = toBanglaDigits(text);
  return withBanglaDigits.replace(/[A-Za-z]+/g, (word) =>
    transliterateEnglishWordToBangla(word)
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function replaceSectionPlaceholders(
  text: string,
  sectionValue: string
): string {
  const sec = sectionValue.trim();
  if (!text) return text;

  let result = text
    // Damaged/box-wrapped token artifacts like ▯সেকশন_টোকেন▯ or \uE000...\uE001
    .replace(/[\uE000\uE001▯□]+[^\s,।)]*/g, sec)
    .replace(/[^\s,।)]*[\uE000\uE001▯□]+/g, sec)
    // Bracketed placeholders like {{section}} or [[SECTION]]
    .replace(/\{\{[^}]*\}\}/g, sec)
    .replace(/\[\[[^\]]*\]\]/g, sec)
    // Explicit TOKEN / টোকেন placeholders
    .replace(
      /(সেকশন\s*[:：-]?\s*)(?:সেকশন_?টোকেন|টোকেন|SECTION_?TOKEN|TOKEN)(?=$|[\s),।.-])/gi,
      `$1${sec}`
    )
    .replace(/\b(?:SECTION_?TOKEN|TOKEN)\b/gi, sec)
    .replace(/সেকশন_?টোকেন/g, sec);

  if (sec) {
    result = result.replace(/(সেকশন\s*[:：-]?\s*)টোকেন(?=$|[\s),।.-])/g, `$1${sec}`);
  }

  return result;
}

function sanitizePreservingExactMatches(
  text: string,
  regex: RegExp,
  sec: string
): string {
  let out = '';
  let lastIndex = 0;
  let matchedAny = false;

  regex.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    matchedAny = true;
    const prefix = match[1] ?? '';
    const secStart = match.index + prefix.length;
    const secEnd = secStart + match[2].length;

    out += sanitizeBanglaSegment(text.slice(lastIndex, secStart));
    out += sec;
    lastIndex = secEnd;
  }

  if (!matchedAny) {
    return '';
  }

  out += sanitizeBanglaSegment(text.slice(lastIndex));
  return out;
}

export function sanitizeBanglaTextPreservingSection(
  text: string,
  sectionValue: string
): string {
  const withCleanPlaceholders = replaceSectionPlaceholders(text, sectionValue);
  const sec = sectionValue.trim();

  if (!sec) {
    return sanitizeBanglaSegment(withCleanPlaceholders);
  }

  // First try labeled Section occurrences ("সেকশন: C", "সেকশন C", "Section: C")
  const labeledRegex = new RegExp(
    `((?:সেকশন|Section)\\s*[:：-]?\\s*)(${escapeRegExp(sec)})(?=$|[^A-Za-z0-9])`,
    'gi'
  );
  const labeledResult = sanitizePreservingExactMatches(
    withCleanPlaceholders,
    labeledRegex,
    sec
  );
  if (labeledResult) {
    return labeledResult;
  }

  // Fallback: standalone exact Section token wrapped in delimiters
  const standaloneRegex = new RegExp(
    `(^|[\\s(,])(${escapeRegExp(sec)})(?=$|[\\s),।.-])`,
    'g'
  );
  const standaloneResult = sanitizePreservingExactMatches(
    withCleanPlaceholders,
    standaloneRegex,
    sec
  );
  if (standaloneResult) {
    return standaloneResult;
  }

  return sanitizeBanglaSegment(withCleanPlaceholders);
}

export function sanitizeBanglaApplication(
  app: GeneratedApplication,
  bodyText: string,
  sectionValue: string
): { application: GeneratedApplication; bodyText: string } {
  const sanitizedApp: GeneratedApplication = {
    dateLine: sanitizeBanglaSegment(app.dateLine),
    toLines: app.toLines.map((line) => sanitizeBanglaSegment(line)),
    subject: sanitizeBanglaSegment(app.subject),
    salutation: sanitizeBanglaSegment(app.salutation),
    body: sanitizeBanglaTextPreservingSection(app.body, sectionValue),
    closingTitle: sanitizeBanglaSegment(app.closingTitle),
    closingLines: app.closingLines.map((line) =>
      sanitizeBanglaTextPreservingSection(line, sectionValue)
    ),
  };

  return {
    application: sanitizedApp,
    bodyText: sanitizeBanglaTextPreservingSection(bodyText, sectionValue),
  };
}
