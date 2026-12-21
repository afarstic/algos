export default {
  async fetch(request, env) {
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    try {
      // Проверяем переменные
      console.log('GIST_ID:', env.GIST_ID ? 'установлен' : 'НЕ УСТАНОВЛЕН');
      console.log('GITHUB_TOKEN:', env.GITHUB_TOKEN ? 'установлен' : 'НЕ УСТАНОВЛЕН');

      const GIST_ID = env.GIST_ID;
      const GITHUB_TOKEN = env.GITHUB_TOKEN;

      if (!GIST_ID || !GITHUB_TOKEN) {
        console.error('Переменные окружения не установлены!');
        return new Response(JSON.stringify({ error: 'Server configuration error' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // GET /load
      if (url.pathname === '/load' && request.method === 'GET') {
        console.log('GET /load - загружаем из Gist:', GIST_ID);

        const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Algos-Auth'
          }
        });

        console.log('GitHub ответ:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('GitHub error:', errorText);
          return new Response(JSON.stringify({ error: 'Failed to load from GitHub', details: errorText }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const gist = await response.json();

        if (!gist.files || !gist.files['users.json']) {
          console.error('Файл users.json не найден в Gist');
          return new Response(JSON.stringify({ error: 'users.json not found in Gist' }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const content = gist.files['users.json'].content;
        console.log('Загружено из Gist, размер:', content.length);

        // Парсим содержимое и возвращаем
        const data = JSON.parse(content);
        return new Response(JSON.stringify(data), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // POST /save
      if (url.pathname === '/save' && request.method === 'POST') {
        console.log('POST /save - сохраняем в Gist:', GIST_ID);

        const data = await request.json();
        console.log('Данные для сохранения:', JSON.stringify(data).substring(0, 100));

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

        console.log('GitHub ответ:', response.status, response.statusText);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('GitHub error:', errorText);
          return new Response(JSON.stringify({ error: 'Failed to save to GitHub', details: errorText }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        console.log('Успешно сохранено в Gist');
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      return new Response('Not Found', {
        status: 404,
        headers: corsHeaders
      });

    } catch (error) {
      console.error('Исключение:', error.message, error.stack);
      return new Response(JSON.stringify({ error: error.message, stack: error.stack }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
};
