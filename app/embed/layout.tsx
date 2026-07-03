export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-[280px] overflow-hidden bg-transparent">{children}</div>;
}
