class AutoSendService {
  static isEnabled() {
    return String(SettingsService.get('AUTO_SEND') || '').trim().toUpperCase() === 'START';
  }

  static run() {
    if (!this.isEnabled()) return 0;
    if (!EmailPolicy.sendEnabled()) return 0;
    const pending = SheetService.getRows(CONFIG.SHEETS.HUMAN_REVIEW)
      .filter(row => row.Kind === 'INITIAL' && row.Status === 'PENDING');
    let sent = 0;
    for (const review of pending) {
      if (sent >= CONFIG.LIMITS.AUTO_SEND_PER_RUN) break;
      const request = {
        id: String(review['Review ID']),
        action: 'SEND',
        draft: String(review.Draft || ''),
        revision: String(review['Draft Revision'] || '')
      };
      try {
        HumanReviewService.decide(request);
        sent++;
      } catch (error) {
        const message = String((error && error.message) || '');
        if (message.indexOf('rolling 24-hour limit') !== -1
          || message.indexOf('Sending is paused') !== -1) break;
        Logger.log('Auto-send skipped ' + request.id + ': ' + message);
        continue;
      }
      Utilities.sleep(2000);
    }
    return sent;
  }
}
