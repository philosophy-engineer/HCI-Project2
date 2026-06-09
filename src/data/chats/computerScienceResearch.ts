import type { SidebarChat } from "../../types/chat";
import { trim } from "./utils";

export const computerScienceConcurrencyResearch: SidebarChat = {
id: "computer-science-concurrency-research",
title: "컴퓨터공학 동시성 연구",
messages: [
{
role: "user",
content:
"운영체제에서 프로세스와 스레드가 다르다는 건 아는데, 정확히 어떤 차이가 있는지 잘 모르겠어.",
},
{
role: "assistant",
content: trim(`
응, 이건 컴퓨터공학에서 꽤 중요한 기본 개념이야.

간단히 말하면 **프로세스(process)**는*실행*중인 프로그램 하나의 독립적인 실행 단위이고, **스레드(thread)**는*그*프로세스 안에서 실제로 작업을 수행하는 더 작은 실행 흐름이야.

## 1. 프로세스는 독립적인 실행 공간을 가짐

예를 들어 크롬 브라우저, VS Code, 카카오톡이 동시에 실행되고 있다고 해보자. 각각은 운영체제 입장에서 별도의 프로세스로 관리돼.

프로세스는 보통 이런 자원을 가지고 있어:

* 독립적인 메모리 공간
* 코드 영역
* 데이터 영역
* 힙 영역
* 스택 영역
* 열린 파일 정보
* 프로세스 ID

그래서 한 프로세스가 잘못되더라도 다른 프로세스에 직접 영향을 주지 않도록 운영체제가 보호해줘. 예를 들어 어떤 프로그램이 충돌해도 운영체제 전체가 바로 죽지 않는 이유가 여기에 있어.

## 2. 스레드는 프로세스 안에서 실행되는 작업 단위임

스레드는 하나의 프로세스 안에서 여러 작업을 동시에 처리하기 위해 사용돼.

예를 들어 웹 브라우저를 생각해보면:

* 한 스레드는 화면을 그릴 수 있고
* 다른 스레드는 네트워크 요청을 처리할 수 있고
* 또 다른 스레드는 사용자의 입력을 받을 수 있어

이렇게 하면 사용자가 버튼을 누르거나 스크롤할 때, 네트워크 다운로드 때문에 전체 프로그램이 멈추지 않게 만들 수 있어.

## 3. 가장 큰 차이는 메모리 공유 여부야

프로세스끼리는 기본적으로 메모리를 공유하지 않아.
반면 같은 프로세스 안의 스레드들은 메모리를 공유해.

| 구분     | 프로세스                     | 스레드                      |
| ------ | ------------------------ | ------------------------ |
| 실행 단위  | 프로그램 단위                  | 프로세스 내부 작업 단위            |
| 메모리 공간 | 독립적                      | 같은 프로세스의 메모리 공유          |
| 생성 비용  | 상대적으로 큼                  | 상대적으로 작음                 |
| 통신 방식  | IPC 필요                   | 공유 메모리 사용 가능             |
| 안정성    | 한 프로세스 오류가 다른 프로세스에 덜 영향 | 한 스레드 오류가 전체 프로세스에 영향 가능 |

## 4. 왜 이 차이가 중요한가?

컴퓨터공학에서는 성능만큼이나 **안정성,*자원*관리, 동기화**가 중요해.

프로세스는 독립성이 높아서 안전하지만, 만들고 전환하는 비용이 상대적으로 커.
스레드는 가볍고 빠르게 협력할 수 있지만, 같은 메모리를 공유하기 때문에 race condition, deadlock 같은 문제가 생길 수 있어.

그래서 실제 시스템에서는 둘을 상황에 맞게 섞어 써.

예를 들어 서버 프로그램은 여러 프로세스로 요청을 분산할 수도 있고, 하나의 프로세스 안에서 여러 스레드를 만들어 동시에 많은 요청을 처리할 수도 있어.

핵심은 이거야.

> **프로세스는 독립성과 안정성에 강하고, 스레드는 가벼운 병렬 처리와 자원 공유에 강하다.**
`),
      },
      {
        role: "user",
        content:
          "그럼 멀티스레딩을 쓰면 항상 프로그램이 빨라지는 거야?",
      },
      {
        role: "assistant",
        content: trim(`
항상 빨라지는 건 아니야. 오히려 잘못 쓰면 더 느려질 수도 있어.

멀티스레딩은 여러 작업을 동시에 진행할 수 있게 해주지만, 실제 성능은 **작업의 종류, CPU 코어 수, 동기화 비용, 메모리 접근 방식, I/O 대기 시간**에 따라 달라져.

---

## 1. CPU를 많이 쓰는 작업이면 코어 수가 중요함

예를 들어 이미지 필터 적용, 비디오 인코딩, 행렬 곱셈, 대규모 시뮬레이션처럼 CPU 계산이 많은 작업은 여러 코어에 나눠서 처리하면 빨라질 가능성이 커.

하지만 CPU 코어가 4개인데 스레드를 100개 만든다고 해서 100배 빨라지는 건 아니야.
운영체제는 스레드들을 번갈아 실행해야 하고, 이때 **context switching** 비용이 생겨.

즉, 스레드 수가 너무 많으면 실제 계산보다 스레드를 바꿔 끼우는 데 시간을 더 쓸 수도 있어.

---

## 2. I/O 작업에서는 멀티스레딩이 체감 성능을 높일 수 있음

파일 읽기, 데이터베이스 요청, 네트워크 통신처럼 기다리는 시간이 많은 작업에서는 멀티스레딩이 유리할 수 있어.

예를 들어 서버가 한 요청을 처리하면서 데이터베이스 응답을 기다리는 동안, 다른 스레드가 다른 사용자의 요청을 처리할 수 있어. 이 경우 CPU를 계속 놀리지 않고 쓸 수 있으니까 전체 처리량이 좋아질 수 있어.

하지만 요즘은 I/O 작업에는 스레드뿐 아니라 **비동기 I/O(async I/O)**나 **event loop***방식도*많이 사용해.

---

## 3. 공유 자원이 많으면 lock 때문에 느려질 수 있음

멀티스레딩에서 가장 까다로운 부분은 여러 스레드가 같은 데이터를 동시에 건드릴 때야.

예를 들어 여러 스레드가 동시에 같은 counter 값을 증가시킨다고 해보자.

\`\`\`text
counter = counter + 1
\`\`\`

이 코드는 겉보기에는 단순하지만, 실제로는 읽기, 더하기, 쓰기 과정으로 나뉘어.
여러 스레드가 동시에 실행하면 값이 꼬일 수 있어.

그래서 lock, mutex, semaphore 같은 동기화 도구를 쓰는데, 문제는 lock을 많이 쓰면 스레드들이 서로 기다리게 된다는 거야. 그러면 병렬로 처리하려던 장점이 줄어들어.

---

## 4. 메모리 병목도 생길 수 있음

여러 스레드가 동시에 CPU를 잘 쓰더라도, 모두가 같은 메모리 영역을 자주 읽고 쓰면 메모리 대역폭이나 캐시 일관성 문제가 병목이 될 수 있어.

특히 컴퓨터 구조에서는 캐시가 매우 중요해.
스레드들이 서로 다른 코어에서 실행되는데 같은 데이터를 계속 수정하면, 캐시 간 동기화를 위해 추가 비용이 생긴다.

이런 현상을 잘못 다루면 CPU 사용률은 높아 보이는데 실제 처리량은 별로 늘지 않는 상황이 생길 수 있어.

---

## 5. Amdahl's Law도 중요함

어떤 프로그램에서 병렬화할 수 있는 부분이 80%이고, 나머지 20%는 반드시 순차적으로 실행되어야 한다고 해보자.
그러면 스레드를 아무리 많이 늘려도 전체 성능 향상에는 한계가 있어.

핵심은 프로그램 전체가 아니라 **병렬화 가능한 부분의 비율**이야.

그래서 멀티스레딩을 도입할 때는 먼저 이렇게 물어봐야 해.

* 이 작업은 정말 병렬로 나눌 수 있는가?
* 공유 데이터가 많은가?
* lock이 자주 필요한가?
* CPU-bound 작업인가, I/O-bound 작업인가?
* 스레드 생성과 전환 비용보다 얻는 이득이 큰가?

결론적으로, 멀티스레딩은 성능을 높이는 강력한 방법이지만 자동으로 빨라지는 마법은 아니야. 좋은 멀티스레딩 설계는 **작업을 잘 나누고, 공유 자원을 줄이고, 동기화 비용을 최소화하는 것**에서 시작해.
`),
      },
      {
        role: "user",
        content:
          "컴퓨터공학 프로젝트로 멀티스레딩이랑 async 방식을 비교해보고 싶은데, 어떤 관점으로 보면 좋을까?",
      },
      {
        role: "assistant",
        content: trim(`
좋은 주제야. 이건 단순히 "스레드가 빠른가, async가 빠른가"로 보면 조금 위험하고, 더 정확히는 **동시성을 구현하는 방식이 workload의 성격에 따라 어떤 장단점을 가지는가**로 보는 게 좋아.

멀티스레딩과 async는 둘 다 여러 작업을 동시에 처리하는 데 쓰이지만, 철학이 조금 달라.

---

## 1. 멀티스레딩은 실행 흐름을 여러 개로 나누는 방식

멀티스레딩에서는 여러 스레드가 실제로 동시에 또는 번갈아가며 실행돼.
CPU 코어가 여러 개라면 여러 스레드가 진짜 병렬로 실행될 수도 있어.

장점은 이런 거야.

* CPU-bound 작업을 병렬화하기 좋음
* 기존 동기식 코드를 비교적 자연스럽게 확장할 수 있음
* blocking I/O가 있어도 다른 스레드가 계속 일할 수 있음
* 작업 단위를 분리하기 쉬움

하지만 단점도 있어.

* 스레드 생성과 context switching 비용이 있음
* lock, race condition, deadlock 문제가 생길 수 있음
* 스레드 수가 많아지면 메모리 사용량이 커짐
* 디버깅이 어려움

---

## 2. Async는 기다리는 작업을 효율적으로 다루는 방식

Async 방식은 보통 하나 또는 적은 수의 스레드가 event loop를 돌면서, I/O가 끝났을 때 다시 작업을 이어가는 구조야.

예를 들어 네트워크 요청을 보낸 뒤 응답이 올 때까지 스레드를 붙잡아두지 않고, 다른 작업을 처리하다가 응답이 오면 callback, promise, async/await 방식으로 이어서 실행하는 거지.

장점은 이런 거야.

* I/O-bound 작업에서 효율적
* 많은 연결을 적은 스레드로 처리 가능
* context switching 비용이 상대적으로 적음
* 서버의 메모리 사용량을 줄일 수 있음

하지만 async도 단점이 있어.

* CPU-bound 작업에는 큰 도움이 안 될 수 있음
* 오래 걸리는 계산이 event loop를 막으면 전체 응답성이 떨어짐
* async 흐름을 잘못 짜면 코드가 복잡해짐
* 에러 처리와 cancellation 관리가 까다로울 수 있음

---

## 3. 비교 관점은 workload별로 나눠야 함

프로젝트로 만들 때 가장 중요한 건 실험 workload를 잘 나누는 거야.

| workload 유형                | 멀티스레딩 예상 장점             | async 예상 장점                    |
| -------------------------- | ----------------------- | ------------------------------ |
| CPU-bound                  | 여러 코어 활용 가능             | event loop가 막힐 수 있음            |
| I/O-bound                  | blocking 작업을 스레드로 분산 가능 | 적은 스레드로 많은 요청 처리 가능            |
| mixed workload             | 계산과 대기를 분리 가능           | I/O는 좋지만 CPU 작업 분리가 필요         |
| short request many clients | 스레드 수 관리가 중요            | 높은 동시 연결 처리에 유리                |
| shared state heavy         | lock 비용 증가              | 단일 event loop면 상태 관리가 단순할 수 있음 |

---

## 4. 프로젝트 질문은 이렇게 잡으면 좋음

너의 연구 질문은 이렇게 만들 수 있어.

> **서버 요청 처리에서 멀티스레딩 방식과 async event-loop 방식은 workload 유형에 따라 latency, throughput, resource usage에 어떤 차이를 보이는가?**

조금 더 구체적으로는:

**RQ1.** I/O-bound 요청에서는 async 방식이 thread-per-request 방식보다 더 높은 throughput을 보이는가?

**RQ2.** CPU-bound 요청에서는 멀티스레딩 방식이 async 방식보다 더 낮은 latency를 보이는가?

**RQ3.** 동시 접속 수가 증가할수록 두 방식의 메모리 사용량과 CPU 사용률은 어떻게 달라지는가?

**RQ4.** shared state가 많은 요청에서는 lock 기반 멀티스레딩과 event-loop 기반 상태 관리 사이에 어떤 차이가 나타나는가?

---

## 5. 단순 벤치마크보다 좋은 방향

그냥 피보나치 계산을 여러 번 돌리고 시간 재는 프로젝트는 너무 흔할 수 있어.
더 좋은 건 실제 서비스에 가까운 작은 서버를 만들고, 요청 패턴을 바꿔가며 측정하는 거야.

예를 들어:

* 사용자 요청을 받음
* DB나 파일을 읽는 척하는 I/O delay가 있음
* 일부 요청은 CPU 계산을 수행함
* 일부 요청은 shared cache를 업데이트함
* 동시 사용자 수를 10, 100, 500, 1000으로 늘려봄

이렇게 하면 단순 알고리즘 성능이 아니라, 실제 백엔드 시스템에서 동시성 모델이 어떤 차이를 만드는지 볼 수 있어.

결론적으로 이 프로젝트의 핵심은 **멀티스레딩과 async 중 무엇이 더 좋은가**가 아니라, **어떤 workload에서 어떤 동시성 모델이 더 적합한가**를 실험적으로 보여주는 거야.
`),
      },
      {
        role: "user",
        content:
          "내가 하려는 건 알고리즘 벤치마크라기보다는 웹 서버 같은 상황에서 요청 처리 방식 차이를 보는 거야. 실제로 구현한다면 어떻게 설계하는 게 좋을까?",
      },
      {
        role: "assistant",
        content: trim(`
그럼 꽤 괜찮은 시스템 프로젝트가 될 수 있어. 핵심은 **같은 기능을 제공하는 서버를 여러 동시성 모델로 구현하고, 동일한 부하를 걸어서 비교하는 것**이야.

즉, 기능은 같게 만들고, 내부 구현 방식만 바꿔야 해.

---

# 1. 전체 프로젝트 목표

프로젝트 목표는 이렇게 잡을 수 있어.

> **동일한 웹 서버 workload에서 thread-based server와 async event-loop server가 latency, throughput, CPU usage, memory usage 측면에서 어떻게 다른지 비교한다.**

이렇게 하면 컴퓨터공학적으로도 좋고, 운영체제, 네트워크, 백엔드 시스템 개념이 모두 들어가.

---

# 2. 비교할 조건

가장 현실적인 조건은 세 가지야.

## Condition A: Sequential Server

요청을 하나씩 처리하는 서버야.
실제 서비스에는 잘 안 쓰이지만 baseline으로 좋다.

* 한 번에 하나의 요청만 처리
* 구현이 가장 단순함
* 동시 요청이 많아지면 latency가 급격히 증가
* 다른 방식이 왜 필요한지 보여주는 기준점

## Condition B: Thread Pool Server

고정된 개수의 worker thread를 만들어두고, 요청이 들어오면 queue에 넣은 뒤 worker가 처리하는 방식이야.

* 여러 요청을 동시에 처리 가능
* CPU-bound 작업에서 여러 코어 활용 가능
* I/O 대기 중에도 다른 스레드가 일할 수 있음
* worker 수를 잘못 정하면 overhead가 커질 수 있음

## Condition C: Async Event-loop Server

비동기 I/O와 event loop 기반으로 요청을 처리하는 방식이야.

* 적은 스레드로 많은 연결 처리 가능
* I/O-bound workload에서 강함
* CPU-heavy 작업이 들어오면 event loop가 막힐 수 있음
* 동시 연결 수가 많을 때 메모리 사용량이 낮을 수 있음

---

# 3. 기술 스택 추천

제일 깔끔한 건 Python으로 비교하는 거야.

## Python 버전

* Sequential: Flask 또는 기본 socket 서버
* Thread Pool: Flask + ThreadPoolExecutor 또는 FastAPI sync endpoint + thread pool
* Async: FastAPI + async endpoint + uvicorn

하지만 Python은 GIL 때문에 CPU-bound 멀티스레딩 결과 해석이 애매해질 수 있어.
그래서 보고서에서 이 점을 명확히 써야 해.

## 더 시스템답게 하려면 Go

Go는 goroutine 기반 동시성이 좋아서 서버 실험에 적합해.
다만 thread pool과 async event loop를 명확히 구분하기는 Python/Node보다 어려울 수 있어.

## 추천 조합

수업 프로젝트라면 이렇게 가는 게 좋아.

* **Node.js async server**
* **Python 또는 Java thread pool server**
* 같은 endpoint와 같은 workload 구현
* 부하 테스트는 k6, wrk, autocannon 중 하나 사용

하지만 구현 부담을 줄이려면 한 언어 안에서 비교하는 게 더 좋아.

개인적으로는:

> **Python FastAPI로 sync endpoint와 async endpoint를 비교하고, CPU-bound 한계를 별도 조건으로 보여주는 방식**

이 가장 현실적이야.

---

# 4. 서버 endpoint 설계

서버는 최소 네 가지 endpoint를 제공하면 좋아.

## 1. /health

서버가 살아 있는지만 확인하는 endpoint.

\`\`\`text
GET /health
→ {"status": "ok"}
\`\`\`

이건 부하 테스트 전 확인용이야.

## 2. /io

I/O-bound 요청을 흉내 내는 endpoint.

\`\`\`text
GET /io?delay=100
→ 100ms 동안 기다린 뒤 응답
\`\`\`

여기서 중요한 건 blocking sleep과 non-blocking sleep의 차이야.

* sync/thread 방식: time.sleep(0.1)
* async 방식: await asyncio.sleep(0.1)

이 endpoint에서는 async가 강점을 보일 가능성이 커.

## 3. /cpu

CPU-bound 요청을 흉내 내는 endpoint.

\`\`\`text
GET /cpu?n=35
→ fibonacci(35) 계산 후 응답
\`\`\`

여기서는 async 방식이 별로 유리하지 않을 수 있어.
특히 event loop에서 CPU 계산을 직접 수행하면 다른 요청 처리가 막힐 수 있어.

## 4. /mixed

I/O와 CPU 작업이 섞인 endpoint.

\`\`\`text
GET /mixed?delay=100&n=32
→ 100ms 대기 + 작은 CPU 계산 후 응답
\`\`\`

이건 실제 웹 서버에 더 가까워.
대부분의 요청은 DB를 기다리기도 하고, JSON 변환이나 권한 검증 같은 CPU 작업도 조금 하니까.

---

# 5. 부하 테스트 설계

부하 테스트는 요청 수와 동시 접속 수를 바꿔가며 해야 해.

## 독립변수

| 변수             | 예시                             |
| -------------- | ------------------------------ |
| 서버 구현 방식       | sequential, thread pool, async |
| workload 유형    | io, cpu, mixed                 |
| 동시 사용자 수       | 10, 50, 100, 500               |
| 요청 수           | 각 조건당 1000~10000 requests      |
| thread pool 크기 | 4, 8, 16, 32                   |

## 종속변수

| 지표               | 의미             |
| ---------------- | -------------- |
| Throughput       | 초당 처리 요청 수     |
| Average latency  | 평균 응답 시간       |
| p95 latency      | 느린 요청의 꼬리 지연   |
| p99 latency      | 최악에 가까운 사용자 경험 |
| Error rate       | 실패한 요청 비율      |
| CPU usage        | CPU 사용률        |
| Memory usage     | 메모리 사용량        |
| Context switches | 스레드 전환 비용 추정   |

특히 평균 latency만 보면 안 돼.
서버에서는 **p95, p99 latency**가*중요해.*대부분의 요청은 빠르더라도 일부 사용자가 매우 느린 응답을 받으면 서비스 품질이 나빠지기 때문이야.

---

# 6. 실험 절차

실험은 이렇게 하면 돼.

## Step 1. 서버 구현

세 가지 서버를 같은 API 형태로 만든다.

* sequential server
* thread pool server
* async server

모든 서버는 같은 JSON 응답 형식을 가져야 해.

## Step 2. local 환경 고정

실험 환경을 최대한 고정해야 해.

* 같은 컴퓨터
* 같은 네트워크 조건
* 같은 Python/Node 버전
* 같은 부하 테스트 도구
* 백그라운드 앱 최소화
* 가능하면 Docker 사용

## Step 3. warm-up

각 서버를 바로 측정하지 말고, 먼저 30초 정도 warm-up 요청을 보내.
JIT, 캐시, 커넥션 준비, 런타임 초기화 때문에 첫 측정이 튈 수 있어.

## Step 4. 본 측정

각 조건을 최소 3회 반복해.

예:

\`\`\`text
server_type = async
workload = io
concurrency = 100
requests = 5000
repeat = 3
\`\`\`

이렇게 반복 측정하면 우연히 한 번 튄 결과를 줄일 수 있어.

## Step 5. 결과 분석

조건별로 평균과 표준편차를 계산하고, 그래프로 비교하면 돼.

추천 그래프:

* concurrency 증가에 따른 throughput
* concurrency 증가에 따른 p95 latency
* workload별 memory usage
* thread pool size에 따른 성능 변화
* CPU-bound에서 async event loop가 막히는 시점

---

# 7. 예상되는 결과

예상은 대략 이렇게 잡을 수 있어.

## I/O-bound workload

async server가 높은 동시성에서 더 좋은 throughput과 낮은 메모리 사용량을 보일 가능성이 커.
thread pool도 잘 작동하지만, 동시 요청 수가 worker 수를 크게 넘으면 queue 대기가 생길 수 있어.

## CPU-bound workload

thread pool이 더 유리해 보일 수 있지만, Python에서는 GIL 때문에 결과가 제한적일 수 있어.
진짜 CPU 병렬성을 보고 싶으면 multiprocessing이나 Java/Go 같은 언어를 쓰는 게 더 적절해.

async server는 CPU 작업을 event loop 안에서 직접 수행하면 전체 요청 처리 지연이 커질 수 있어.

## Mixed workload

가장 흥미로운 결과가 나올 가능성이 있어.
작은 CPU 작업과 I/O wait가 섞이면 async도 잘 버티지만, CPU 작업 비중이 커지는 순간 latency가 갑자기 나빠질 수 있어.

---

# 8. 이 프로젝트의 핵심 차별점

단순히 "async가 빠르다" 또는 "thread가 빠르다"로 결론 내리면 아쉬워.

좋은 결론은 이렇게 나와야 해.

> I/O-bound workload에서는 async event loop가 적은 자원으로 높은 동시성을 처리하는 데 유리했지만, CPU-bound workload에서는 event loop blocking으로 인해 tail latency가 증가했다. Thread pool 방식은 CPU 작업과 blocking 작업을 분산할 수 있었지만, thread 수가 증가할수록 memory usage와 scheduling overhead가 커졌다.

이런 식이면 컴퓨터공학적으로 훨씬 설득력 있어.

---

# 9. 보고서에서 조심해야 할 점

## 1. 언어와 런타임의 영향을 인정해야 함

Python, Node.js, Java, Go는 동시성 모델이 다르기 때문에 결과를 일반화하기 어렵다.
따라서 "모든 async가 항상 빠르다" 같은 표현은 피해야 해.

## 2. workload를 명확히 정의해야 함

실험에서 사용하는 delay, CPU 계산량, 요청 수, 동시 접속 수를 정확히 써야 해.
그래야 결과가 재현 가능해.

## 3. 평균만 보지 말고 tail latency를 봐야 함

서버 시스템에서는 평균보다 p95, p99가 더 중요할 때가 많아.
특히 event loop blocking이나 queue 대기는 tail latency에서 잘 드러나.

## 4. 실험 환경을 고정해야 함

로컬 노트북에서 실험하면 배터리 상태, 발열, 백그라운드 프로세스 때문에 결과가 흔들릴 수 있어.
가능하면 같은 전원 상태, 같은 네트워크, 같은 실행 순서로 여러 번 반복해야 해.

결론적으로, 이 프로젝트는 **동시성 모델이 서버 성능에 미치는 영향을 workload별로 비교하는 실험**으로 만들면 좋아. 운영체제, 네트워크, 분산시스템, 백엔드 엔지니어링이 자연스럽게 연결되기 때문에 컴퓨터공학 프로젝트로 꽤 탄탄해질 수 있어.
`),
      },
      {
        role: "user",
        content:
          "좋아. 그럼 구현을 구체적으로 어떻게 하고, 실험 결과를 어떻게 정리하면 좋을지 이야기해줘.",
      },
      {
        role: "assistant",
        content: trim(`
좋아. 이 프로젝트는 구현과 실험을 분리해서 생각하면 훨씬 깔끔해져.

> **같은 API를 제공하는 서버를 여러 동시성 모델로 구현하고, workload별 부하 테스트를 통해 성능 차이를 측정한다.**

핵심은 서버 기능을 복잡하게 만드는 게 아니라, **요청 처리 모델의 차이만 보이도록 통제하는 것**이야.

---

# 1. 구현 목표

## 프로젝트 이름 예시

**Concurrency Models in Web Servers: Comparing Thread Pool and Async Event Loop under Different Workloads**

한국어로는:

**웹 서버 요청 처리에서 Thread Pool과 Async Event Loop 방식의 성능 비교**

---

# 2. 추천 구현 범위

수업 프로젝트라면 너무 크게 만들 필요 없어.
다음 세 가지 서버만 구현해도 충분해.

## Server A: Sequential Baseline

요청을 한 번에 하나씩 처리하는 가장 단순한 서버.

이 서버는 실제 성능을 위해서라기보다 비교 기준이야.
동시 요청이 늘어날 때 왜 동시성 처리가 필요한지 보여줘.

## Server B: Thread Pool Server

고정된 수의 worker thread를 사용해서 요청을 처리하는 서버.

실험에서 thread pool size를 바꿀 수 있게 만들면 좋아.

예:

* 4 workers
* 8 workers
* 16 workers
* 32 workers

## Server C: Async Event-loop Server

async/await 기반으로 요청을 처리하는 서버.

I/O-bound endpoint에서는 non-blocking sleep을 쓰고, CPU-bound endpoint에서는 일부러 event loop blocking이 발생하는 조건도 만들어보면 좋아.

---

# 3. 폴더 구조

예를 들어 Python FastAPI 기준으로는 이렇게 구성할 수 있어.

\`\`\`text
concurrency-server-study/
README.md
requirements.txt
servers/
sequential_server.py
thread_server.py
async_server.py
workloads/
cpu.py
io.py
mixed.py
scripts/
run_benchmark.sh
collect_system_metrics.py
analyze_results.py
results/
raw/
processed/
figures/
report/
report.md
\`\`\`

이 구조의 장점은 구현, 실험, 분석 결과가 분리된다는 거야.
보고서를 쓸 때도 재현 가능성이 높아 보여.

---

# 4. 공통 endpoint 설계

모든 서버는 같은 endpoint를 제공해야 해.

## /io

I/O-bound 작업을 흉내 낸다.

\`\`\`text
GET /io?delay=100
\`\`\`

응답 전 100ms 기다리는 요청이야.

* thread/sync 버전: blocking sleep
* async 버전: non-blocking sleep

## /cpu

CPU-bound 작업을 흉내 낸다.

\`\`\`text
GET /cpu?n=35
\`\`\`

예를 들어 fibonacci나 prime counting을 사용할 수 있어.
단, fibonacci는 너무 인위적일 수 있으니까 보고서에서 synthetic workload라고 명확히 쓰면 돼.

## /mixed

I/O와 CPU 작업을 섞는다.

\`\`\`text
GET /mixed?delay=100&n=32
\`\`\`

실제 웹 요청에 더 가까운 조건이야.
DB 대기처럼 기다리는 시간과 JSON 처리처럼 계산하는 시간이 섞여 있다고 보면 돼.

## /state

공유 상태를 업데이트하는 endpoint를 추가해도 좋아.

\`\`\`text
POST /state
→ shared counter 증가
\`\`\`

이 endpoint는 lock, race condition, shared state 관리 문제를 보여주기 좋아.
하지만 프로젝트가 복잡해질 수 있으니까 필수는 아니야.

---

# 5. Thread Pool Server 구현 방향

Thread pool 방식에서는 요청을 worker들이 나눠서 처리해야 해.

구현상 중요한 포인트는 이거야.

* worker 수를 command-line argument로 받기
* 요청 queue가 너무 길어질 때 latency가 증가하는지 측정
* 각 요청의 start time, end time을 로그로 남기기
* shared state endpoint를 넣는다면 lock 사용 여부를 명확히 하기

예를 들어 실행 방식은 이렇게 만들 수 있어.

\`\`\`text
python servers/thread_server.py --workers 8 --port 8001
\`\`\`

그리고 worker 수를 바꾸면서 실험해.

\`\`\`text
workers = 4, 8, 16, 32
\`\`\`

---

# 6. Async Server 구현 방향

Async 방식에서는 I/O-bound endpoint가 진짜 비동기로 동작해야 해.

중요한 차이는 이거야.

\`\`\`text
blocking sleep: time.sleep(0.1)
non-blocking sleep: await asyncio.sleep(0.1)
\`\`\`

async server에서 실험적으로 두 가지 CPU endpoint를 만들 수도 있어.

## /cpu-blocking

CPU 계산을 event loop 안에서 직접 수행한다.

이 경우 요청 하나가 오래 걸리면 event loop가 막혀서 다른 요청도 늦어질 수 있어.

## /cpu-offload

CPU 계산을 executor나 worker pool로 넘긴다.

이렇게 하면 async 서버도 CPU 작업을 어느 정도 다룰 수 있어.
다만 이 경우는 순수 event-loop 방식이 아니라 hybrid 방식이 되므로, 별도 조건으로 분리해야 해.

이 비교는 보고서에서 꽤 좋은 포인트가 될 수 있어.

---

# 7. 부하 테스트 도구

추천은 세 가지 중 하나야.

## wrk

가볍고 빠른 HTTP benchmark 도구야.

예:

\`\`\`text
wrk -t4 -c100 -d30s http://localhost:8000/io?delay=100
\`\`\`

여기서:

* -t4: benchmark client thread 4개
* -c100: 동시 연결 100개
* -d30s: 30초 동안 테스트

## k6

스크립트 기반으로 시나리오를 만들기 좋아.
결과도 정리하기 편해.

## autocannon

Node.js 환경이면 사용하기 쉬워.

수업 프로젝트에서는 wrk나 autocannon이 가장 단순해.

---

# 8. 실험 매트릭스

모든 조합을 다 하면 너무 많아질 수 있어.
현실적인 범위는 이렇게 잡으면 좋아.

| 서버          | workload       | concurrency      | repeat |
| ----------- | -------------- | ---------------- | ------ |
| sequential  | io, cpu, mixed | 10, 50, 100      | 3      |
| thread pool | io, cpu, mixed | 10, 50, 100, 500 | 3      |
| async       | io, cpu, mixed | 10, 50, 100, 500 | 3      |

thread pool은 worker 수까지 바꾸면 더 좋아.

| workers | concurrency |
| ------- | ----------- |
| 4       | 10, 50, 100 |
| 8       | 10, 50, 100 |
| 16      | 10, 50, 100 |
| 32      | 10, 50, 100 |

하지만 시간이 부족하면 worker 수는 8 또는 16으로 고정해도 돼.

---

# 9. 로그로 남겨야 할 것

실험 결과를 설득력 있게 만들려면 raw log가 중요해.

## request-level log

가능하면 각 요청마다 다음을 기록해.

| 항목          | 의미                         |
| ----------- | -------------------------- |
| request_id  | 요청 식별자                     |
| endpoint    | io/cpu/mixed               |
| server_type | sequential/thread/async    |
| start_time  | 요청 시작 시각                   |
| end_time    | 요청 종료 시각                   |
| latency_ms  | 응답 시간                      |
| worker_id   | thread server에서 처리한 worker |
| status_code | 성공/실패 여부                   |

## system-level log

서버 전체에 대해서는 다음을 기록해.

* CPU usage
* memory usage
* context switch count
* open connection count
* error rate

처음부터 전부 자동화하기 어렵다면, 최소한 benchmark tool의 결과와 CPU/memory 사용량만 저장해도 괜찮아.

---

# 10. 결과 정리 방식

보고서에서는 단순히 숫자를 나열하지 말고, workload별로 비교해야 해.

## 1. I/O-bound 결과

기대되는 해석:

> I/O-bound workload에서는 async server가 높은 동시성에서 더 안정적인 throughput을 보였고, thread pool server는 worker 수를 초과하는 요청이 많아질수록 queue 대기가 증가했다.

보여줄 그래프:

* concurrency vs throughput
* concurrency vs p95 latency
* concurrency vs memory usage

## 2. CPU-bound 결과

기대되는 해석:

> CPU-bound workload에서는 async event loop가 계산 작업에 의해 blocked 되면서 p95 latency가 크게 증가했다. Thread pool 방식은 여러 worker가 계산을 분산했지만, 런타임 특성에 따라 실제 병렬성에는 한계가 있었다.

보여줄 그래프:

* concurrency vs p95 latency
* server type별 CPU usage
* async blocking vs async offload 비교

## 3. Mixed workload 결과

기대되는 해석:

> Mixed workload에서는 I/O 대기 시간이 큰 조건에서는 async가 유리했지만, CPU 계산 비중이 커질수록 thread pool 또는 hybrid 방식이 더 안정적인 latency를 보였다.

이 부분이 제일 프로젝트답게 보일 가능성이 커.

---

# 11. 분석할 때 중요한 지표

## 평균 latency

전체적인 응답 속도를 보여줘.
하지만 평균만 보면 느린 요청이 묻힐 수 있어.

## p95 latency

사용자 경험을 설명하기 좋다.
100명 중 95번째로 느린 요청이 얼마나 걸렸는지를 보여줘.

## throughput

서버가 초당 몇 개 요청을 처리하는지 보여줘.
동시성 모델의 처리 능력을 비교하기 좋다.

## memory usage

thread pool 방식은 thread 수가 많아질수록 메모리 사용량이 늘 수 있어.
async 방식은 많은 연결을 적은 스레드로 처리할 수 있으므로 이 지표에서 장점이 나올 수 있어.

## error rate

동시성이 높아질수록 timeout이나 connection error가 생길 수 있어.
성능이 좋아 보여도 error rate가 높으면 좋은 서버가 아니야.

---

# 12. 보고서 구조

보고서는 이렇게 쓰면 자연스러워.

## 1. Introduction

웹 서버는 동시에 많은 요청을 처리해야 하며, 이를 위해 thread pool, async event loop, hybrid model 같은 다양한 동시성 모델을 사용한다. 하지만 각 모델은 workload의 성격에 따라 성능이 다르게 나타난다. 본 프로젝트는 동일한 API와 workload를 사용하여 thread-based server와 async event-loop server의 성능 차이를 비교한다.

## 2. Background

여기서는 다음 개념을 설명해.

* process vs thread
* concurrency vs parallelism
* blocking I/O vs non-blocking I/O
* context switching
* event loop
* thread pool
* tail latency

## 3. Implementation

세 서버 구조, endpoint, workload, 실험 환경을 설명해.

## 4. Experiment Design

독립변수와 종속변수를 정리해.

| 구분                    | 내용                                                                             |
| --------------------- | ------------------------------------------------------------------------------ |
| Independent variables | server type, workload type, concurrency level                                  |
| Dependent variables   | throughput, average latency, p95 latency, p99 latency, CPU usage, memory usage |
| Controlled variables  | machine, OS, runtime version, request payload, benchmark duration              |

## 5. Results

그래프와 표를 workload별로 제시해.

## 6. Discussion

왜 그런 결과가 나왔는지 설명해.
여기서 단순히 숫자를 반복하지 말고 운영체제와 런타임 관점으로 해석해야 해.

## 7. Limitations

반드시 한계를 써야 해.

* synthetic workload라 실제 서비스와 다를 수 있음
* 로컬 머신 실험이라 네트워크 지연이 제한적임
* 특정 언어와 런타임의 영향을 받음
* DB, cache, load balancer 같은 실제 구성요소는 포함하지 않음

## 8. Conclusion

workload에 따라 적합한 동시성 모델이 다르다는 결론으로 마무리하면 좋아.

---

# 13. 예상 결론 문장

보고서 마지막에는 이렇게 쓸 수 있어.

> 본 실험은 웹 서버의 동시성 모델 선택이 workload의 성격에 따라 달라져야 함을 보여준다. I/O-bound 요청에서는 async event-loop 방식이 높은 동시성에서 효율적이었지만, CPU-bound 요청에서는 event loop blocking으로 인해 tail latency가 크게 증가했다. Thread pool 방식은 blocking 작업과 CPU 작업을 분산하는 데 유리했지만, worker 수가 증가할수록 메모리 사용량과 scheduling overhead가 커질 수 있었다. 따라서 실제 서버 설계에서는 단일 모델을 무조건 선택하기보다, I/O 처리와 CPU 작업을 분리하는 hybrid architecture가 더 적절할 수 있다.

---

# 14. 제목 후보

## 영어 제목

**Threads or Events? Comparing Web Server Concurrency Models under Different Workloads**

또는

**When Async Wins and When Threads Matter: An Experimental Study of Web Server Concurrency**

또는

**Evaluating Thread Pool and Async Event-loop Models for Web Server Request Handling**

## 한국어 제목

**웹 서버 요청 처리에서 Thread Pool과 Async Event Loop 방식의 성능 비교**

또는

**워크로드 유형에 따른 웹 서버 동시성 모델의 성능 분석**

또는

**Thread와 Async는 언제 유리한가: 웹 서버 동시성 모델 실험 연구**

---

내가 보기엔 이 프로젝트는 컴퓨터공학 과제로 꽤 좋아.
단순한 알고리즘 성능 비교가 아니라, 운영체제의 스케줄링, 네트워크 I/O, 런타임 구조, 서버 성능 지표가 다 연결되기 때문이야.

핵심은 **결론을 하나로 단순화하지 않는 것**이야.
"async가 더 빠르다"가 아니라, **I/O-bound에서는 async가 유리하고, CPU-bound에서는 thread pool이나 hybrid 방식이 필요하다**처럼 조건부 결론을 내면 훨씬 컴퓨터공학적인 답변이 돼.
`),
},
],
};
