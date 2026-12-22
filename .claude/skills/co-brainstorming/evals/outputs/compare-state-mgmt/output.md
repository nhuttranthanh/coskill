Level: simple

# So sánh Redux Toolkit vs Zustand vs Jotai vs Preact Signals cho React Dashboard

## Bảng so sánh nhanh

| | Redux Toolkit | Zustand | Jotai | Preact Signals (React) |
|---|---|---|---|---|
| **Bundle size** | ~47kB* | ~3kB* | ~8kB* | ~5kB (adapter)* |
| **Boilerplate** | Thấp hơn Redux thuần | Rất thấp | Thấp | Thấp |
| **Re-render granularity** | Selector-based (manual) | Selector + shallow | Atom-level (tự động) | Signal-level (bypass React) |
| **WebSocket integration** | Cần dispatch/middleware | Gọi `getState().set()` trực tiếp | `atomWithObservable` hoặc manual | `signal.value = data` trực tiếp |
| **DevTools** | Tốt nhất (time-travel) | Có (middleware) | Có (jotai-devtools) | Hạn chế |
| **Learning curve** | Thấp (nếu biết Redux) | Thấp nhất | Thấp-medium | Medium (mô hình khác) |
| **TypeScript** | Tốt | Tốt | Tốt | Tốt |
| **Ecosystem** | Lớn nhất | Lớn, growing | Medium | Nhỏ nhất |

> *Bundle size lấy từ bundlephobia — cần verify với version hiện tại bằng `npx bundlephobia <package>`. Performance benchmark phụ thuộc cách dùng — đo trực tiếp bằng React Profiler cho app của bạn.

## Scenarios

### A. Redux Toolkit — giảm boilerplate, giữ mô hình Redux

RTK loại bỏ ~60-70% boilerplate qua `createSlice` + `createAsyncThunk`. Team đã biết Redux → learning curve gần 0.

Phù hợp khi: cần DevTools mạnh để debug real-time state, có business logic phức tạp cần middleware, không muốn rủi ro migration lớn.

Điểm yếu: vẫn verbose hơn Zustand/Jotai, bundle nặng nhất.

```ts
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: { metrics: [] as Metric[], connected: false },
  reducers: {
    metricsUpdated: (state, action: PayloadAction<Metric[]>) => {
      state.metrics = action.payload; // immer — no spread needed
    }
  }
});
```

### B. Zustand — giảm boilerplate tối đa, global store đơn giản

Phù hợp khi: team muốn tốc độ, không cần time-travel debug, WebSocket update trực tiếp từ ngoài component. Đặc biệt gọn cho real-time:

```ts
const useDashboard = create<DashboardState>()((set) => ({
  metrics: [],
  updateMetrics: (metrics) => set({ metrics }),
}));

// ws handler (ngoài component):
ws.onmessage = (e) => useDashboard.getState().updateMetrics(JSON.parse(e.data));
```

Với 50+ components: nên split thành nhiều stores theo domain (dashboardStore, formStore, authStore).

### C. Jotai — atom-based, fine-grained re-render

Phù hợp khi: nhiều component chỉ cần 1-2 piece of state nhỏ, re-render quá nhiều là vấn đề chính. Mỗi atom chỉ trigger component subscribe đúng atom đó.

```ts
const metricsAtom = atom<Metric[]>([]);
const totalRevenueAtom = atom((get) => 
  get(metricsAtom).reduce((sum, m) => sum + m.revenue, 0)
); // chỉ re-render component dùng totalRevenueAtom
```

WebSocket với Jotai cần pattern cẩn thận hơn (`atomWithObservable` hoặc manually set từ ngoài React tree).

### D. Preact Signals — bypass React re-render cycle

Signal update DOM trực tiếp không qua React — lợi thế lớn nếu ws data update 10+ lần/giây.

Phù hợp khi: real-time frequency rất cao, cần performance tối đa và team chấp nhận trade-off.

Điểm yếu: `@preact/signals-react` là workaround với React, có thể có issues với concurrent features và Strict Mode. Community nhỏ. Không phải lựa chọn an toàn cho production dài hạn với team 4 người.

## Recommended Approach

**Zustand là lựa chọn tốt nhất cho context này.**

Lý do gắn với constraints:
- Giải quyết đúng pain point: giảm boilerplate tối đa, không học mô hình mới
- WebSocket integration trực tiếp, gọn nhất trong nhóm viable
- Bundle nhẹ, dễ onboard cho team 4 người
- Dễ split theo domain để tránh god store với 50+ components

**Migration path an toàn**: Giữ Redux cho existing state, thêm Zustand cho feature mới (strangler fig pattern). Migrate từng slice, bắt đầu từ WebSocket data để thấy lợi ích ngay. Form state phức tạp — consider React Hook Form riêng, không cần trong global store.

**Nếu performance re-render là vấn đề chính** (đo bằng React Profiler trước khi quyết định) → xem xét Jotai cho những piece of state hay re-render nhất.

Trước khi migrate, team đã profiling để xác định pain point thật sự là boilerplate hay performance re-render chưa?
