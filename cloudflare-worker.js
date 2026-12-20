// Cloudflare Worker - серверный прокси для GitHub API
// Развертывается на workers.cloudflare.com

export default {
  async fetch(request, env) {
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    // Handle preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    // Получаем токены из переменных окружения (секретно на Cloudflare)
    const GIST_ID = env.GIST_ID;
    const GITHUB_TOKEN = env.GITHUB_TOKEN;

    try {
      // GET /load - загрузка данных из Gist
      if (url.pathname === '/load' && request.method === 'GET') {
        const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Algos-Auth'
          }
        });

        if (!response.ok) {
          return new Response(JSON.stringify({ error: 'Failed to load' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const gist = await response.json();
        const content = gist.files['users.json'].content;

        return new Response(content, {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // POST /save - сохранение данных в Gist
      if (url.pathname === '/save' && request.method === 'POST') {
        const data = await request.json();

        const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json',
            'User-Agent': 'Algos-Auth'
          },
          body: JSON.stringify({
            files: {
              'users.json': {
                content: JSON.stringify(data, null, 2)
              }
            }
          })
        });

        if (!response.ok) {
          return new Response(JSON.stringify({ error: 'Failed to save' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response('Not Found', {
        status: 404,
        headers: corsHeaders
      });

    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
