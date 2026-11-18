// A call can list the error statuses it expects and explains on the page
// itself, e.g. `client.get(url, { quietStatuses: [409] })`. The global error
// toast (ErrorMiddleware) stays silent for those; every other error still shows.
export function isQuietError(error) {
  const status = error?.response?.status;
  const quiet = error?.config?.quietStatuses;
  return Array.isArray(quiet) && status !== undefined && quiet.includes(status);
}
