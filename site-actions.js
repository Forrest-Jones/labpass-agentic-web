// Registers LabPass's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Every action wraps a function on App.page (app.js), the same rules the page's own
// buttons use. Operations return {ok: false, reason, field} when they refuse input.
import { App } from "./app.js";

class SiteActions {
  /**
   * Register every LabPass action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.completeLabAction());
    actions.register(SiteActions.uncompleteLabAction());
    actions.register(SiteActions.setGoalAction());
    actions.register(SiteActions.openTabAction());
    actions.register(SiteActions.logSessionAction());
  }

  static labIdSchema(description) {
    return { type: "string", enum: App.page.labIds(), description };
  }

  static readStateAction() {
    return {
      name: "get_labpass_state",
      description: "Read the visitor's LabPass progress on this device: level, XP, streak, the four tracks with every lab (id, title, XP, done or not), skill scores, badges with progress, the session goal, the timer and the last five logged sessions. Also says whether the page shows demo data. Call it before answering about progress, labs, badges or what to study next, and again in each turn that needs it: the visitor can also use the page.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.readState(),
    };
  }

  static completeLabAction() {
    return {
      name: "complete_lab",
      description: "Mark one lab complete when the visitor says they finished it, with a lab id from website_get_labpass_state. Adds the lab's XP. The visitor can undo it on the Roadmap tab or with website_uncomplete_lab. Returns the updated state, or ok false with a reason.",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, required: ["labId"],
        properties: { labId: SiteActions.labIdSchema("Lab id from website_get_labpass_state.") } },
      execute: (args) => App.page.completeLab(args.labId),
    };
  }

  static uncompleteLabAction() {
    return {
      name: "uncomplete_lab",
      description: "Un-check one completed lab when the visitor asks, with a lab id from website_get_labpass_state. Removes that lab's XP. Returns the updated state, or ok false with a reason.",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, required: ["labId"],
        properties: { labId: SiteActions.labIdSchema("Lab id from website_get_labpass_state.") } },
      execute: (args) => App.page.uncompleteLab(args.labId),
    };
  }

  static setGoalAction() {
    return {
      name: "set_session_goal",
      description: "Set the focus-session goal shown on the Session tab when the visitor asks. Allowed values are in goalOptions from website_get_labpass_state.",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, required: ["minutes"],
        properties: { minutes: { type: "integer", enum: [15, 25, 45, 60], description: "Goal length in minutes." } } },
      execute: (args) => App.page.setGoal(args.minutes),
    };
  }

  static openTabAction() {
    return {
      name: "open_tab",
      description: "Show one of the app's tabs so the visitor can see it: home, roadmap, timer (the Session tab), skills or badges.",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, required: ["tab"],
        properties: { tab: { type: "string", enum: ["home", "roadmap", "timer", "skills", "badges"], description: "The tab to open." } } },
      execute: (args) => App.page.openTab(args.tab),
    };
  }

  static logSessionAction() {
    return {
      name: "log_study_session",
      description: "Add a finished study session to the log, for a lab id from website_get_labpass_state, with whole minutes (1 to 600) and an optional short note of what the visitor learned. Ask for the minutes and the lab if the visitor did not say them. Logged sessions cannot be deleted on the page, so the browser asks the visitor to confirm. Earns 1 XP per minute and counts toward the streak. Returns a receipt, or ok false with a reason.",
      effect: "irreversible",
      inputSchema: { type: "object", additionalProperties: false, required: ["labId", "minutes"],
        properties: {
          labId: SiteActions.labIdSchema("Lab id the session was spent on."),
          minutes: { type: "integer", minimum: 1, maximum: 600, description: "Whole minutes studied." },
          note: { type: "string", maxLength: 280, description: "Optional note in the visitor's words." },
        } },
      execute: (args) => App.page.logSession(args),
    };
  }
}

export const registerActions = SiteActions.registerActions;
