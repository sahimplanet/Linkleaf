export function calculateAgeFromDob(dobString: string): number | null {
  if (!dobString) return null;
  const parsed = new Date(`${dobString}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age;
}

export function validateTeenAge14to18(dobString: string): string | null {
  if (!dobString.trim()) {
    return "Please enter your date of birth.";
  }
  const age = calculateAgeFromDob(dobString);
  if (age === null) {
    return "Enter a valid date of birth.";
  }
  if (age < 14 || age > 18) {
    return `You must be between 14 and 18 years old (entered age: ${age}).`;
  }
  return null;
}

export function isMatchingPlatformUrl(url: string, domainKeywords: string[]): boolean {
  if (!url.trim()) return false;
  try {
    const normalized = /^https?:\/\//i.test(url.trim())
      ? url.trim()
      : `https://${url.trim()}`;
    const host = new URL(normalized).hostname.toLowerCase().replace(/^www\./, "");
    return domainKeywords.some((kw) => host === kw || host.endsWith(`.${kw}`));
  } catch {
    return false;
  }
}
