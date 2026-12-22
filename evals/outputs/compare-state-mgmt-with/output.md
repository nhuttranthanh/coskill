Level: simple — so sánh thư viện state management, chưa commit implementation.

# So sánh Redux Toolkit vs Zustand vs Jotai vs Angular Signals cho React Admin Dashboard

## Scenarios

### Scenario A: Giữ Redux Toolkit nhưng tái cấu trúc

RTK đã được cải thiện đáng kể so với Redux thuần — `createSlice`, `createAsyncThunk`, RTK Query giảm boilerplate rất nhiều. Nếu team đang dùng Redux cũ (action creators thủ công, switch/case reducers), vấn đề có thể là chưa migrate sang RTK đúng cách, không phải Redux quá nặng.

**RTK Query cho WebSocket:**
```ts
// Real-time với RTK Query streaming
const dashboardApi = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (build) => ({
    getDashboardData: build.query<DashboardData, void>({
      query: () => '/dashboard',
      async onCacheEntryAdded(arg, { updateCachedData, cacheDataLoaded, cacheEntryRemoved }) {
        const ws = new WebSocket('wss://api/dashboard/live')
        await cacheDataLoaded
        ws.onmessage = (event) => {
          updateCachedData((draft) => {
            Object.assign(draft, JSON.parse(event.data))
          })
        }
        await cacheEntryRemoved
        ws.close()
      },
    }),
  }),
})
```

**Phù hợp khi:** Team đã quen Redux, codebase lớn với nhiều selectors/reducers hiện có, không muốn rủi ro migration.

**Trade-off:** Vẫn có mental overhead của Redux (actions, reducers, selectors tách rời). Nếu đã dùng RTK đầy đủ mà vẫn thấy nặng → đây không phải giải pháp.

---

### Scenario B: Chuyển sang Zustand (migration từng phần)

Zustand là lựa chọn trung gian tốt nhất cho usecase này: đơn giản hơn Redux, đủ mạnh cho 50+ components với shared state, và hỗ trợ WebSocket pattern rất tự nhiên.

**Boilerplate so sánh — cùng một feature:**
```ts
// Redux Toolkit cách cũ
const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: { increment: (state) => { state.value++ } }
})
export const { increment } = counterSlice.actions
export const selectCount = (state) => state.counter.value
// + thêm vào store, dispatch từ component...

// Zustand — toàn bộ
const useCounterStore = create((set) => ({
  value: 0,
  increment: () => set((state) => ({ value: state.value + 1 })),
}))
```

**WebSocket với Zustand:**
```ts
const useDashboardStore = create<DashboardStore>((set) => ({
  metrics: null,
  connected: false,
  initWebSocket: () => {
    const ws = new WebSocket('wss://api/dashboard/live')
    set({ connected: true })
    ws.onmessage = (e) => set({ metrics: JSON.parse(e.data) })
    ws.onclose = () => set({ connected: false })
    return () => ws.close() // cleanup
  },
}))
```

**Migration path:** Zustand và Redux có thể song song — migrate feature-by-feature, không cần rewrite toàn bộ cùng lúc. Giữ Redux cho các phần phức tạp, Zustand cho features mới.

**Phù hợp khi:** Team muốn giảm boilerplate thật sự, codebase 50+ components cần shared state cross-cutting, real-time data là core feature. Đây là lựa chọn pragmatic nhất cho team đang chuyển từ Redux.

**Trade-off:** Không có devtools mạnh như Redux DevTools (tuy Zustand có devtools middleware), không có time-travel debugging. Với 50+ components, cần discipline về store structure để tránh one giant store.

---

### Scenario C: Chuyển sang Jotai (atomic state)

Jotai phù hợp khi state thực sự phân tán và independent — mỗi component/feature có state riêng ít liên kết với nhau. Với dashboard admin 50+ components, nếu nhiều component subscribe vào cùng một global state (user session, permissions, real-time feed), Jotai sẽ tạo ra nhiều atoms và dependency graph phức tạp hơn Zustand.

```ts
// Jotai atoms
const metricsAtom = atom<Metrics | null>(null)
const wsStatusAtom = atom<'connected' | 'disconnected'>('disconnected')

// Derived atom
const dashboardAtom = atom((get) => ({
  metrics: get(metricsAtom),
  isLive: get(wsStatusAtom) === 'connected',
}))
```

**Phù hợp khi:** Components mostly independent, state sharing là exception chứ không phải rule. Ví dụ: form-heavy dashboard, mỗi widget có state riêng, ít global state.

**Trade-off:** Với 50+ components chia sẻ nhiều state chung (real-time data, user permissions, filters), quản lý atom dependencies trở nên phức tạp. Jotai shine khi atomic — không phải global-heavy.

---

### Scenario D: Angular Signals cho React — Không khả thi

Angular Signals là một phần của Angular framework, không phải thư viện độc lập cho React. Có thể dùng `@preact/signals-react` (Signals concept port sang React), nhưng:
- Đây là third-party port, không phải Angular Signals chính thức
- Signals trong React vẫn experimental về integration (có thể conflict với React's reconciler)
- Team đang dùng Redux → signals là paradigm shift lớn, learning curve cao

**Kết luận:** Loại khỏi xem xét cho usecase này. Signals phù hợp khi bắt đầu dự án mới với team đã quen signals pattern.

---

## Recommended Approach

**Khuyến nghị: Zustand với migration từng phần.**

Lý do gắn với constraints đã nêu:
1. **Boilerplate quá nhiều** → Zustand giải quyết trực tiếp: không có actions/reducers/selectors tách rời, store + actions trong một nơi
2. **50+ components, shared state** → Zustand hỗ trợ tốt global shared state, có thể tổ chức thành nhiều stores theo domain (authStore, metricsStore, filtersStore)
3. **Real-time WebSocket** → Pattern WebSocket trong Zustand tự nhiên hơn RTK Query, dễ manage lifecycle
4. **Team 4 người, đang dùng Redux** → Migration risk thấp vì có thể chạy song song; Zustand có mental model đơn giản hơn, onboarding nhanh
5. **Angular Signals** → Không khả thi cho React project

**Migration strategy cho team 4 người:**
- Sprint 1: Setup Zustand, migrate 1-2 feature nhỏ làm proof of concept
- Sprint 2-3: Migrate WebSocket/real-time layer sang Zustand store
- Sprint 4+: Feature-by-feature, giữ Redux cho legacy phần chưa migrate
- Không cần "big bang rewrite" — điều này giảm rủi ro cho production

**Nếu vẫn muốn giữ Redux ecosystem** (devtools, time-travel debug là hard requirement): đầu tư vào RTK Query đúng cách trước khi quyết định migration — có thể vấn đề là cách dùng Redux, không phải Redux.

Team đang migrate để giảm boilerplate hay còn lý do nào khác (performance, DX, onboarding)?
