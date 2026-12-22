---
id: "20261222231442"
title: "So sánh Redux Toolkit vs Zustand vs Jotai vs Angular Signals cho React Admin Dashboard"
request: "So sánh Redux Toolkit vs Zustand vs Jotai vs Angular Signals cho dashboard React admin, 50+ components có shared state, real-time data qua WebSocket, team 4 người đang dùng Redux nhưng thấy boilerplate nhiều. Nên chuyển sang gì?"
level: simple
status: active
---

# So sánh State Management: Redux Toolkit vs Zustand vs Jotai vs Angular Signals

## Bảng so sánh

Tiêu chí gắn với constraints: dashboard React (không dùng Angular), 50+ components shared state, WebSocket real-time, team 4 người từ Redux.

| Tiêu chí | Redux Toolkit | Zustand | Jotai | Angular Signals |
|---|---|---|---|---|
| **Boilerplate** | Vừa (thấp hơn Redux cũ) | Rất thấp | Thấp | N/A — không dùng được trong React |
| **Migration từ Redux** | Không cần — đã là RTK | Từng bước, dễ | Từng bước, dễ | Không áp dụng |
| **50+ components shared state** | Tốt — single store | Tốt — multiple stores | Tốt — atomic model | N/A |
| **WebSocket / real-time** | Tốt với RTK Query + socket middleware | Tốt — subscribe từ ngoài vào store | Tốt — atom subscription | N/A |
| **Dev experience team 4 người** | Quen thuộc, Redux DevTools tốt | Nhẹ, DevTools có nhưng ít hơn | DevTools có, mental model khác | N/A |
| **TypeScript support** | Excellent | Excellent | Excellent | N/A |
| **Bundle size** | ~12KB | ~1KB | ~3KB | N/A |
| **Learning curve (từ Redux)** | Không cần học mới | Thấp (~1 ngày) | Trung bình (atomic model khác) | Không áp dụng |

> **Lưu ý**: Angular Signals là reactive primitive của Angular framework — không dùng được trong React app. Loại khỏi xem xét.

## Scenarios

### Scenario 1: Giữ Redux Toolkit, refactor bỏ boilerplate thừa

Thay vì migrate, audit lại codebase hiện tại: nhiều team dùng RTK nhưng vẫn viết theo kiểu Redux cũ (manual action creators, spread reducers). Dùng `createSlice` + `createAsyncThunk` + RTK Query đúng cách thường cắt 40–60% boilerplate mà không cần đổi thư viện.

**Phù hợp khi**: boilerplate chủ yếu từ code cũ trước RTK, dashboard đã stable, team không muốn rủi ro migration.

**Trade-off**: vẫn verbose hơn Zustand; nếu codebase đã dùng RTK đúng cách thì lợi ích thấp.

```ts
// RTK Query cho WebSocket real-time
const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (build) => ({
    getMetrics: build.query<Metrics, void>({
      query: () => '/metrics',
      async onCacheEntryAdded(arg, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        const ws = new WebSocket('wss://api/metrics');
        await cacheDataLoaded;
        ws.onmessage = (e) => updateCachedData(() => JSON.parse(e.data));
        await cacheEntryRemoved;
        ws.close();
      },
    }),
  }),
});
```

### Scenario 2: Migrate sang Zustand — giải pháp cân bằng nhất

Zustand có mental model gần Redux (single store, actions, selectors) nhưng không cần actions/reducers riêng biệt. Team 4 người từ Redux học trong 1 ngày. Migration có thể từng module — chạy song song RTK và Zustand trong quá trình chuyển.

**Phù hợp khi**: team muốn giảm boilerplate thật sự, dashboard cần grow thêm features, chấp nhận refactor vài sprint.

**Trade-off**: DevTools ít mature hơn Redux DevTools; nếu dùng middleware phức tạp (saga, observable) thì cần đánh giá lại.

```ts
// Zustand store cho dashboard với WebSocket
interface DashboardStore {
  metrics: Metric[];
  connected: boolean;
  updateMetrics: (data: Metric[]) => void;
  connect: () => void;
}

const useDashboardStore = create<DashboardStore>((set) => ({
  metrics: [],
  connected: false,
  updateMetrics: (data) => set({ metrics: data }),
  connect: () => {
    const ws = new WebSocket('wss://api/metrics');
    ws.onopen = () => set({ connected: true });
    ws.onmessage = (e) => set({ metrics: JSON.parse(e.data) });
  },
}));
```

### Scenario 3: Migrate sang Jotai — atomic model cho dashboard phức tạp

Jotai dùng atomic model: mỗi piece of state là một atom, component chỉ subscribe vào atoms nó cần. Với 50+ components và nhiều loại data khác nhau, Jotai có thể giảm re-render đáng kể. Nhưng mental model khác hẳn Redux — cần thời gian adapt.

**Phù hợp khi**: dashboard có nhiều independent state pieces, performance re-render là vấn đề thực tế, team sẵn sàng học paradigm mới.

**Trade-off**: atomic model khó organize hơn khi state phức tạp có nhiều dependencies; không có single source of truth rõ ràng như Redux.

```ts
// Jotai atoms cho real-time
const metricsAtom = atom<Metric[]>([]);
const wsStatusAtom = atom<'connected' | 'disconnected'>('disconnected');

// Derived atom — tự động recompute
const alertsAtom = atom((get) => 
  get(metricsAtom).filter(m => m.value > m.threshold)
);

// Component chỉ re-render khi alertsAtom thay đổi
function AlertPanel() {
  const alerts = useAtomValue(alertsAtom);
  return <div>{alerts.map(a => <Alert key={a.id} {...a} />)}</div>;
}
```

## Recommended Approach

**Khuyến nghị: Migrate sang Zustand** — phù hợp nhất với constraints đã nêu.

Lý do gắn với constraints:
- **Boilerplate vấn đề chính**: Zustand giải quyết trực tiếp — không cần actions/reducers/dispatchers riêng
- **Team 4 người từ Redux**: mental model gần giống, học curve thấp nhất (~1 ngày), không cần onboarding dài
- **50+ components shared state**: single store model của Zustand quen thuộc, dễ maintain
- **WebSocket real-time**: Zustand subscribe từ bên ngoài vào store rất tự nhiên, không cần middleware phức tạp
- **Migration**: có thể làm từng module — không cần feature freeze, risk thấp

**Migration path** (3–4 sprint):
1. Sprint 1: Thêm Zustand, migrate 1 module nhỏ, chạy song song RTK
2. Sprint 2–3: Migrate module lớn, giữ RTK Query cho data fetching nếu team thích
3. Sprint 4: Xóa Redux khỏi bundle, cleanup

> Nếu RTK Query đang được dùng cho data fetching và team hài lòng với nó, có thể giữ RTK Query cho async data + dùng Zustand chỉ cho UI state/shared state — hybrid này phổ biến và không có vấn đề gì.

Bạn hiện đang dùng RTK Query cho data fetching hay chỉ dùng Redux thuần?
