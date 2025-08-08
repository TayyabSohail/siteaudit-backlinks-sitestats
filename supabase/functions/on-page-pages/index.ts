import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const { jobId } = await req.json();

  const credentials = {
    login: Deno.env.get('DATAFORSEO_LOGIN'),
    password: Deno.env.get('DATAFORSEO_PASSWORD'),
  };

  if (!credentials.login || !credentials.password) {
    return new Response(
      JSON.stringify({ error: 'Missing DataForSEO credentials' }),
      { status: 500 },
    );
  }

  try {
    const apiResponse = await fetch(
      `https://api.dataforseo.com/v3/on_page/pages/${jobId}?pages_https_to_http=true`,
      {
        headers: {
          Authorization: `Basic ${btoa(`${credentials.login}:${credentials.password}`)}`,
        },
      },
    );

    if (!apiResponse.ok)
      throw new Error(`DataForSEO API Error: ${apiResponse.status}`);

    return new Response(JSON.stringify(await apiResponse.json()), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: 'Failed to fetch pages data',
        details: error.message,
      }),
      { status: 500 },
    );
  }
});
