class LeadProcessor {
  static processNewLeads() {
    let created = 0;
    if (SettingsService.enabled('AUTO_SEND_NEW_LEADS')) {
      const leads = SheetService.getRows(CONFIG.SHEETS.LEADS);
      const queue = HumanReviewService.index();
      const template = TemplateService.getTemplate('TMP001');
      if (template) {
        const seen = new Set();
        // Addresses already contacted (archive + EmailLogs), read once per
        // run. Archive rows with Status NEW are NOT contacted, so the
        // current batch queues normally.
        const contacted = LeadArchiveService.contacted();
        for (const lead of leads) {
          if (created >= 10) break;
          const email = EmailPolicy.email(lead.Email);
          const id = String(lead['Lead ID'] || '').trim();
          const key = 'INITIAL:' + id;
          if (!email || !id || lead.Status !== CONFIG.STATUS.NEW || lead.Send !== 'READY'
            || lead['Thread ID'] || queue.has(key) || seen.has(email) || EmailPolicy.suppressed(email)) continue;
          const matching = leads.filter(row => EmailPolicy.email(row.Email) === email || String(row['Lead ID']) === id);
          if (matching.length !== 1) continue;
          if (contacted.emails.has(email) || contacted.leadIds.has(id)) {
            LeadArchiveService.flagDuplicate(lead);
            continue;
          }
          seen.add(email);
          HumanReviewService.enqueue(lead, key, 'INITIAL', 'Initial outreach',
            GmailService.render(template.Body, lead), GmailService.render(String(template.Subject || ''), lead));
          created++;
        }
      }
    }
    AutoSendService.run();
    return created;
  }
}
