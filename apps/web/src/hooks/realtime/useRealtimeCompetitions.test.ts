import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useRealtimeCompetitions } from './useRealtimeCompetitions';
import { useSocket } from '@/context/SocketContext';

vi.mock('@/context/SocketContext');

describe('useRealtimeCompetitions Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty rankings', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    expect(result.current.rankings).toEqual([]);
    expect(result.current.userScore).toBeNull();
  });

  it('should update rankings on event', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const rankings = [
      { rank: 1, userId: 'user1', username: 'john', portfolioValue: 100000, returns: 20 },
      { rank: 2, userId: 'user2', username: 'jane', portfolioValue: 95000, returns: 18 },
      { rank: 3, userId: 'user3', username: 'bob', portfolioValue: 90000, returns: 15 },
    ];

    act(() => {
      rankingCallback({ rankings });
    });

    expect(result.current.rankings).toHaveLength(3);
    expect(result.current.rankings[0].rank).toBe(1);
  });

  it('should update user score', () => {
    let scoreCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:score_updated') {
        scoreCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    act(() => {
      scoreCallback({
        userId: 'current-user',
        score: 75,
        portfolioValue: 55000,
        returns: 10,
      });
    });

    expect(result.current.userScore).toBeDefined();
    expect(result.current.userScore?.score).toBe(75);
  });

  it('should get user rank', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const rankings = [
      { rank: 1, userId: 'user1', username: 'john' },
      { rank: 2, userId: 'current-user', username: 'me' },
      { rank: 3, userId: 'user3', username: 'bob' },
    ];

    act(() => {
      rankingCallback({ rankings });
    });

    const userRank = result.current.getUserRank('current-user');

    expect(userRank).toBe(2);
  });

  it('should return null for user not in rankings', () => {
    const mockSubscribe = vi.fn();
    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const userRank = result.current.getUserRank('non-existent');

    expect(userRank).toBeNull();
  });

  it('should get top rankings', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const rankings = [
      { rank: 1, userId: 'user1', username: 'gold' },
      { rank: 2, userId: 'user2', username: 'silver' },
      { rank: 3, userId: 'user3', username: 'bronze' },
      { rank: 4, userId: 'user4', username: 'fourth' },
      { rank: 5, userId: 'user5', username: 'fifth' },
    ];

    act(() => {
      rankingCallback({ rankings });
    });

    const topRankings = result.current.getTopRankings(3);

    expect(topRankings).toHaveLength(3);
    expect(topRankings[0].rank).toBe(1);
    expect(topRankings[2].rank).toBe(3);
  });

  it('should handle rank changes', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    // Initial rankings
    act(() => {
      rankingCallback({
        rankings: [
          { rank: 1, userId: 'user1' },
          { rank: 2, userId: 'user2' },
        ],
      });
    });

    expect(result.current.getUserRank('user2')).toBe(2);

    // Updated rankings (user2 moved to rank 1)
    act(() => {
      rankingCallback({
        rankings: [
          { rank: 1, userId: 'user2' },
          { rank: 2, userId: 'user1' },
        ],
      });
    });

    expect(result.current.getUserRank('user2')).toBe(1);
  });

  it('should track multiple competitions', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const rankings = [
      { rank: 1, userId: 'user1', portfolioValue: 100000 },
      { rank: 2, userId: 'user2', portfolioValue: 95000 },
    ];

    act(() => {
      rankingCallback({ rankings, competitionId: 'comp1' });
    });

    expect(result.current.rankings).toHaveLength(2);
  });

  it('should handle empty rankings list', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    act(() => {
      rankingCallback({ rankings: [] });
    });

    expect(result.current.rankings).toEqual([]);
  });

  it('should calculate portfolio performance', () => {
    let rankingCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:ranking_updated') {
        rankingCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    const rankings = [
      {
        rank: 1,
        userId: 'user1',
        username: 'john',
        portfolioValue: 110000,
        returns: 20,
        initialInvestment: 100000,
      },
    ];

    act(() => {
      rankingCallback({ rankings });
    });

    expect(result.current.rankings[0].returns).toBe(20);
  });

  it('should handle score updates', () => {
    let scoreCallback: any;

    const mockSubscribe = vi.fn((event, callback) => {
      if (event === 'competition:score_updated') {
        scoreCallback = callback;
      }
    });

    vi.mocked(useSocket).mockReturnValue({
      isConnected: true,
      isConnecting: false,
      error: null,
      subscribe: mockSubscribe,
      unsubscribe: vi.fn(),
    } as any);

    const { result } = renderHook(() => useRealtimeCompetitions());

    act(() => {
      scoreCallback({
        userId: 'user1',
        score: 85,
        portfolioValue: 105000,
      });
    });

    expect(result.current.userScore?.score).toBe(85);
  });
});
