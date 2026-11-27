export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;

  try {
    const r = await fetch(
      `${SUPABASE_URL}/rest/v1/race_highscores?select=player_name,score,vehicle&order=score.asc&limit=10`,
      {
        headers: {
          apikey: SUPABASE_KEY
        }
      }
    );

    if (!r.ok) {
      const txt = await r.text();

      return res.status(r.status).json({
        error: 'Failed to fetch scores',
        detail: txt
      });
    }

    const rows = await r.json();

    const vehicleNames = {
      0: 'Orange "A"',
      1: 'Graffiti',
      2: 'AK Angels'
    };

    const lines = rows
      .map((row, i) => {
        const vehicle =
          row.vehicle === null || row.vehicle === undefined
            ? ''
            : ` - ${vehicleNames[row.vehicle] ?? 'Unknown'}`;

        return `${i + 1}. ${row.player_name} - ${(row.score / 1000).toFixed(2)}s${vehicle}`;
      })
      .join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');

    return res.status(200).send(lines || 'No scores yet');

  } catch (err) {
    return res.status(500).json({
      error: 'Fetch failed',
      message: String(err)
    });
  }
}
