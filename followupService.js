class FollowupService {
  static run() {
    if (!SettingsService.enabled('FOLLOWUP_QUEUE_ENABLED')) return 0;
    const template = TemplateService.getTemplate('TMP002');
    if (!template) return 0;
    const queue = HumanReviewService.index();
    const now = new Date();
    let created = 0;
    for (const lead of SheetService.getRows(CONFIG.SHEETS.LEADS)) {
      if (created >= 10) break;
      this.backfillFollowUpDate(lead);
      if (!EmailPolicy.canFollowUp(lead, now)) continue;
      const id = String(lead['Lead ID'] || '').trim();
      const email = EmailPolicy.email(lead.Email);
      const key = 'FOLLOWUP:' + id + ':' + Number(lead['Follow-up Count'] || 0);
      if (!id || !email || queue.has(key) || EmailPolicy.suppressed(email)) continue;
      let thread;
      try {
        thread = GmailService.inspect(lead);
      } catch (_) {
        continue;
      }
      if (thread.inbound.length || thread.hasUnrecognizedSender) continue;
      HumanReviewService.enqueue(lead, key, 'FOLLOWUP', 'Scheduled follow-up',
        GmailService.render(template.Body, lead), thread.anchor.getSubject(), thread.anchor.getId());
      created++;
    }
    return created;
  }

  // Backfill for leads whose initial mail was sent before the fix that sets
  // the follow-up date on send: give them Last Sent + 7 days and count 0 so
  // follow-ups can be queued for them. Only fills an empty date, never
  // overwrites an existing one, and only for sent leads with a thread.
  static backfillFollowUpDate(lead) {
    if (lead.Status !== CONFIG.STATUS.EMAIL_SENT) return;
    if (!lead['Thread ID']) return;
    const id = String(lead['Lead ID'] || '').trim();
    if (!id) return;
    const lastSent = lead['Last Sent'];
    if (!(lastSent instanceof Date) || !Number.isFinite(lastSent.getTime())) return;
    if (lead['Follow-up Date']) return;
    const next = new Date(lastSent);
    next.setDate(next.getDate() + 7);
    try {
      SheetService.updateRecord(CONFIG.SHEETS.LEADS, 'Lead ID', id,
        {'Follow-up Date': next, 'Follow-up Count': 0});
    } catch (_) {
      return;
    }
    lead['Follow-up Date'] = next;
    lead['Follow-up Count'] = 0;
  }
}
