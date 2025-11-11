const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres:postgres@localhost:5433/callpe'
});

async function cleanup() {
  const client = await pool.connect();
  try {
    // Update all calls to ended
    const callsResult = await client.query(`
      UPDATE calls
      SET status = 'ended', ended_at = NOW(), updated_at = NOW()
      WHERE status != 'ended'
    `);
    console.log(`✅ Updated ${callsResult.rowCount} calls to 'ended'`);

    // Update all participants to left
    const participantsResult = await client.query(`
      UPDATE call_participants
      SET left_at = NOW(), updated_at = NOW()
      WHERE left_at IS NULL
    `);
    console.log(`✅ Updated ${participantsResult.rowCount} participants with left_at`);

    console.log('✅ Database cleaned successfully');
  } catch (error) {
    console.error('❌ Error cleaning database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

cleanup();
