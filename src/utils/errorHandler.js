// One short summary of a thrown value. SDK/Axios errors carry the whole HTTP response (CloudFront HTML pages
// included) and a stack; log only the status and the API's message.
export const describeError = (error) => {
  if (typeof error !== "object" || error === null) return { message: String(error).slice(0, 300) };

  const status = error.status ?? error.response?.status;
  const data = error.data ?? error.response?.data;
  let message = data?.errors?.[0]?.message ?? (typeof data?.message === "string" ? data.message : error.message);
  if (typeof message !== "string") message = String(message);
  if (/<html|<!doctype/i.test(message)) message = "HTML response";

  return { status, sdkMethod: error.sdkMethod, name: error.name, message: message.slice(0, 300) };
};

// The player's interactive session is no longer valid (they left the world, or the iframe outlived its nonce).
// The API answers 401, or 400 with "Invalid visitor session" / "Invalid jwt".
export const isSessionExpired = (error) =>
  error?.response?.status === 401 ||
  error?.status === 401 ||
  error?.message === "Invalid session token" ||
  ((error?.status ?? error?.response?.status) === 400 &&
    /Invalid visitor session|Invalid jwt/.test(describeError(error).message));

export const errorHandler = ({ credentials, error, functionName, message }) => {
  try {
    if (process.env.NODE_ENV === "development") console.log("Error:", error);
    else {
      // Only fields that locate the failure. credentials also carry displayName, username, profileId and the
      // interactiveNonce credential, which must not reach the logs.
      console.error(
        JSON.stringify({
          errorContext: {
            message,
            functionName,
          },
          requestContext: {
            urlSlug: credentials?.urlSlug,
            assetId: credentials?.assetId,
          },
          error: describeError(error),
        }),
      );

      return { error };
    }
  } catch (e) {
    console.error(JSON.stringify({ errorContext: { message: "Error printing the logs", functionName } }));
    return { e };
  }
};
