const supabase = require('../lib/supabase')

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { data, error } = await supabase.storage.from('music-library').list('', { limit: 1 })

    if (error) throw error

    return res.status(200).json({
      status: 'alive',
      timestamp: new Date().toISOString()
    })
  } catch (err) {
    console.error('Keepalive error:', err)
    return res.status(500).json({ error: 'Keepalive failed', detail: err.message })
  }
}
