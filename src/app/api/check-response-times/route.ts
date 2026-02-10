import { NextRequest, NextResponse } from 'next/server';

interface ApiResult {
  url: string;
  responseTime: number;
  status: number;
  success: boolean;
  error?: string;
}

async function measureResponseTime(url: string): Promise<ApiResult> {
  const startTime = Date.now();
  const controller = new AbortController();
  let timeoutId: NodeJS.Timeout | null = null;
  
  try {
    timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'API-Response-Time-Checker/1.0',
      },
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    return {
      url,
      responseTime,
      status: response.status,
      success: response.ok,
    };
  } catch (error: any) {
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    return {
      url,
      responseTime,
      status: 0,
      success: false,
      error: error.name === 'AbortError' 
        ? 'Request timeout (30s)' 
        : error.message || 'Request failed',
    };
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { urls } = body;
    
    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: 'Please provide an array of URLs' },
        { status: 400 }
      );
    }
    
    // Validate URLs
    const validUrls = urls.filter((url: string) => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    });
    
    if (validUrls.length === 0) {
      return NextResponse.json(
        { error: 'No valid URLs provided' },
        { status: 400 }
      );
    }
    
    // Measure response times for all APIs in parallel
    const results = await Promise.all(
      validUrls.map((url: string) => measureResponseTime(url))
    );
    
    // Calculate statistics
    const successfulRequests = results.filter(r => r.success);
    const failedRequests = results.filter(r => !r.success);
    const responseTimes = successfulRequests.map(r => r.responseTime);
    
    const stats = {
      total: results.length,
      successful: successfulRequests.length,
      failed: failedRequests.length,
      averageResponseTime: responseTimes.length > 0
        ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
        : 0,
      minResponseTime: responseTimes.length > 0 ? Math.min(...responseTimes) : 0,
      maxResponseTime: responseTimes.length > 0 ? Math.max(...responseTimes) : 0,
    };
    
    return NextResponse.json({
      results,
      stats,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
