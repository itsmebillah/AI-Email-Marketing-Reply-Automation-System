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

  static setDailySendLimit(value) {
    const limit = Number(value);
    if (!Number.isFinite(limit) || !Number.isInteger(limit) || limit < 1) {
      throw new Error('Enter a whole number of at least 1 for the daily send limit.');
    }
    if (limit > CONFIG.LIMITS.DAILY_SEND_MAX) {
      throw new Error('The daily send limit cannot be more than ' + CONFIG.LIMITS.DAILY_SEND_MAX + ': that is the highest Gmail daily limit.');
    }
    const rows = SheetService.getRows(CONFIG.SHEETS.SETTINGS);
    if (rows.some(row => String(row.Key || '').trim() === 'DAILY_SEND_LIMIT')) {
      SheetService.updateRecord(CONFIG.SHEETS.SETTINGS, 'Key', 'DAILY_SEND_LIMIT', {Value: limit});
    } else {
      SheetService.appendRecord(CONFIG.SHEETS.SETTINGS, {Key: 'DAILY_SEND_LIMIT', Value: limit});
    }
    return limit;
  }
}
