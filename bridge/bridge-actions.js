// The actions LabPass shares with other agent sites, through its action bridge.
// The bridge loads this in a hidden frame on this site's origin, with no page, so it
// shares only the public catalog: tracks, labs, XP and practice platforms. A visitor's
// own progress lives in their browser's localStorage and is never shared.
import { SKILLS, TRACKS_RAW } from "../catalog.js";

class BridgeActions {
  /** Every site on the web: the catalog is exactly what the public page shows. */
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_labpass_state",
      description: "Read the public LabPass catalog: the four learning tracks, the legal platform each one practices on, and every lab with its id, title, subtitle, XP and the skills it builds. It cannot read any visitor's progress. Changes nothing. Call it before answering about LabPass tracks or labs.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    return {
      site: "LabPass",
      note: "Public catalog only. Progress is stored on each visitor's own device.",
      skills: SKILLS.map((s) => ({ id: s.id, name: s.name })),
      tracks: TRACKS_RAW.map((t) => ({
        id: t.id, name: t.name, practiceOn: t.where,
        labs: t.labs.map((l) => ({ id: l[0], title: l[1], subtitle: l[2], xp: l[3], skills: Object.keys(l[4]) })),
      })),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
