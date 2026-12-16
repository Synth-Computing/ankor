/**
 * A match can play a workshop map: `workshop_id` and `match` together are a valid launch.
 */
import { describe, expect, it } from 'vitest';
import { ServerLaunchConfig } from '../src/launch.js';

const launch = (overrides: Record<string, unknown>) => ({
  hostname: 'Ankor | cs.example.com',
  steam_web_api_key: 'ABCDEF0123456789ABCDEF0123456789',
  game_password: 'letmein',
  chat_tag: { text: 'Ankor', color: 'yellow' },
  game_mode: 'competitive',
  workshop_id: null,
  map_name: 'de_mirage',
  max_players: 12,
  gotv: null,
  idle_shutdown_seconds: null,
  exec: [],
  commands: [],
  match: {
    match_id: '0199a0b4-5c00-7000-8000-00000000b001',
    roster: {
      team1: { name: 'Team One', players: ['76561198000000001'] },
      team2: { name: 'Team Two', players: ['76561198000000002'] },
      spectators: [],
    },
    sides: 'knife',
    knife_decision_seconds: 60,
    ready_mode: 'manual',
    spectators_ready_up: false,
    ready_timeout_seconds: 300,
    record_demo: true,
    send_statistics: true,
    debug_capture: false,
    rules: { max_rounds: 24, overtime: true, overtime_max_rounds: 6, friendly_fire: false },
    restore: null,
  },
  ...overrides,
});

describe('a match on a workshop map', () => {
  it('accepts a workshop id with a match', () => {
    const result = ServerLaunchConfig.safeParse(launch({ workshop_id: '3070284539', map_name: null }));

    expect(result.success, JSON.stringify(result.error?.issues)).toBe(true);
  });

  it('still names a stock map when there is no workshop id', () => {
    const result = ServerLaunchConfig.safeParse(launch({ workshop_id: null, map_name: null }));

    expect(result.success).toBe(false);
  });

  it('keeps refusing a match that does not fit the server', () => {
    const result = ServerLaunchConfig.safeParse(launch({ workshop_id: '3070284539', map_name: null, max_players: 1 }));

    expect(result.success).toBe(false);
  });
});
