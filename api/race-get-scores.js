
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

    // Vehicle names
    const vehicleNames = {
      0: 'Orange "A"',
      1: 'Graffiti',
      2: 'AK Angels'
    };

    // Colors matching your StartScreen stats
    const vehicleColors = {
      0: '#EB8226',
      1: '#C4D741',
      2: '#41C3EB'
    };

    // Format leaderboard with Construct 3 BBCode
    const lines = rows
      .map((row, i) => {
        let vehicle = '';

        if (row.vehicle !== null && row.vehicle !== undefined) {
          const vehicleName =
            vehicleNames[row.vehicle] ?? 'Unknown';

          const vehicleColor =
            vehicleColors[row.vehicle] ?? '#FFFFFF';

          vehicle =
            ` - [color=${vehicleColor}]${vehicleName}[/color]`;
        }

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
