const db = require('./src/utils/db');

async function test() {
    try {
        const [result] = await db.query('SELECT 1+1 AS solution');
        console.log('✅ Database working! Result:', result[0].solution);
    } catch (err) {
        console.error('❌ Database error:', err.message);
    }
    process.exit();
}
test();