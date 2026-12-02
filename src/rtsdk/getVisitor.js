import { errorHandler, isSessionExpired } from "../utils/errorHandler.js";
import { Visitor } from "./topiaInit.js";

export const getVisitor = async (credentials) => {
  try {
    const { assetId, interactiveNonce, interactivePublicKey, urlSlug, visitorId } = credentials;
    // specifying credentials here to avoid passing gameEngineId and iframeId
    const visitor = await Visitor.get(visitorId, urlSlug, {
      credentials: { assetId, interactiveNonce, interactivePublicKey, urlSlug, visitorId },
    });
    if (!visitor) throw "Not in world";

    let isInZone = true;
    const landmarkZonesArray = visitor.landmarkZonesString.split(",");
    if (!landmarkZonesArray.includes(assetId) && visitor.privateZoneId !== assetId) {
      isInZone = false;
      console.log("Visitor is not in zone");
      // Not in the zone. Can watch, but can't play.
    }
    return { success: true, visitor, isInZone };
  } catch (error) {
    const message = "Error getting visitor";
    // A stale session is the player's state, not a server failure: one info line without the word error.
    if (isSessionExpired(error))
      console.info(
        JSON.stringify({ level: "info", event: "rejected", functionName: "getVisitor", reason: "session expired" }),
      );
    else errorHandler({ credentials, error, functionName: "getVisitor", message });
    return { message, success: false };
  }
};
