/** Next gọi một lần khi server khởi động. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  const { importOld } = await import("@/lib/import-old");
  await importOld().catch((e) => console.error("[import] chưa chép được dữ liệu web cũ", e));
}
