const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const now = Date.now();
const hour = 3600000;
const tables = {
  HumanReview: [
    {Status: 'SENT', 'Decision At': new Date(now - hour)},
    {Status: 'SENDING', 'Decision At': new Date(now - 2 * hour)},
    {Status: 'SEND_UNKNOWN', 'Decision At': new Date(now - 23 * hour)},
    // Outside the rolling window, still pending, and undated rows use no quota.
    {Status: 'SENT', 'Decision At': new Date(now - 25 * hour)},
    {Status: 'PENDING', 'Decision At': new Date(now - hour)},
    {Status: 'SENT', 'Decision At': ''}
  ],
  EmailLogs: [
    {Type: 'AUTO_REPLY', 'Sent Date': new Date(now - hour)},
    {Type: 'AUTO_REPLY_UNKNOWN', 'Sent Date': new Date(now - 3 * hour)},
    {Type: 'AUTO_REPLY_SENDING', 'Sent Date': new Date(now - 26 * hour)},
    // Reviewer-approved sends are counted from HumanReview, not again here.
    {Type: 'INITIAL', 'Sent Date': new Date(now - hour)},
    {Type: 'FOLLOWUP', 'Sent Date': new Date(now - hour)},
    {Type: 'REPLY', 'Sent Date': new Date(now - hour)}
  ],
  Leads: [{
    'Lead ID': 'L1', Email: 'buyer@example.test', Status: 'NEW', Send: 'READY', 'Thread ID': ''
  }],
  Suppressions: []
};
const props = new Map([
  ['REVIEWER_EMAIL', 'owner@example.test'],
  ['EMAIL_SENDING_SETTINGS_SHEET_ID', 'workbook']
]);
const context = vm.createContext({
  console,
  PropertiesService: {getScriptProperties: () => ({getProperty: key => props.get(key)})},
  Session: {
    getEffectiveUser: () => ({getEmail: () => 'owner@example.test'}),
    getActiveUser: () => ({getEmail: () => 'owner@example.test'})
  },
  SpreadsheetApp: {getActiveSpreadsheet: () => ({getId: () => 'workbook'}), flush() {}},
  GmailApp: {getAliases: () => []},
  Utilities: {getUuid: () => 'revision-1'},
  SettingsService: {
    get: key => key === 'EMAIL_SEND_ENABLED',
    // Two reviewed sends in the last day would fit under the old counting;
    // with auto-replies included the shared quota of 4 is already used up.
    dailySendLimit: () => 4
  },
  SheetService: {
    getRows: name => tables[name].map(row => ({...row})),
    updateRecord: (name, key, id, values) =>
      Object.assign(tables[name].find(row => row[key] === id), values)
  },
  LeadArchiveService: {sync() {}}
});
for (const file of ['config.js', 'emailPolicy.js', 'humanReviewService.js']) {
  new vm.Script(fs.readFileSync(path.join(root, file), 'utf8'), {filename: file}).runInContext(context);
}
const run = code => vm.runInContext(code, context);

assert.deepEqual({...run(`EmailPolicy.rollingSendAttempts(${now})`)},
  {total: 5, reviewed: 3, autoReplies: 2});

// A reviewer-approved send is refused once auto-replies plus earlier
// reviewed sends reach DAILY_SEND_LIMIT, and the review stays pending.
tables.HumanReview = [{
  'Review ID': 'INITIAL:L1', 'Lead ID': 'L1', Email: 'buyer@example.test',
  Kind: 'INITIAL', Status: 'PENDING', Subject: 'Hello', Draft: 'Draft body',
  'Draft Revision': 'revision-1', 'Decision At': ''
},
...tables.HumanReview];
tables.EmailLogs = tables.EmailLogs.slice(0, 1); // total is now 3 reviewed + 1 auto = 4
assert.throws(
  () => run(`HumanReviewService.decide({id: 'INITIAL:L1', action: 'SEND', draft: 'Draft body', revision: 'revision-1'})`),
  /rolling 24-hour limit/);
assert.equal(tables.HumanReview[0].Status, 'PENDING');
console.log('PASS: rolling send attempts count reviewed and auto-reply sends once, and the shared limit blocks a reviewed send.');
