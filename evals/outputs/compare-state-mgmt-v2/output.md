# So Sánh State Management: Redux Toolkit vs Zustand vs Jotai vs Angular Signals

Level: simple

---

## Bảng So Sánh

Tiêu chí gắn với constraints: 50+ components shared state, WebSocket real-time, team 4 người đang dùng Redux, boilerplate là pain point.

| Tiêu chí | Redux Toolkit | Zustand | Jotai | Angular Signals |
|---|---|---|---|---|
| Boilerplate | Thấp hơn Redux cũ, nhưng vẫn cần slice/action/selector | Rất thấp — store là function | Rất thấp — atom per piece of state | N/A cho React (Angular-only) |
| Learning curve cho team đang dùng Redux | Thấp — RTK là "Redux hiện đại" | Thấp — API đơn giản | Trung bình — model khác (atomic) | Không áp dụng được |
| 50+ components shared state | Tốt — single store, selector memoization | Tốt — multiple stores hoặc single store đều được | Phù hợp — atom granular, chỉ re-render component dùng atom đó | Không áp dụng cho React |
| WebSocket / real-time | Dùng middleware (redux-observable, saga, hoặc thunk) | Trực tiếp trong store action — `set()` từ bất kỳ đâu | Trực tiếp — `store.set(atom, value)` từ outside component | Không áp dụng |
| DevTools | Redux DevTools mạnh nhất (time-travel, replay) | Hỗ trợ Redux DevTools qua middleware | Hỗ trợ Redux DevTools (hạn chế hơn) | Không áp dụng |
| TypeScript | Tốt — RTK tích hợp sẵn | Tốt — inference tự nhiên | Tốt — inference tự nhiên | Không áp dụng |
| Migration cost từ Redux | 0 — RTK là Redux | Trung bình — viết lại store logic | Cao — đổi model tư duy sang atomic | Không áp dụng |
| Bundle size | ~40KB | ~1KB | ~3KB | Không áp dụng |

> Angular Signals là feature của Angular framework — không dùng được trong React app. Loại khỏi xem xét từ đây.

---

## Scenarios

### Scenario 1: Giữ Redux Toolkit, refactor boilerplate hiện tại

Thay vì đổi library, tối ưu cách dùng RTK: dùng `createEntityAdapter` cho list data, `RTK Query` thay thế toàn bộ async fetch + cache + loading state, giảm 60-70% boilerplate thông thường. WebSocket tích hợp qua `RTK Query` với `onCacheEntryAdded` lifecycle.

```typescript
// RTK Query + WebSocket streaming
export const dashboardApi = createApi({
  endpoints: (builder) => ({
    getDashboardData: builder.query<Data, void>({
      query: () => '/api/dashboard',
      async onCacheEntryAdded(_, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        const ws = new WebSocket('wss://...')
        await cacheDataLoaded
        ws.onmessage = (event) => {
          updateCachedData((draft) => {
            Object.assign(draft, JSON.parse(event.data))
          })
        }
        await cacheEntryRemoved
        ws.close()
      }
    })
  })
})
```

**Phù hợp khi:** Team muốn giảm boilerplate mà không tốn thời gian migration. RTK Query một mình đã giải quyết phần lớn pain point (async boilerplate). Migration cost = 0, DevTools vẫn mạnh nhất.

**Trade-off:** Vẫn là Redux — nếu pain point là mental model (không phải boilerplate), thì không giải quyết được gốc rễ.

---

### Scenario 2: Migrate sang Zustand — incremental, song song với Redux

Zustand cho phép tạo nhiều store nhỏ theo domain (userStore, dashboardStore, notificationStore). Migrate từng phần — không cần đổi hết một lần. WebSocket cực đơn giản: gọi `useStore.setState()` từ bên ngoài component.

```typescript
// Zustand store với WebSocket
const useDashboardStore = create<DashboardState>((set) => ({
  metrics: [],
  updateMetrics: (data) => set({ metrics: data }),
}))

// Kết nối WebSocket ngoài component tree
const ws = new WebSocket('wss://...')
ws.onmessage = (event) => {
  useDashboardStore.getState().updateMetrics(JSON.parse(event.data))
}
```

**Phù hợp khi:** Team muốn escape Redux mental model, migration có thể làm dần. 50+ components với shared state quản lý tốt qua selector (`useStore(state => state.x)`). 

**Trade-off:** Mất Redux DevTools time-travel (vẫn có basic logging). Nếu state phức tạp với nhiều derived state, cần tự xử lý memoization.

---

### Scenario 3: Migrate sang Jotai — atomic, granular re-renders

Jotai phù hợp khi 50+ components mỗi component chỉ cần một phần nhỏ của state và re-render granular là ưu tiên. Atom tự động track dependency — component chỉ re-render khi đúng atom nó đọc thay đổi.

```typescript
// Jotai atoms
const metricsAtom = atom<Metric[]>([])
const selectedMetricAtom = atom<string | null>(null)
const filteredMetricsAtom = atom((get) => {
  const metrics = get(metricsAtom)
  const selected = get(selectedMetricAtom)
  return selected ? metrics.filter(m => m.id === selected) : metrics
})

// WebSocket update từ ngoài component
import { createStore } from 'jotai'
const store = createStore()
ws.onmessage = (e) => store.set(metricsAtom, JSON.parse(e.data))
```

**Phù hợp khi:** Dashboard có nhiều widget độc lập, real-time data chỉ update một phần UI, performance re-render là vấn đề thực tế.

**Trade-off:** Mental model khác Redux hoàn toàn — cả team phải học lại. Debug phức tạp hơn khi atoms phụ thuộc nhau nhiều. Migration cost cao nhất trong 3 options.

---

### Scenario 4: Hybrid — Zustand cho global state, React Query/SWR cho server state

Tách biệt rõ: Zustand chỉ giữ UI state thực sự global (user session, sidebar open/close, filters, selections); React Query/TanStack Query lo toàn bộ server state + cache + WebSocket. Đây là kiến trúc nhiều team lớn đang theo.

```typescript
// React Query + WebSocket subscription
const { data } = useQuery({
  queryKey: ['dashboard-metrics'],
  queryFn: fetchMetrics,
})

// WebSocket update React Query cache
queryClient.setQueryData(['dashboard-metrics'], (old) => ({
  ...old,
  ...incomingData
}))
```

**Phù hợp khi:** Nhận ra phần lớn "Redux state" thực ra là server cache (fetched data), không phải client state thật sự. Rất phổ biến với dashboard real-time.

**Trade-off:** Cần học thêm React Query nếu chưa dùng. Thêm dependency. Nhưng đổi lại giải quyết WebSocket + caching + loading state rất clean.

---

## Recommended Approach

**Khuyến nghị: Scenario 2 (Zustand) hoặc Scenario 4 (Zustand + React Query), tùy vào nguồn gốc boilerplate.**

Lý do gắn với constraints của team:

- **Pain point là boilerplate** — Zustand giải quyết trực tiếp: không có action/reducer/selector boilerplate, chỉ cần `create()` và `set()`.
- **50+ components shared state** — Zustand xử lý tốt với selector pattern, không cần Provider wrapping.
- **WebSocket real-time** — `store.setState()` từ bất kỳ đâu ngoài component là pattern đơn giản và clean nhất trong 3 options.
- **Team 4 người đang dùng Redux** — Learning curve Zustand thấp hơn Jotai vì vẫn có concept "store + actions", chỉ bỏ reducer boilerplate.
- **Migration** có thể làm incremental theo từng domain/module — không cần big bang rewrite.

Nếu phần lớn boilerplate đến từ async fetch (loading/error/cache), thêm React Query giải quyết gọn hơn RTK Query và tích hợp rất tự nhiên với Zustand (Scenario 4).

Giữ RTK (Scenario 1) chỉ nên xem xét nếu team đánh giá cao Redux DevTools time-travel và migration cost không được phép — RTK Query một mình có thể giảm đáng kể boilerplate async mà không cần đổi gì.

**Jotai không phù hợp** cho context này: migration cost cao, debug phức tạp hơn, và team 4 người với deadline thực tế không được lợi nhiều so với Zustand.

Bạn đang thấy boilerplate nhiều nhất ở phần nào — async data fetching, hay chính Redux slice/reducer/selector?
