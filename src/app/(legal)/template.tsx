// Templates remount on navigation, so each legal page fades in. The layout (nav, frame) persists and does not.
export default function LegalTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-sequence">{children}</div>;
}
