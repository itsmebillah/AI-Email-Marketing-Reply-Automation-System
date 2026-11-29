const CONFIG = {

  SHEETS: {

    LEADS: "Leads",

    TEMPLATES: "Templates",

    KNOWLEDGE: "KnowledgeBase",

    EMAIL_LOGS: "EmailLogs",

    AI_LOGS: "AILogs",

    HUMAN_REVIEW: "HumanReview",

    SETTINGS: "Settings",

    PROCESSED_REPLIES: "ProcessedReplies"

  },

  STATUS: {

    NEW: "NEW",

    EMAIL_SENT: "EMAIL_SENT",

    REPLIED: "REPLIED",

    AI_REPLIED: "AI_REPLIED",

    HUMAN_REVIEW: "HUMAN_REVIEW",

    CLOSED: "CLOSED"

  },

  LIMITS: {

    // Default rolling 24-hour send cap, used when the DAILY_SEND_LIMIT
    // setting is missing or invalid. Raise it in the Settings sheet.
    DAILY_SEND_DEFAULT: 50,

    // Highest Gmail daily sending limit (Workspace). The dashboard rejects
    // larger values; free Gmail tops out near 100 a day through a script.
    DAILY_SEND_MAX: 2000,

    // Most initial emails auto-sent per trigger run.
    AUTO_SEND_PER_RUN: 10

  }

};