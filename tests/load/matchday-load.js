// Optional local provider measurement. One run makes at most 12 requests.
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const latency = new Trend('assistant_ms', true);
export const options = {
  vus: 1,
  iterations: 12,
  thresholds: { http_req_failed: ['rate==0'], checks: ['rate==1'] },
};
const questions = ['Where is gate 1?', 'Where is the prayer room?', 'Where can I refill water?'];
export default function () {
  const response = http.post(
    'http://127.0.0.1:8080/api/assistant/ask',
    JSON.stringify({ question: questions[__ITER % questions.length], language: 'en' }),
    { headers: { 'Content-Type': 'application/json' } },
  );
  const ok = check(response, {
    'assistant returned an answer': (r) => r.status === 200 && !!r.json('answer'),
  });
  if (ok)
    latency.add(response.timings.duration, { cache: response.json('cached') ? 'hit' : 'miss' });
  sleep(1);
}
