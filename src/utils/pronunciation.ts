const ACCENT_LABELS: Record<string, string> = {
  uk: 'UK',
  us: 'US',
  au: 'AU',
  ca: 'CA',
  ie: 'IE',
  nz: 'NZ',
  in: 'IN',
};

export function getAccentFromAudioUrl(url: string): string | null {
  const match = url.match(/-([a-z]{2})\.mp3(?:\?|$)/i);
  if (!match) return null;

  const code = match[1].toLowerCase();
  return ACCENT_LABELS[code] ?? code.toUpperCase();
}

export function getPronunciationLabel(phoneticText?: string, audioUrl?: string): string {
  const accent = audioUrl ? getAccentFromAudioUrl(audioUrl) : null;

  if (accent && phoneticText) {
    return `${accent} (${phoneticText})`;
  }
  if (accent) return accent;
  if (phoneticText) return phoneticText;
  return 'Pronunciation';
}

export function getResponsiveWordFontSize(word: string): number {
  const length = word.length;
  if (length > 30) return 18;
  if (length > 20) return 22;
  if (length > 14) return 24;
  return 28;
}
