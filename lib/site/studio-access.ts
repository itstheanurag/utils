/**
 * Global studio access flag.
 *
 * Set NEXT_PUBLIC_STUDIOS_ENABLED=false in the deployment environment to make
 * every studio route 404 and hide studio navigation/links from the public UI.
 *
 * Local development stays enabled unless explicitly disabled, so the studios
 * can still be tested before they are published.
 */
const configured = process.env.NEXT_PUBLIC_STUDIOS_ENABLED;

export const STUDIOS_ENABLED =
  configured === "true"
    ? true
    : configured === "false"
      ? false
      : process.env.NODE_ENV === "development";
