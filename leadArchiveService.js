class LeadArchiveService {
  // Archive statuses that mean the address was already contacted. A row
  // with Status NEW is a lead waiting to be contacted, never a duplicate.
  static get CONTACTED_STATUSES() {
    return [
      CONFIG.STATUS.EMAIL_SENT, CONFIG.STATUS.CLOSED, CONFIG.STATUS.REPLIED,
      CONFIG.STATUS.AI_REPLIED, CONFIG.STATUS.HUMAN_REVIEW
    ];
  }

  // Rows from a tab, or [] when the tab is missing (older copies). The queue
  // must keep working even without an archive tab.
  static rows(name) {
    try {
      return SheetService.getRows(name);
    } catch (_) {
      return [];
    }
  }

  // Addresses and Lead IDs already contacted: archive rows with a contacted
  // status or a filled Last Sent, plus every Lead ID in EmailLogs.
  static contacted() {
    const emails = new Set();
    for (const row of this.rows(CONFIG.SHEETS.LEAD_ARCHIVE)) {
      const email = EmailPolicy.email(row.Email);
      if (!email) continue;
      const status = String(row.Status || '').trim().toUpperCase();
      const sent = row['Last Sent'];
      const sentFilled = sent instanceof Date
        ? Number.isFinite(sent.getTime())
        : String(sent || '').trim() !== '';
      if (this.CONTACTED_STATUSES.includes(status) || sentFilled) emails.add(email);
    }
    const leadIds = new Set();
    for (const row of this.rows(CONFIG.SHEETS.EMAIL_LOGS)) {
      const id = String(row['Lead ID'] || '').trim();
      if (id) leadIds.add(id);
    }
    return {emails, leadIds};
  }

  // Mirror a lead's send outcome into the archive, matched by email.
  // Best effort: a missing or duplicated archive row never breaks sending.
  static sync(lead, fields) {
    try {
      const email = EmailPolicy.email(lead.Email);
      if (!email) return;
      const sheet = SheetService.getSheet(CONFIG.SHEETS.LEAD_ARCHIVE);
      const headers = SheetService.header(sheet);
      const emailColumn = headers.indexOf('Email') + 1;
      if (!emailColumn) return;
      const record = {};
      if (fields.Status !== undefined) record.Status = fields.Status;
      if (fields['Last Sent'] !== undefined) record['Last Sent'] = fields['Last Sent'];
      if (!Object.keys(record).length) return;
      const count = sheet.getLastRow() - 1;
      const values = count > 0 ? sheet.getRange(2, emailColumn, count, 1).getValues() : [];
      const matches = values.flatMap(([value], index) =>
        EmailPolicy.email(value) === email ? [index + 2] : []);
      if (!matches.length) {
        const row = {Email: email, 'Date Added': new Date()};
        if (lead['Lead ID'] !== undefined) row['Lead ID'] = lead['Lead ID'];
        if (lead.Name) row.Business = lead.Name;
        Object.assign(row, record);
        SheetService.appendRecord(CONFIG.SHEETS.LEAD_ARCHIVE, row);
        return;
      }
      for (const rowNumber of matches) {
        for (const [field, value] of Object.entries(record)) {
          const column = headers.indexOf(field) + 1;
          if (column) sheet.getRange(rowNumber, column).setValue(SheetService.literal(value));
        }
      }
    } catch (error) {
      Logger.log('LeadArchive sync skipped for ' + (lead && lead.Email) + ': ' + error);
    }
  }

  // Flag a lead that was already contacted: Status DUPLICATE so it stays
  // filterable, Send HOLD so it can never queue again, the row in red,
  // and a visible note. Best effort; never throws.
  static flagDuplicate(lead) {
    const id = String(lead['Lead ID'] || '').trim();
    if (!id) return;
    try {
      SheetService.updateRecord(CONFIG.SHEETS.LEADS, 'Lead ID', id, {
        Status: CONFIG.STATUS.DUPLICATE, Send: 'HOLD'
      });
    } catch (error) {
      Logger.log('Could not mark duplicate lead ' + id + ': ' + error);
    }
    try {
      const sheet = SheetService.getSheet(CONFIG.SHEETS.LEADS);
      const headers = SheetService.header(sheet);
      let noteColumn = headers.indexOf('Notes') + 1;
      if (!noteColumn) {
        noteColumn = headers.length + 1;
        if (noteColumn > sheet.getMaxColumns()) sheet.insertColumnsAfter(sheet.getMaxColumns(), 1);
        sheet.getRange(1, noteColumn).setValue('Notes').setFontWeight('bold').setBackground('#E0EDEF');
      }
      const idColumn = headers.indexOf('Lead ID') + 1;
      const emailColumn = headers.indexOf('Email') + 1;
      const count = sheet.getLastRow() - 1;
      if (!idColumn || count <= 0) return;
      const ids = sheet.getRange(2, idColumn, count, 1).getValues();
      const matches = ids.flatMap(([value], index) => String(value).trim() === id ? [index + 2] : []);
      for (const rowNumber of matches) {
        sheet.getRange(rowNumber, 1, 1, sheet.getLastColumn()).setBackground('#F4CCCC');
        sheet.getRange(rowNumber, noteColumn).setValue('Already in archive');
        if (emailColumn) {
          sheet.getRange(rowNumber, emailColumn)
            .setNote('Already in archive: this email was already contacted.');
        }
      }
    } catch (error) {
      Logger.log('Could not flag duplicate lead ' + id + ': ' + error);
    }
  }
}
