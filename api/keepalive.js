const supabase = require('../lib/supabase')

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // 1. Lakukan INSERT data baru ke database (aktivitas database asli)
    const { data: insData, error: insError } = await supabase
      .from('keepalive')
      .insert([{}])
      .select()

    if (insError) throw insError

    // 2. Lakukan DELETE data lama yang sudah lebih dari 2 hari agar tabel tetap bersih
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const { error: delError } = await supabase
      .from('keepalive')
      .delete()
      .lt('created_at', twoDaysAgo)

    if (delError) throw delError

    // 3. Tetap panggil storage sebagai pelengkap
    await supabase.storage.from('music-library').list('', { limit: 1 })

    return res.status(200).json({
      status: 'alive',
      database: 'write_and_cleanup_success',
      timestamp: new Date().toISOString()
    })
  } catch (err) {
    console.error('Keepalive error:', err)
    return res.status(500).json({ error: 'Keepalive failed', detail: err.message })
  }
}
