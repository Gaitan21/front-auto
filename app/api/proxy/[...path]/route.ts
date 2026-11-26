import { NextRequest, NextResponse } from 'next/server';

const SPRING_BOOT_URL = process.env.NEXT_PUBLIC_SPRING_BOOT_API_URL?.trim() || 'http://localhost:8080';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path, 'GET');
}

export async function POST(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path, 'POST');
}

export async function PUT(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path, 'PUT');
}

export async function PATCH(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path, 'PATCH');
}

export async function DELETE(request: NextRequest, { params }: { params: { path: string[] } }) {
  return proxy(request, params.path, 'DELETE');
}

async function proxy(request: NextRequest, pathSegments: string[] = [], method: string) {
  try {
    const targetPath = `/${pathSegments.join('/')}`;
    const targetUrl = new URL(`${SPRING_BOOT_URL}${targetPath}`);

    // Copy query params
    const queryString = request.nextUrl.search;
    if (queryString) {
      targetUrl.search = queryString;
    }

    const headers = new Headers(request.headers);
    headers.set('host', targetUrl.host);

    const requestInit: RequestInit = {
      method,
      headers,
    };

    if (method !== 'GET' && method !== 'DELETE' && method !== 'HEAD') {
      requestInit.body = await request.text();
    }

    console.log(`[Proxy] ${method} ${targetUrl.toString()}`);

    const response = await fetch(targetUrl, requestInit);
    const contentType = response.headers.get('content-type') || 'application/json';
    const data = await response.text();

    if (response.status >= 400) {
      console.warn(`[Proxy] ${response.status} ${method} ${targetUrl.toString()}`, data.substring(0, 200));
    }

    return new NextResponse(data, {
      status: response.status,
      headers: {
        'content-type': contentType,
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error('Proxy error:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Proxy request failed', details: String(error) }),
      {
        status: 502,
        headers: {
          'content-type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  }
}
