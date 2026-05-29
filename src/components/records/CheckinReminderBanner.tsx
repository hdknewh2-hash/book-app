export function CheckinReminderBanner({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <div
      className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3"
      role="status"
    >
      <p className="text-sm font-medium text-amber-900">
        7일 회고가 {count}건 기다리고 있어요
      </p>
      <p className="mt-1 text-xs text-amber-800">
        아래 카드에서 회고를 남기거나, 이메일 알림을 설정했다면 메일함도 확인해
        보세요.
      </p>
    </div>
  );
}
