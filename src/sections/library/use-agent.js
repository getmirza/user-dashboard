import { useRef, useState, useEffect, useCallback } from 'react';

import { track } from 'src/lib/track';
import { hasAgent, readFeed, askAgent, answerAgent, switchOrder } from 'src/lib/agent/agent';

import { newRef, isWorking, mergeMessages } from './library-model';

// ----------------------------------------------------------------------

const BUSY_MS = 2_000;
const IDLE_MS = 30_000;
// Only these words mean it: a proxy also answers 404 while the agent restarts.
const NO_AGENT = 'No agent for this account';

/**
 * The talk with Mirza's agent. The server keeps everything, so an answer that
 * comes after the page was closed is there on the next visit.
 *
 * status: loading | ready | none (this account or build has no agent) | down
 */
export function useAgent() {
  const [status, setStatus] = useState(hasAgent() ? 'loading' : 'none');
  const [messages, setMessages] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [now, setNow] = useState(null); // { ref, steps } of the work going on
  const [orders, setOrders] = useState(null); // null: this agent has none to show
  const [ordersLeft, setOrdersLeft] = useState(null);
  const cursor = useRef(0);
  const reading = useRef(false);
  const askedAt = useRef(new Map());

  const report = useCallback((items) => {
    items.forEach((m) => {
      const start = askedAt.current.get(m.ref);
      if (start === undefined || isWorking(m)) return;
      askedAt.current.delete(m.ref);
      track('library_answered', {
        ok: m.state === 'done',
        reason: m.reason ?? '',
        steps: m.steps?.length ?? 0,
        ms: Date.now() - start,
      });
    });
  }, []);

  const sync = useCallback(async () => {
    if (!hasAgent() || reading.current) return;
    reading.current = true;
    try {
      let more = true;
      while (more) {
        const from = cursor.current;
        const feed = await readFeed(from);
        cursor.current = feed.cursor;
        report(feed.items);
        setMessages((old) => mergeMessages(old, feed.items));
        setJobs(feed.jobs ?? []);
        setNow(feed.now ?? null);
        // null in the feed: not known this time, so what is shown stays.
        if (feed.orders) setOrders(feed.orders);
        setOrdersLeft(feed.orders_left_today ?? null);
        more = feed.more && feed.cursor > from;
      }
      setStatus('ready');
    } catch (error) {
      setStatus(error?.response?.data?.detail === NO_AGENT ? 'none' : 'down');
    } finally {
      reading.current = false;
    }
  }, [report]);

  const busy = jobs.length > 0 || messages.some(isWorking);
  useEffect(() => {
    sync();
  }, [sync]);
  useEffect(() => {
    if (status === 'none') return undefined;
    const look = () => document.visibilityState === 'visible' && sync();
    const timer = setInterval(look, busy ? BUSY_MS : IDLE_MS);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [sync, busy, status]);

  const send = useCallback(async (message, retry) => {
    setMessages((old) => mergeMessages(old, [{ ...message, state: 'local', reason: null }]));
    askedAt.current.set(message.ref, Date.now());
    try {
      const kept = await askAgent({ ...message, retry });
      setMessages((old) => mergeMessages(old, [kept]));
    } catch (error) {
      askedAt.current.delete(message.ref);
      const reason = `refused_${error?.response?.status ?? 'network'}`;
      track('library_answered', { ok: false, reason, ms: 0 });
      // Not taken by the server: "again" sends it as new under the same id. Unless
      // only the reply was lost, and the feed already brought the question.
      setMessages((old) =>
        old.some((m) => m.ref === message.ref && m.state !== 'local')
          ? old
          : mergeMessages(old, [{ ...message, state: 'failed', reason }])
      );
    }
  }, []);

  const ask = useCallback(
    (text) => send({ ref: newRef(), role: 'user', kind: 'text', text, at: Date.now() }, false),
    [send]
  );

  const retry = useCallback(
    (message) => {
      track('library_retry', { reason: message.reason ?? '' });
      return send(message, !message.reason?.startsWith('refused_'));
    },
    [send]
  );

  const answer = useCallback(
    async (ref, yes) => {
      const row = await answerAgent(ref, yes);
      setMessages((old) => mergeMessages(old, [row]));
      sync(); // a yes may have started an order
    },
    [sync]
  );

  const change = useCallback(async (id, on) => setOrders(await switchOrder(id, on)), []);

  return {
    status,
    messages,
    jobs,
    now,
    orders,
    ordersLeft,
    ask,
    retry,
    answer,
    sync,
    switchOrder: change,
  };
}
