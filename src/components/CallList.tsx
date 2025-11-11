/**
 * CallList Component
 * Shows history of calls (missed, ended, ongoing) with search functionality
 * Reference: PRD.md Section 9
 */

export default function CallList() {
  return (
    <div className="call-list">
      <h2>Call History</h2>
      <input type="text" placeholder="Search contacts..." />
      <div className="call-list-items">
        {/* TODO: Implement call history list */}
        <p>No calls yet</p>
      </div>
    </div>
  );
}
