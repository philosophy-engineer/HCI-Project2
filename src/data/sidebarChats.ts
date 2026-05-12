export interface SidebarChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface SidebarChat {
  id: string;
  title: string;
  messages: SidebarChatMessage[];
}

export const sidebarChats: SidebarChat[] = [
  {
    id: "norman-review",
    title: "Norman stages review",
    messages: [
      {
        role: "user",
        content:
          "Norman의 Seven Stages of Action을 HCI 관점에서 설명하고, touchscreen interface design에 어떻게 적용되는지 정리해줘.",
      },
      {
        role: "assistant",
        content: `## Norman's Seven Stages of Action

Norman의 **Seven Stages of Action**은 사용자가 목표를 세우고, 인터페이스를 조작하고, 결과를 해석하는 과정을 설명하는 HCI 모델입니다. 핵심은 interaction을 단일 클릭이 아니라 **goal, execution, evaluation**이 이어지는 순환 과정으로 보는 것입니다.

| Stage | Touchscreen risk | Design support |
|---|---|---|
| Goal | 사용자가 어디서 시작할지 모름 | 화면 목적과 주요 action을 명확히 보여주기 |
| Intention | 목표에 맞는 기능을 떠올리지 못함 | familiar label, grouped controls |
| Specification | gesture나 target을 잘못 선택함 | visible affordance, feedforward |
| Execution | 작은 target을 잘못 누름 | 충분한 touch target, spacing, undo |
| Perception | 변화가 눈에 띄지 않음 | pressed state, progress, toast |
| Interpretation | system state 의미가 모호함 | plain language status |
| Evaluation | 목표 달성 여부를 확신하지 못함 | confirmation and recovery path |

Touchscreen에서는 손가락이 입력 장치이면서 동시에 화면을 가리기 때문에, 실행 전 예측 가능성과 실행 후 확인 가능성이 특히 중요합니다.`,
      },
      {
        role: "user",
        content: "그럼 gulf of execution이랑 gulf of evaluation도 같이 연결해서 설명해줘.",
      },
      {
        role: "assistant",
        content: `두 gulf는 Seven Stages를 더 실용적으로 읽게 해주는 렌즈입니다.

## Gulf of Execution

사용자가 원하는 목표와 실제로 할 수 있어 보이는 action 사이의 간격입니다.

- 사용자는 사진을 저장하고 싶은데 save icon이 어디 있는지 모름
- swipe gesture가 있지만 화면에 암시가 없음
- 버튼 label이 추상적이라 어떤 결과가 생길지 예측하기 어려움

## Gulf of Evaluation

시스템이 이미 한 일과 사용자가 그것을 이해하는 것 사이의 간격입니다.

- 탭 후 아무 변화가 없어 입력이 먹혔는지 모름
- cloud icon이 sync 중인지, 실패인지, 완료인지 애매함
- 성공 메시지가 너무 빨리 사라져 결과를 확인하지 못함

정리하면 execution gulf는 **행동하기 전의 불확실성**, evaluation gulf는 **행동한 뒤의 불확실성**에 가깝습니다.`,
      },
      {
        role: "user",
        content: "발표 슬라이드 한 장에 넣을 수 있게 엄청 짧게 줄여줘.",
      },
      {
        role: "assistant",
        content: `## Slide Version

**Norman's Seven Stages of Action** explains how users move from goal to action to interpretation.

- **Execution side:** Can the user figure out what to do?
- **Evaluation side:** Can the user understand what happened?
- Good touchscreen UI reduces both gulfs through clear labels, visible affordances, large touch targets, timely feedback, and recoverable actions.

One-line takeaway: **Make the next action obvious and the result unmistakable.**`,
      },
    ],
  },
  {
    id: "direct-manipulation",
    title: "Direct manipulation 비교",
    messages: [
      {
        role: "user",
        content:
          "Direct manipulation, command-line interface, menu-based interface, natural language interface의 차이를 비교해줘.",
      },
      {
        role: "assistant",
        content: `## Four Interface Styles

| Interface style | Main input | Strength | Weakness |
|---|---|---|---|
| Direct manipulation | Click, drag, touch | Immediate feedback | Repetitive tasks can be slow |
| Command-line | Typed commands | Precise and automatable | Requires recall |
| Menu-based | Visible choices | Easy to discover | Can become nested |
| Natural language | Text or speech | Flexible expression | Ambiguous interpretation |

Direct manipulation은 화면의 object를 직접 만지는 느낌을 주고, CLI는 정확하고 반복 가능한 command에 강합니다. Menu는 novice에게 친절하고, natural language는 open-ended goal을 표현하기 좋습니다.`,
      },
      {
        role: "user",
        content: "근데 시험 답안처럼 말고, 실제 앱 예시를 하나씩 넣어줘.",
      },
      {
        role: "assistant",
        content: `좋아요. 앱 예시로 바꾸면 훨씬 기억하기 쉽습니다.

- **Direct manipulation:** Figma에서 frame을 드래그해 위치를 바꾸거나, 지도 앱에서 pinch to zoom 하는 경우
- **Command-line:** Git에서 git commit, npm run build처럼 정확한 명령을 입력하는 경우
- **Menu-based:** Google Docs의 File > Download 메뉴처럼 가능한 action을 목록에서 고르는 경우
- **Natural language:** ChatGPT에게 "이 문장을 더 공손하게 바꿔줘"라고 요청하는 경우

포인트는 사용자가 **recognition**에 기대는지, **recall**에 기대는지, 또는 **free-form expression**을 쓰는지입니다.`,
      },
      {
        role: "user",
        content: "보고서 문단으로 자연스럽게 이어지게 써줘. 너무 bullet 같지 않게.",
      },
      {
        role: "assistant",
        content: `Interface styles differ in how users express intentions to a system. In direct manipulation interfaces, users act on visible objects, such as dragging a layer in Figma or zooming a map with a pinch gesture. This style supports immediate feedback and tends to feel intuitive, but it can be inefficient for repetitive or highly precise tasks.

Command-line interfaces work differently because users must recall and type commands. They are powerful for automation and exact control, but they place a higher memory burden on users. Menu-based interfaces reduce this burden by showing available options, as in document editors where actions are grouped under visible menus. Natural language interfaces, such as ChatGPT, let users describe goals more flexibly, but the system's interpretation can be less predictable.

Because each style supports different user needs, many successful systems combine them rather than relying on only one interaction style.`,
      },
    ],
  },
  {
    id: "touchscreen-feedback",
    title: "Touchscreen feedback notes",
    messages: [
      {
        role: "user",
        content: "Touchscreen UI에서 feedback과 feedforward의 차이를 예시와 함께 설명해줘.",
      },
      {
        role: "assistant",
        content: `## Feedback vs. Feedforward

Touchscreen interface에서 **feedforward**와 **feedback**은 시간적으로 다른 역할을 합니다.

- **Feedforward:** 사용자가 행동하기 전에 어떤 일이 일어날지 알려줌
- **Feedback:** 사용자가 행동한 뒤 시스템이 무엇을 했는지 알려줌

예를 들어 "Swipe left to archive"라는 preview는 feedforward이고, 실제로 swipe한 뒤 나타나는 "Archived" toast는 feedback입니다.`,
      },
      {
        role: "user",
        content: "내가 만든 페이지 UI에도 적용할 수 있게 예시를 바꿔줘.",
      },
      {
        role: "assistant",
        content: `페이지 기반 reading UI에 적용하면 이렇게 볼 수 있습니다.

## Feedforward in Page UI

- Next button이 다음 section으로 이동한다는 것을 label과 arrow icon으로 보여줌
- page indicator가 "Page 2 / 6"처럼 남은 구조를 예측하게 함
- disabled Previous button이 첫 페이지에서는 뒤로 갈 곳이 없음을 알려줌

## Feedback in Page UI

- 버튼을 누른 뒤 page number가 즉시 바뀜
- 새로운 section title이 보여서 이동이 완료됐음을 알 수 있음
- keyboard arrow를 눌렀을 때도 같은 방식으로 page state가 갱신됨

즉, feedforward는 "누르면 어디로 갈지"를 알려주고, feedback은 "실제로 이동했는지"를 확인시켜 줍니다.`,
      },
      {
        role: "user",
        content: "이걸 실험 결과 해석할 때 쓸 수 있는 메모 형태로 바꿔줘.",
      },
      {
        role: "assistant",
        content: `## Analysis Memo

If participants hesitate before using navigation controls, this may indicate weak feedforward. The interface may not clearly communicate what the controls will do, especially if page boundaries or button states are ambiguous.

If participants click repeatedly, lose their place, or verbally ask whether the page changed, this may indicate weak feedback. The system may be changing state, but the result is not visible or interpretable enough.

For the page-based reading condition, page numbers, section titles, disabled states, and immediate transitions should be treated as design elements that support both feedforward and feedback.`,
      },
    ],
  },
  {
    id: "weekly-planning",
    title: "이번 주 할 일 정리",
    messages: [
      {
        role: "user",
        content:
          "이번 주에 HCI 과제, 영어 발표 준비, 장보기, 운동까지 해야 하는데 우선순위랑 일정 좀 정리해줘.",
      },
      {
        role: "assistant",
        content: `좋아요. 마감과 에너지 사용량 기준으로 나누면 이렇게 잡는 게 좋아 보입니다.

## Priority

1. **HCI 과제:** 제출물이 있고 집중 시간이 필요하므로 가장 먼저 배치
2. **영어 발표 준비:** 반복 연습이 필요해서 짧게 여러 번
3. **장보기:** 이동 시간이 필요하므로 낮은 집중 시간대에 처리
4. **운동:** 길게 잡기보다 유지 가능한 시간으로 고정

## Suggested Plan

| Day | Main task | Light task |
|---|---|---|
| Mon | HCI 자료 정리 | 발표 주제 outline |
| Tue | HCI 초안 작성 | 20분 운동 |
| Wed | 발표 script 작성 | 장보기 목록 만들기 |
| Thu | HCI 수정 | 발표 1회 읽기 |
| Fri | 최종 제출 점검 | 장보기 |
| Sat | 발표 연습 2회 | 운동 |
| Sun | 여유 buffer | 다음 주 준비 |`,
      },
      {
        role: "user",
        content: "화요일 저녁은 약속 있고 금요일은 알바라서 그 부분 반영해줘.",
      },
      {
        role: "assistant",
        content: `그럼 집중 작업을 화요일 저녁과 금요일에서 빼고, 월-목 낮/저녁 초반에 몰아두는 편이 안전합니다.

| Day | Main task | Notes |
|---|---|---|
| Mon | HCI 자료 정리 + 구조 잡기 | 가장 중요한 시작점 |
| Tue | HCI 초안 60-90분 | 저녁 약속 전까지만 |
| Wed | 발표 script 작성 | HCI에서 잠깐 전환 |
| Thu | HCI 수정 + 제출 직전 점검 | 금요일 알바 대비 |
| Fri | 가벼운 발표 읽기만 | 알바 있는 날 |
| Sat | 장보기 + 발표 연습 2회 | 외부 task 처리 |
| Sun | 운동 + buffer | 밀린 작업 흡수 |

금요일에 무거운 작업을 넣지 않는 게 포인트입니다. 이미 피곤한 날에 중요한 제출물을 맡기면 일정이 쉽게 밀릴 수 있어요.`,
      },
      {
        role: "user",
        content: "Todo 앱에 옮기기 좋게 짧은 체크리스트로 다시.",
      },
      {
        role: "assistant",
        content: `- Mon: HCI 자료 정리
- Mon: HCI 과제 구조 잡기
- Tue: HCI 초안 60-90분
- Wed: 영어 발표 script 작성
- Thu: HCI 과제 수정
- Thu: HCI 제출 전 점검
- Fri: 발표 script 1회 읽기
- Sat: 장보기
- Sat: 발표 연습 2회
- Sun: 운동
- Sun: 밀린 작업 buffer 1시간`,
      },
    ],
  },
  {
    id: "sentence-polish",
    title: "메일 문장 다듬기",
    messages: [
      {
        role: "user",
        content:
          "교수님께 보낼 메일인데 너무 딱딱하지 않게 다듬어줘. '안녕하세요 교수님, 이번 과제 관련해서 질문이 있습니다. 제가 이해한 게 맞는지 확인 부탁드립니다.'",
      },
      {
        role: "assistant",
        content: `아래처럼 쓰면 정중하지만 너무 딱딱하지 않습니다.

안녕하세요 교수님,

이번 과제와 관련해 한 가지 질문이 있어 메일드립니다. 제가 과제 요구사항을 제대로 이해한 것이 맞는지 확인하고 싶습니다.

확인해주시면 감사하겠습니다.`,
      },
      {
        role: "user",
        content: "조금 더 짧고 자연스럽게.",
      },
      {
        role: "assistant",
        content: `안녕하세요 교수님,

이번 과제와 관련해 제가 이해한 내용이 맞는지 확인하고 싶어 메일드립니다.

확인해주시면 감사하겠습니다.`,
      },
      {
        role: "user",
        content: "영어로도 바꿔줘. 너무 formal하지 않게.",
      },
      {
        role: "assistant",
        content: `Hello Professor,

I had a quick question about the assignment and wanted to check whether I understood the requirements correctly.

Thank you for your help.`,
      },
      {
        role: "user",
        content: "subject line도 추천해줘.",
      },
      {
        role: "assistant",
        content: `추천 subject line은 아래가 자연스럽습니다.

- Question about the assignment
- Quick question about assignment requirements
- Clarification on the assignment

가장 무난한 건 **Question about the assignment**입니다.`,
      },
    ],
  },
  {
    id: "scroll-logs",
    title: "Scroll behavior logs",
    messages: [
      {
        role: "user",
        content: "연속 스크롤 조건에서 어떤 행동 로그를 수집해야 하는지 설명해줘.",
      },
      {
        role: "assistant",
        content: `## Scroll Behavior Logs

Continuous scroll UI에서는 사용자의 읽기와 재탐색 행동이 scroll movement에 많이 드러납니다. 따라서 단순히 reading time만 저장하면 부족하고, scroll depth와 movement pattern을 함께 기록하는 것이 좋습니다.

## Core Metrics

| Metric | Meaning |
|---|---|
| scrollEvents | scroll event count |
| totalScrollDistance | cumulative absolute scroll movement |
| maxScrollDepth | deepest point reached in the answer |
| positions | timestamped scrollTop samples |

이 네 가지가 있으면 참가자가 얼마나 읽었는지, 어디까지 갔는지, 재탐색 중 얼마나 왕복했는지 대략 파악할 수 있습니다.`,
      },
      {
        role: "user",
        content: "positions를 너무 많이 저장하면 파일 커지지 않아?",
      },
      {
        role: "assistant",
        content: `맞아요. 모든 scroll event를 전부 저장하면 JSON이 불필요하게 커질 수 있습니다.

프로토타입에서는 다음 중 하나가 적절합니다.

- 최근 500개 position만 유지
- 100ms 또는 200ms 단위로 throttle
- reading task와 refinding task를 나눠 저장

이미 분석 목적이 "세밀한 mouse tracking"이 아니라 reading/navigation behavior라면, 최근 500개 제한만으로도 충분한 편입니다.`,
      },
      {
        role: "user",
        content: "그럼 보고서에 들어갈 limitation도 적어줘.",
      },
      {
        role: "assistant",
        content: `## Limitation

Scroll logs can indicate navigation behavior, but they do not directly reveal attention or comprehension. A participant may scroll quickly because they are skimming efficiently, not necessarily because they are confused. Similarly, total scroll distance can be affected by device sensitivity, trackpad settings, and individual scrolling habits.

Therefore, scroll metrics should be interpreted together with comprehension scores, re-finding performance, and subjective survey responses rather than treated as direct measures of understanding.`,
      },
    ],
  },
];
