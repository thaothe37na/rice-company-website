export function track(event: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  gtag?.("event", event, params ?? {});
  // Facebook Pixel: khách để lại thông tin = sự kiện Lead
  const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (event === "generate_lead") fbq?.("track", "Lead");
}
