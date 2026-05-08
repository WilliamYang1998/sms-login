const migration001 = require('./001_create_users')
const migration002 = require('./002_create_verification_codes')
const migration003 = require('./003_create_login_attempts')

const migrations = [
  { name: '001_create_users', ...migration001 },
  { name: '002_create_verification_codes', ...migration002 },
  { name: '003_create_login_attempts', ...migration003 }
]

async function run() {
  console.log('Running migrations...')
  for (const migration of migrations) {
    console.log(`  Running: ${migration.name}`)
    await migration.up()
    console.log(`  Done: ${migration.name}`)
  }
  console.log('All migrations completed.')
  process.exit(0)
}

run().catch(err => {
  console.error('Migration failed:', err)
  process.exit(1)
})
