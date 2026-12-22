import {
  cacheControl,
  wrapRequest as wrapNextRequest,
} from '@lidofinance/next-api-wrapper';
import { config } from 'config';
import { API_ROUTES } from 'consts/api';
import {
  defaultErrorHandler,
  httpMethodGuard,
  HttpMethod,
  rateLimit,
  responseTimeMetric,
} from 'utilsApi';
import Metrics from 'utilsApi/metrics';
import { wrappedHandler } from 'utilsApi/wrapped-2026/wrapped-handler';

export default wrapNextRequest([
  httpMethodGuard([HttpMethod.GET]),
  rateLimit,
  responseTimeMetric(Metrics.request.apiTimings, API_ROUTES.WRAPPED),
  cacheControl({ headers: config.CACHE_WRAPPED_HEADERS }),
  defaultErrorHandler,
])(wrappedHandler);
