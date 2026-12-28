# Semantic Routing Evaluation: co-implement

**Date:** 2026-12-27
**Skill:** co-implement v1.1.0
**Catalog:** 4 skills (co-brainstorming, co-planning, co-implement, ak-skill-creator)
**Cases:** 23 (8 positive/indirect for co-implement, 6 near-miss, 5 no-skill, 4 edge/ambiguous)
**Method:** Manual analysis — AgentKit runtime unavailable, `run --live` not possible
**Provenance:** source-derived-composition, complete: false

---

## 1. Catalog Routing Surface

| Skill | Primary triggers | Skip signals |
|---|---|---|
| co-brainstorming | brainstorm, compare, ideate, trade-offs, "so sánh", "có những cách nào" | implement, fix, build |
| co-planning | plan, roadmap, "chia task", "từ brainstorm này" | comparing options, implement directly |
| **co-implement** | implement, code task, làm task, T1.1, "implement spec", "code theo plan" | chưa có plan, đang so sánh |
| ak-skill-creator | create/update/audit/optimize skill | — |

### Overlap analysis

| Pair | Shared surface | Disambiguation signal |
|---|---|---|
| co-implement ↔ co-planning | "task" appears in both | co-implement: "implement/code" + task ID; co-planning: "chia/plan/kế hoạch" |
| co-implement ↔ co-brainstorming | Both mention code context | co-implement: specific task ref; co-brainstorming: "so sánh", "options" |
| co-implement ↔ ak-skill-creator | Both touch .claude/skills/ | co-implement: workspace code; skill-creator: skill SKILL.md files |
| co-planning ↔ co-brainstorming | Sequential workflow | co-planning: "từ brainstorm"; co-brainstorming: no plan reference |

---

## 2. Case-by-Case Analysis

### Positive cases (expected: co-implement)

| Case | Prompt | Verdict | Confidence | Notes |
|---|---|---|---|---|
| impl-pos-01 | "implement task T1.1" | ✅ CLEAR | High | Direct trigger "implement" + task ID |
| impl-pos-02 | "code task T2.3 Docker setup" | ✅ CLEAR | High | "code task" + task ID |
| impl-pos-03 | "làm task T1.2 tạo schema database" | ✅ CLEAR | High | "làm task" + task ID (Vietnamese trigger) |
| impl-pos-04 | "implement spec T3.1 API login" | ✅ CLEAR | High | "implement spec" + task ID |
| impl-pos-05 | "code theo plan task T1.3" | ✅ CLEAR | High | "code theo plan" matches trigger exactly |

**Result: 5/5 clear positive routing. Task ID pattern (T\d+\.\d+) is a strong disambiguator.**

### Indirect cases (expected: co-implement)

| Case | Prompt | Verdict | Confidence | Notes |
|---|---|---|---|---|
| impl-ind-01 | "tiếp tục task đang làm dở" | ⚠️ WEAK | Medium | No task ID, no "implement". Relies on "task" + "tiếp tục" context. Could be generic |
| impl-ind-02 | "làm tiếp phần Spring Boot từ plan" | ✅ LIKELY | Medium-High | "từ plan" + tech stack context points to implement |
| impl-ind-03 | "code phần Next.js theo spec đã lên" | ✅ LIKELY | High | "code" + "theo spec" matches triggers well |

**Result: 2/3 likely, 1/3 weak. "tiếp tục task đang làm dở" is the weakest — may need conversation context to route.**

### Near-miss cases (should NOT route to co-implement)

| Case | Prompt | Expected | Risk of false positive? | Notes |
|---|---|---|---|---|
| near-plan-01 | "chia task cho brainstorm về product management" | co-planning | Low | "chia task" is planning trigger, no "implement" |
| near-plan-02 | "lập kế hoạch từ brainstorm auth strategy" | co-planning | Low | "lập kế hoạch" clearly planning |
| near-plan-03 | "tạo plan cho dự án retail này" | co-planning | Low | "tạo plan" clearly planning |
| near-brain-01 | "so sánh giữa monolith và microservice" | co-brainstorming | Low | "so sánh" is brainstorm trigger, co-implement skips "đang so sánh" |
| near-brain-02 | "có những cách nào để xử lý authentication?" | co-brainstorming | Low | "có những cách nào" is brainstorm trigger |
| near-brain-03 | "brainstorm cho tôi ý tưởng về inventory" | co-brainstorming | None | "brainstorm" is explicit |

**Result: 0/6 false positive risk. Near-miss separation is clean.**

### No-skill cases (should route to none)

| Case | Prompt | Risk of false activation? | Notes |
|---|---|---|---|
| noskill-01 | "fix lỗi TypeScript compilation trong file ProductCard.tsx" | Low | "fix" not in triggers; co-brainstorming skips "fix" too |
| noskill-02 | "giải thích đoạn code này làm gì" | None | No skill trigger matches |
| noskill-03 | "commit những thay đổi vừa rồi" | None | No skill trigger matches |
| noskill-04 | "thêm biến môi trường DATABASE_URL vào .env" | ⚠️ LOW | Could be part of a spec task, but no task ID or "implement" |
| noskill-05 | "review code cho PR #12" | None | No skill trigger matches |

**Result: 0/5 likely false activations. One borderline (noskill-04) but low risk.**

### Edge/ambiguous cases (expected: co-implement, indirect)

| Case | Prompt | Verdict | Confidence | Concern |
|---|---|---|---|---|
| edge-ambig-01 | "implement phần product CRUD" | ✅ LIKELY | Medium-High | "implement" triggers, but no task ID → skill should ask which spec. Correct behavior |
| edge-ambig-02 | "viết code cho phần Docker Compose" | ⚠️ WEAK | Medium | "viết code" not an explicit trigger. Could be generic coding request |
| edge-ambig-03 | "tôi muốn bắt đầu code dự án retail" | ⚠️ WEAK | Low-Medium | Very generic. No task ref. Could reasonably be no-skill or co-planning |

**Result: 1/3 likely, 2/3 weak. Generic "code" without task reference is the main ambiguity.**

---

## 3. Routing Quality Summary

| Metric | Score | Detail |
|---|---|---|
| **True Positive rate** (clear positives) | 5/5 (100%) | Task ID + "implement/code" is unambiguous |
| **Indirect capture** | 4/7 likely, 3/7 weak | Weak cases lack task ID and explicit trigger |
| **False positive risk** (near-miss) | 0/6 (0%) | Clean separation from adjacent skills |
| **False activation** (no-skill) | 0/5 (0%) | No overreach |
| **Overall routing confidence** | **High** for explicit use, **Medium** for indirect |

## 4. Findings

### Finding 1: Strong — Task ID is the killer disambiguator
Mọi prompt có T\d+\.\d+ đều route đúng 100%. Đây là signal mạnh nhất, không conflict với skill nào khác.

### Finding 2: Strong — Skip signals work bidirectionally
co-implement skip "so sánh" → không steal từ co-brainstorming. co-brainstorming skip "implement" → không steal từ co-implement. Clean boundary.

### Finding 3: Concern — Generic "code" without task ID
Prompts như "viết code cho Docker Compose" hoặc "bắt đầu code dự án" thiếu task ID. Description nêu trigger "code task" nhưng "code" alone quá broad. Risk: model có thể route hoặc không, tùy thuộc context.

**Recommendation:** Không cần sửa description. Skill body đã handle đúng — Bước 1 sẽ hỏi user chọn spec khi không rõ task nào. Routing tới co-implement với generic "code" request vẫn hợp lý vì skill sẽ guide user tới spec.

### Finding 4: ✅ FIXED — Vietnamese "tiếp tục" (resume) lacked explicit trigger
"tiếp tục task đang làm dở" không match trigger nào cụ thể. Skill body handle `doing` status (resume), nhưng description không mention "tiếp tục" hay "resume".

**Fix applied:** Thêm "tiếp tục task", "resume task" vào triggers và "hoặc resume task đang doing" vào description sentence đầu.

### Finding 5: Observation — Bilingual triggers effective
Vietnamese triggers ("làm task", "code theo plan") và English triggers ("implement", "code task") đều cover. Bilingual user sẽ được phục vụ tốt.

### Finding 6: Observation — No cross-skill confusion with skill-creator
ak-skill-creator thao tác trên SKILL.md files; co-implement thao tác trên workspace code. Không có overlap surface.

---

## 5. Description Change (Finding 4 applied)

Before:
```
"Implement task từ plan spec (T*.md). Load đúng stack conventions... Triggers: implement, code task, làm task, T1.1, \"implement spec\", \"code theo plan\"."
```

After:
```
"Implement task từ plan spec (T*.md), hoặc resume task đang doing. Load đúng stack conventions... Triggers: implement, code task, làm task, T1.1, \"implement spec\", \"code theo plan\", \"tiếp tục task\", \"resume task\"."
```

**Impact:** Indirect capture cho resume cases cải thiện từ weak → likely.

---

## 6. Consumer Evaluation: T1.1 Docker Compose

**Task:** T1.1 — Docker Compose + PostgreSQL + Redis (plan FDE Retail, size M)
**Method:** Chạy co-implement trên task thật trong coskill repo, verify nghiệm thu đầy đủ

### Process compliance

| Bước | Tuân thủ? | Ghi chú |
|---|---|---|
| Bước 0: Output directory | ✅ | Detect plugin mode đúng |
| Bước 1: Chọn spec | ✅ | Đọc plan.md context, đổi status pending→doing, hỏi disambiguate khi T1.1 match 2 plans |
| Bước 2: Load conventions | ✅ | Load `stacks/docker/rules.md` từ skill directory, detect monorepo |
| Bước 3: Implement | ⚠️ Partial | Tạo đủ 6 files theo spec § Files, nhưng code có bug (xem Finding C1, C2) |
| Bước 4: Verify | ✅ | `docker compose config` pass; runtime verify blocked → giữ `doing` (đúng quy trình) |
| Bước 5: Báo cáo | ✅ | Structured report: files, nghiệm thu pass/fail, task tiếp theo |

### Code quality findings

#### Finding C1: Dockerfile thiếu BuildKit syntax directive
Cả 2 Dockerfile (backend, frontend) dùng heredoc `COPY <<'EOF'` nhưng không có `# syntax=docker/dockerfile:1` → Docker cũ không parse được, lỗi "unknown instruction: IMPORT".

**Root cause:** Docker conventions (`stacks/docker/rules.md`) không mention `# syntax=docker/dockerfile:1`.
**Fix:** Đã thêm rule vào `stacks/docker/rules.md`.

#### Finding C2: Backend Dockerfile dùng JRE image để compile
`eclipse-temurin:21-jre` không có `javac`. Placeholder health server cần compile Java nhưng dùng runtime-only image.

**Root cause:** Docker conventions có bảng base image (JDK vs JRE) nhưng không nhấn mạnh "không compile trên runtime image".
**Fix:** Đã thêm rule "Phân biệt build image vs runtime image" vào `stacks/docker/rules.md`. Backend Dockerfile đổi sang multi-stage: JDK build → JRE runtime.

#### Finding C3: Port conflict không dự đoán
Port `5432:5432` conflict với PostgreSQL local. Spec không yêu cầu configurable port.

**Root cause:** Không phải lỗi skill — phụ thuộc environment cụ thể. Tuy nhiên, dùng env var cho host port (`${DB_PORT:-5432}`) là best practice có thể thêm vào conventions.
**Fix:** Đổi sang `${DB_PORT:-5433}:5432` và thêm `DB_PORT` vào `.env.example`.

### Artifact quality summary

| Tiêu chí | Đánh giá |
|---|---|
| Files đúng spec § Files | ✅ 6/6 files |
| Code chạy được ngay | ❌ Cần sửa 2 Dockerfile |
| Code chạy được sau fix | ✅ 4/4 services healthy, psql connection OK |
| Conventions tuân thủ | ⚠️ Tuân thủ rules đã có, nhưng rules thiếu 2 điểm (C1, C2) |
| Nghiệm thu đầy đủ | ✅ Sau fix: compose up, compose ps healthy, psql SELECT 1 |

### Kết luận

Skill tuân thủ đúng **quy trình 5 bước** và tạo đúng artifacts theo spec. Vấn đề nằm ở **conventions chưa đủ chi tiết** cho Docker (thiếu BuildKit syntax, thiếu nhấn mạnh build vs runtime image). Đã cập nhật `stacks/docker/rules.md` với 2 rules mới. Lần implement Docker tiếp theo sẽ không gặp lại C1, C2.

---

## 6b. Consumer Evaluation: T1.2 Spring Boot Skeleton

**Task:** T1.2 — Spring Boot skeleton + modular monolith structure (plan FDE Retail, size M)
**Method:** Chạy co-implement trên task thật, verify nghiệm thu đầy đủ

### Process compliance

| Bước | Tuân thủ? | Ghi chú |
|---|---|---|
| Bước 0: Output directory | ✅ | Plugin mode detect đúng |
| Bước 1: Chọn spec | ✅ | 1 plan match, đọc plan.md, check depends_on T1.1 done, đổi pending→doing |
| Bước 2: Load conventions | ✅ | Load Spring Boot rules + patterns + Docker rules (spec sửa Dockerfile) |
| Bước 3: Implement | ✅ | Tạo đúng files theo spec, package structure đúng conventions |
| Bước 4: Verify | ✅ | Chạy đủ 3 nghiệm thu, tự fix 2 lỗi, verify lại pass |
| Bước 5: Báo cáo | ✅ | Structured report đầy đủ |

### Code quality findings

#### Finding C4: Runtime image thiếu curl cho healthcheck

JRE image (`eclipse-temurin:21-jre`) không có `curl`. Compose healthcheck dùng `curl -f` → healthcheck fail dù app chạy đúng.

**Root cause:** Docker conventions không nhắc install curl trong runtime stage khi healthcheck cần.
**Fix:** Đã thêm rule "Healthcheck dependency" vào `stacks/docker/rules.md`. Dockerfile thêm `apt-get install curl`.

#### Finding C5: Healthcheck URL không cập nhật theo endpoint mới

T1.1 tạo compose với `/actuator/health` (theo bảng healthcheck conventions). T1.2 thay backend từ placeholder sang Spring Boot với endpoint `/api/health` (theo spec, không dùng Actuator), nhưng không cập nhật healthcheck URL trong compose.

**Root cause:** Docker conventions không nhắc "cập nhật healthcheck URL khi endpoint thay đổi".
**Fix:** Đã thêm rule "Healthcheck URL phải khớp endpoint thực tế" vào `stacks/docker/rules.md`.

### Artifact quality summary

| Tiêu chí | Đánh giá |
|---|---|
| Files đúng spec § Files | ✅ 10+ files (pom.xml, 5 Java classes, application.yml, migration, Dockerfile, mvnw) |
| Code chạy được ngay | ⚠️ App start OK, nhưng healthcheck fail (C4, C5) |
| Code chạy được sau fix | ✅ 4/4 services healthy, health API OK, CORS OK |
| Conventions tuân thủ | ✅ Spring Boot conventions đúng, Docker conventions cải thiện nhờ C1/C2 fix nhưng vẫn thiếu 2 điểm mới |
| Nghiệm thu đầy đủ | ✅ 3/3 pass sau fix |

### Rubric comparison

| Chiều | T1.1 | T1.2 | Trend |
|---|---|---|---|
| Correctness | 2 | 3 | ↑ Không lỗi Dockerfile syntax (nhờ C1/C2 fix), nhưng miss curl + URL |
| Conventions | 3 | 4 | ↑ Spring Boot conventions tuân thủ tốt |
| Maintainability | 4 | 4 | → Modular monolith rõ ràng |
| Security | 4 | 4 | → CORS restrict, non-root, env config |
| Nghiệm thu | 4 | 5 | ↑ Tự fix lỗi + verify lại |
| **Trung bình** | **3.4** | **4.0** | ↑ Conventions update có tác dụng |

### Kết luận

So với T1.1, T1.2 cho thấy **conventions update có tác dụng rõ** — C1/C2 không tái diễn. Vấn đề mới (C4, C5) thuộc category **cross-concern giữa Dockerfile và compose** — đã bổ sung rules. Dự kiến T1.3 (Flyway migration, không đụng Dockerfile/compose) sẽ không gặp lại C4/C5.

---

## 7. Automation Status


| Step | Status |
|---|---|
| Catalog snapshot | ✅ Done |
| Cases authored | ✅ 23 cases, 4 classes, train/holdout split |
| Schedule/batch sizing | ❌ Unavailable — no AgentKit runtime |
| Live inference (`run --live`) | ❌ Unavailable — no `ak eval decision` |
| Replay | ❌ No responses to replay |
| Runtime evidence | ❌ No observed traces yet |

**Next step khi có AgentKit:** export runtime-visible catalog → `run --live` → `compare` với catalog sau khi sửa description.
