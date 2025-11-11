import CallList from '../components/CallList';

export function CallHistoryPage() {
  return (
    <div className="flex-1">
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">Call History</h1>
        <CallList />
      </div>
    </div>
  );
}
