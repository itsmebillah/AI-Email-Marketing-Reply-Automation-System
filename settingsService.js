class SettingsService {
  static get(key) {
    const rows = SheetService.getRows(CONFIG.SHEETS.SETTINGS);
    const matches = rows.filter(row => String(row.Key || '').trim() === key);
    return matches.length === 1 ? matches[0].Value : null;
  }

  static enabled(key) {
    return String(this.get(key)).trim().toLowerCase() === 'true';
  }

  static dailySendLimit() {
    const raw = Number(String(this.get('DAILY_SEND_LIMIT') || '').trim());
    return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : CONFIG.LIMITS.DAILY_SEND_DEFAULT;
  }
}
