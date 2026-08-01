export class StringValidator {
  isEmpty(value?: string | null): boolean {
    return value == null || value.trim().length === 0;
  }

  isEmail(value: string): boolean {
    if (this.isEmpty(value)) return false;
    // simple but robust email regex
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(value);
  }
  
  matchesRegex(value: string, pattern: RegExp | string): boolean {
    if (this.isEmpty(value)) return false;
    const re = (pattern instanceof RegExp) ? pattern : new RegExp(pattern);
    return re.test(value);
  }

  contains(value: string, substr: string, caseSensitive = true): boolean {
    if (value == null || substr == null) return false;
    if (!caseSensitive) {
      return value.toLowerCase().indexOf(substr.toLowerCase()) !== -1;
    }
    return value.indexOf(substr) !== -1;
  }

  startsWith(value: string, prefix: string, caseSensitive = true): boolean {
    if (value == null || prefix == null) return false;
    if (!caseSensitive) return value.toLowerCase().startsWith(prefix.toLowerCase());
    return value.startsWith(prefix);
  }

  endsWith(value: string, suffix: string, caseSensitive = true): boolean {
    if (value == null || suffix == null) return false;
    if (!caseSensitive) return value.toLowerCase().endsWith(suffix.toLowerCase());
    return value.endsWith(suffix);
  }

  lengthBetween(value: string, min: number, max?: number): boolean {
    if (value == null) return false;
    const len = value.length;
    if (max === undefined) return len >= min;
    return len >= min && len <= max;
  }

  normalizeWhitespace(value: string): string {
    if (value == null) return '';
    return value.replace(/\s+/g, ' ').trim();
  }

  toTitleCase(value: string): string {
    if (this.isEmpty(value)) return '';
    return value.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase());
  }

  mask(value: string, unmaskedStart = 0, unmaskedEnd = 0, maskChar = '*'): string {
    if (value == null) return '';
    const len = value.length;
    const start = Math.max(0, unmaskedStart);
    const end = Math.max(0, unmaskedEnd);
    if (start + end >= len) return value;
    const maskedLen = Math.max(0, len - start - end);
    return value.substr(0, start) + maskChar.repeat(maskedLen) + value.substr(len - end, end);
  }

  sanitizeForFilename(value: string, replacement = '_'): string {
    if (value == null) return '';
    return value.replace(/[<>:"/\\|?*]+/g, replacement).trim();
  }

  escapeRegex(value: string): string {
    if (value == null) return '';
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

const validator = new StringValidator();
export default validator;
