import type { SidebarChat } from "../../types/chat";
import { trim } from "./utils";

export const chatgptPageUiResearch: SidebarChat = {
    id: "chatgpt-page-ui-research",
    title: "ChatGPT 페이지 UI 연구",
    messages: [
      {
        role: "user",
        content:
          "맥북 미리보기 어플리케이션에서 보기모드에 연속 스크롤과 단일 페이지가 있는 걸 알아?",
      },
      {
        role: "assistant",
        content: trim(`
응, 알아.

맥북 **미리보기(Preview)** 앱에서 PDF를 볼 때 보기 방식으로 보통 이런 모드가 있어:

* **연속 스크롤(Continuous Scroll)**
  페이지들이 위아래로 이어져 있어서 웹페이지처럼 계속 스크롤하면서 읽는 방식.

* **단일 페이지(Single Page)**
  한 번에 한 페이지씩 화면에 보여주고, 다음 페이지로 넘겨가며 보는 방식.

* 경우에 따라 **두 페이지(Two Pages)**, **연속 두 페이지(Two Pages Continuous)** 같은 옵션도 있어.

메뉴에서는 보통 상단에서
**보기(View) → 연속 스크롤 / 단일 페이지**
이런 식으로 바꿀 수 있어.

HCI 프로젝트에서 비교 조건으로 쓰려는 거면, 이 둘은 꽤 좋은 baseline 차이가 될 수 있어. 연속 스크롤은 "흐름 유지"에 강하고, 단일 페이지는 "페이지 단위 위치감/구조감"에 강하다고 볼 수 있어.
`),
      },
      {
        role: "user",
        content:
          "그 두가지 모드가 PDF의 성격이나 종류에 따라 다른 장단점을 지닌다는 선행 연구가 있는지 궁금해.",
      },
      {
        role: "assistant",
        content: trim(`
응. **"PDF의 성격/종류에 따라 연속 스크롤과 단일 페이지가 다르게 유리할 수 있다"**는 방향의 선행연구는 있어. 다만 정확히 말하면, "Mac Preview의 PDF 보기모드"를 직접 비교한 연구라기보다는 **digital reading에서 scrolling vs pagination/page-by-page**를 비교한 연구들이고, 그 결과를 PDF 리더 상황에 적용할 수 있는 형태야.

핵심은 이렇게 정리할 수 있어.

## 1. 깊이 읽기 / 학습용 긴 글 / 논문형 PDF는 단일 페이지가 유리할 가능성이 있음

복잡한 설명문, 학습 텍스트, 논문처럼 **앞뒤 내용을 연결하고, 이전 위치로 되돌아가며, 구조를 파악해야 하는 문서**에서는 단일 페이지 또는 페이지 단위 이동이 유리할 수 있다는 근거가 있어.

이유는 **"place on the page"**, 즉 정보가 페이지 안의 어디쯤 있었는지 기억하는 공간적 단서 때문이야. 스크롤은 텍스트가 계속 움직이기 때문에, 방금 읽은 정보의 화면상 위치가 바뀌고, 이게 기억·이해·재탐색에 부담을 줄 수 있다고 설명돼. 최근 디지털 읽기 메타분석에서도 스크롤은 물리적 위치 추적을 어렵게 만들 수 있고, 특히 긴 글에서는 화면 읽기의 불리함이 커질 수 있다고 정리해. ([Springer][1])

특히 Haverkamp et al.의 연구는 **정보성 텍스트를 스마트폰/태블릿에서 scrolling vs paging으로 읽게 했고**, paging이 통합적 이해에서 더 높은 경향을 보였으며, 이전 내용으로 되돌아가는 backtracking도 paging에서 더 많이 나타났다고 보고해. 즉, 논문이나 교재처럼 "다시 앞부분을 확인하면서 이해하는" 읽기에는 단일 페이지 모드가 연구적으로 더 그럴듯한 장점이 있어.

## 2. 빠르게 훑기 / 검색 / 전체 흐름 파악은 연속 스크롤이 유리할 수 있음

반대로 **기사, 짧은 자료, 슬라이드처럼 훑어보거나 특정 부분을 찾는 문서**에서는 연속 스크롤이 더 자연스럽고 빠를 수 있어. 페이지 넘김 없이 흐름이 이어지기 때문에 사용자가 "멈춤 없이" 아래로 내려가며 볼 수 있거든.

또 hypertext나 웹 정보 탐색 연구에서는 scrolling이 paging보다 더 유용하게 나타난 경우도 있어. 한 연구에서는 도시 정보 가이드 형태의 하이퍼텍스트에서 구조와 조작 방식의 영향을 봤는데, scrolling이 paging보다 유용한 것으로 나타났고, 연구자들은 scrolling이 구조 파악에 도움이 되었을 수 있다고 해석했어. ([ResearchGate][2])

그러니까 **찾기/탐색/searching task**라면 단일 페이지보다 연속 스크롤이 불리하다고 단정하기 어렵고, 오히려 유리할 수 있어.

## 3. 짧은 텍스트나 간단한 이해 과제에서는 차이가 없다는 연구도 많음

중요한 점은 "단일 페이지가 무조건 낫다"는 결론은 아니야. 2025년 CHI EA 논문은 스마트폰에서 short story를 scrolling 또는 pagination으로 읽게 했는데, **읽기 이해도, 소요 시간, task workload에서 유의미한 차이가 없었다**고 보고했어. 이 논문 자체도 기존 연구는 pagination이 더 낫다고 제안했지만, 오래되었거나 데스크톱 중심이거나 생태적 타당성이 부족하다고 지적해. ([nikhitajoshi.ca][3])

초등학생을 대상으로 한 연구에서도 여러 텍스트를 scrolling 방식과 page-by-page 방식으로 읽게 했을 때, 독해 점수에 유의미한 차이가 없었다고 나와. ([files.eric.ed.gov][4])

즉, **문서가 짧거나, 단순 읽기/간단한 이해 과제라면 보기 모드 차이가 크게 안 나타날 수 있음**.

## 4. PDF 성격별로 가설을 세우면 꽤 좋음

너의 HCI 프로젝트 관점에서는 이렇게 정리하면 좋아.

| PDF 성격 | 더 유리할 가능성이 있는 모드 | 이유 |
| --- | --- | --- |
| 논문, 교재, 철학 텍스트, 법학 텍스트 | 단일 페이지 | 위치 기억, 페이지 단위 구조감, 이전 내용 재참조 |
| 긴 설명문, 시험공부 자료 | 단일 페이지 또는 페이지 단위 강조 | 깊이 읽기와 회상에 도움 가능 |
| 뉴스 기사, 블로그형 PDF | 연속 스크롤 | 흐름 유지, 빠른 읽기, 적은 조작 |
| 매뉴얼, 체크리스트, 절차서 | 둘 다 가능 | 절차 수행 과제에서는 차이가 작을 수 있음 |
| 슬라이드 PDF, 시각 자료 중심 문서 | 단일 페이지 | 한 장 단위의 정보 구조가 중요 |
| 특정 단어/섹션 찾기 | 연속 스크롤 | 빠른 탐색과 훑기가 쉬움 |

그래서 네 연구 질문은 이렇게 잡으면 꽤 자연스러워.

**"PDF 문서의 유형에 따라 연속 스크롤과 단일 페이지 보기모드가 읽기 수행, 위치 기억, 재탐색 효율, 주관적 부담에 미치는 영향은 달라지는가?"**

가설은 예를 들면:

**H1.** 긴 설명문/학습용 PDF에서는 단일 페이지 모드가 연속 스크롤보다 내용 회상 정확도와 위치 기억 정확도를 높일 것이다.

**H2.** 빠른 탐색 과제에서는 연속 스크롤 모드가 단일 페이지 모드보다 목표 정보 발견 시간을 줄일 것이다.

**H3.** 슬라이드형 PDF에서는 단일 페이지 모드가 문서 구조 파악과 페이지 위치 기억에 더 유리할 것이다.

결론적으로, 선행연구 기반은 충분히 있어. 다만 "PDF 종류별로 Preview의 두 모드를 직접 비교했다"는 연구는 찾기 어렵고, 네 프로젝트의 contribution은 오히려 거기에 있어. **기존 scrolling vs paging 연구를 바탕으로, PDF 문서 유형별 사용성 차이를 실험적으로 검증한다**고 잡으면 HCI 프로젝트로 꽤 괜찮아.

[1]: https://link.springer.com/article/10.1007/s10639-025-13843-8 "Decoding digital reading: a network meta-analysis of comprehension across devices | Education and Information Technologies | Springer Nature Link"
[2]: https://www.researchgate.net/publication/254051819_Reading_text_on_a_smart_phone_Scrolling_vs_paging_Toward_designing_effective_electronic_manuals "Reading text on a smart phone: Scrolling vs. paging: Toward designing effective electronic manuals"
[3]: https://nikhitajoshi.ca/papers/scroll-vs-page.pdf "Is Pagination Better than Scrolling when Reading on a Phone?"
[4]: https://files.eric.ed.gov/fulltext/EJ944942.pdf "Microsoft Word - 10311.doc"
`),
      },
      {
        role: "user",
        content:
          "내가 하려는 건 PDF라기 보다는 ChatGPT같은 서비스에서 스크롤링으로 보여주는데 그것 말고 페이지 기반으로 UI를 바꾸면 어떨까 싶은 거야. 그러기 위해서 미리보기 같은 어플리케이션의 PDF를 보여주는 두 가지 모드에 대한 선행 연구가 있는지 궁금한 거고. 선행 연구들을 한 번 정리해줄래? 이때 선행 연구들은 연구가치가 높은 논문들이면 좋겠어. 그러니까 인터넷에 널려져 있는 그런 글 같은 게 아니라, 유명 대학이나 교수나, 회사에서 나온 결과 같은 것들이면 좋겠다는 거야.",
      },
      {
        role: "assistant",
        content: trim(`
응, 네가 하려는 방향은 꽤 연구 가치가 있어. 정확히 말하면 선행연구는 **"ChatGPT 같은 대화형 생성 AI 결과물을 페이지 기반으로 보여주면 좋은가?"**를 직접 다룬 것은 아직 많지 않을 가능성이 커. 대신 바로 연결 가능한 선행연구 축은 있어:

1. **전자문서에서 scrolling vs paging**
2. **종이 문서 vs 화면 문서**
3. **문서 내 위치 기억/spatial memory**
4. **웹/검색 결과에서 pagination vs infinite scroll**
5. **active reading, annotation, re-reading UI**

아래는 인터넷 글이 아니라 논문/학술기관/연구소 기반으로 묶은 정리야.

---

## 1. Dyson & Kipping — 화면 읽기에서 paging vs scrolling의 고전 연구

**Dyson, M. C., & Kipping, G. J. (1998). "The Effects of Line Length and Method of Movement on Patterns of Reading from Screen." Visible Language.**

이 연구는 화면에서 글을 읽을 때 **line length**와 **movement method**, 즉 paging vs scrolling이 읽기 패턴에 어떤 영향을 주는지 본 고전적인 연구야. 결과는 단순히 "paging이 무조건 낫다"는 식은 아니고, 줄 길이와 결합될 때 읽기 속도와 주관적 편안함이 달라질 수 있음을 보여줘. 긴 줄은 더 빨리 읽히는 경향이 있었고, 이해도에는 큰 차이가 없었으며, 사용자가 느끼는 "읽기 쉬움"이 실제 수행성과 꼭 일치하지 않는다는 점도 중요해. ([Journals@UC][1])

네 프로젝트에 연결하면, ChatGPT 답변을 페이지화할 때 단순히 "스크롤을 페이지로 바꾸자"가 아니라 **한 페이지에 들어가는 줄 길이, 문단 길이, 정보량, 다음 페이지로 넘어가는 단위**가 같이 설계되어야 한다는 근거로 쓸 수 있어.

---

## 2. Chaparro, Baker, Shaikh, Hull & Brady — 온라인 텍스트에서 paging vs scrolling

**Chaparro et al. (2004/2003 계열). "The Impact of Paging vs. Scrolling on Reading Online Text Passages."**

이 연구는 온라인 텍스트 passage를 읽을 때 paging과 scrolling을 비교한 HCI/사용성 연구야. 요약 결과로는 **paged document가 더 빠르게 읽힌 반면, 독해 이해도에서는 유의미한 차이가 없었다**고 보고돼. 이건 네 주제에 아주 직접적으로 연결돼. 왜냐하면 ChatGPT 답변도 결국 "온라인 텍스트 passage"이고, 사용자는 긴 답변을 읽거나 다시 찾아보거나 요약 구조를 파악해야 하니까. ([Semantic Scholar][2])

중요한 포인트는 "페이지 기반 UI가 이해도를 반드시 높인다"보다는 **읽기 속도, 조작 부담, 위치 파악, 다시 찾기 같은 다른 종속변수에서 효과가 날 수 있다**는 쪽이야. 그러니까 네 실험도 comprehension만 보면 차이가 안 나올 수 있고, 대신 **re-finding time, section recall, perceived structure, answer resumption time** 같은 걸 봐야 연구가 살아날 가능성이 높아.

---

## 3. Haverkamp, Latini, Bråten & Salmerón — scrolling vs paging, screen size, 통합적 이해

**Haverkamp et al. (2023). "Is it the size, the movement, or both? Investigating effects of screen size and text movement on processing, understanding, and motivation when students read informational text." Reading and Writing.**

이건 네 주제에 가장 강하게 연결할 수 있는 최근 연구 중 하나야. 노르웨이 대학생들이 informational text를 스마트폰/태블릿에서 scrolling 또는 paging으로 읽었고, 연구는 **통합적 이해, 전략적 되돌아가기(backtracking), 내재적 읽기 동기**를 봤어. 결과적으로 paging이 scrolling보다 essay score에서 더 나은 결과를 보였고, 높은 작업기억 능력이 scrolling의 부정적 효과를 어느 정도 보완할 수 있다는 식으로 해석돼. ([DNB][3])

ChatGPT에 연결하면 꽤 좋다. ChatGPT 답변은 단순 뉴스피드가 아니라, 사용자가 "설명 → 예시 → 결론"을 통합해서 이해해야 하는 경우가 많아. 그래서 **긴 설명형 답변, 공부용 답변, 코드 설명, 법철학/HCI 개념 정리** 같은 콘텐츠에서는 페이지 기반 UI가 통합적 이해와 되돌아보기를 도울 수 있다는 가설을 세울 수 있어.

---

## 4. Joshi et al. — 스마트폰에서 pagination이 항상 좋은 것은 아님

**Joshi et al. (2025). "Is Pagination Better than Scrolling when Reading on a Phone?" CHI EA / ACM.**

이 연구는 스마트폰에서 short story를 scrolling 또는 pagination으로 읽게 했는데, **읽기 이해도, 소요 시간, task workload에서 유의미한 차이를 찾지 못했다**고 보고해. 이건 네 연구에 반대 근거처럼 보이지만, 오히려 중요해. 왜냐하면 "모든 텍스트에서 페이지 기반이 더 좋다"는 식으로 주장하면 위험하고, **문서/답변의 성격과 사용 목적에 따라 효과가 달라질 수 있다**는 식으로 연구 질문을 세워야 한다는 근거가 되기 때문이야. ([ACM Digital Library][4])

즉, 네 프로젝트에서 "ChatGPT 답변을 페이지 기반으로 바꾸면 무조건 좋다"가 아니라, **짧은 답변에서는 차이가 없고, 긴 구조화 답변이나 학습용 답변에서 장점이 나타나는가?**로 잡는 게 더 안전해.

---

## 5. O'Hara & Sellen — 종이 문서가 강한 이유: annotation, navigation, spatial flexibility

**O'Hara, K., & Sellen, A. (1997). "A Comparison of Reading Paper and On-Line Documents." CHI 1997. Rank Xerox Research Centre.**

이건 매우 유명한 논문이야. 종이와 온라인 문서 읽기를 비교하면서, 종이의 강점이 단순한 "눈이 편하다"가 아니라 **annotation, quick navigation, spatial layout의 유연성**에 있다는 걸 보여줘. Microsoft Research에 올라와 있는 논문 요약에서도 종이가 주는 주요 이점으로 annotation, 빠른 navigation, spatial layout flexibility를 제시해. ([Microsoft][5])

네 아이디어와 연결하면, ChatGPT의 현재 스크롤형 UI는 정보가 계속 아래로 밀려나는 구조라서 사용자가 "이 설명이 어디쯤 있었지?"를 기억하기 어렵다. 반면 페이지 기반 UI는 답변을 **물리적/공간적 단위처럼 느끼게 만들 수 있고**, 여기에 하이라이트, 북마크, 페이지 썸네일, 목차를 붙이면 단순 pagination이 아니라 **active reading interface**가 될 수 있어.

---

## 6. O'Hara et al. — 문서 위치 기억과 spatial memory

**O'Hara et al. "Supporting Memory for Spatial Location while Reading from Small Displays." Microsoft Research.**

이 연구는 사람들이 종이 문서를 읽을 때 정보의 위치를 우연히 기억한다는 점에서 출발해. 예를 들어 "그 내용은 페이지 오른쪽 위쯤에 있었다"처럼 기억하는 거야. 연구는 작은 디스플레이에서 이런 **spatial location memory**를 어떻게 지원할 수 있는지 다뤄. ([Microsoft][6])

이건 ChatGPT UI에 매우 중요해. 지금 ChatGPT의 긴 답변은 위치가 "스크롤 거리"로만 존재해. 그런데 페이지 기반 UI는 "3페이지 중 2페이지, 왼쪽 중간, 표 바로 아래" 같은 식의 위치 단서를 만들 수 있어. 네 실험에서 **내용 위치 회상 정확도**나 **다시 찾는 시간**을 측정하면 이 연구 축과 잘 연결돼.

---

## 7. XLibris — 디지털 문서가 종이의 장점을 흡수하려는 연구

**Price, Schilit, & Golovchinsky (1998). "XLibris: The Active Reading Machine." CHI 1998. FX Palo Alto Laboratory / Xerox 계열 연구.**

XLibris는 디지털 환경에서 종이 읽기의 장점, 특히 annotation, note-taking, active reading을 살리려는 대표적인 시스템 연구야. 논문 설명에 따르면 XLibris는 종이 기반 읽기, 주석, 노트 작성의 장점과 컴퓨터의 유연성을 결합하려는 시스템으로 설계됐어. ([ACM Digital Library][7])

ChatGPT 페이지 기반 UI도 이 방향으로 확장할 수 있어. 단순히 답변을 "1페이지, 2페이지"로 자르는 게 아니라, 사용자가 각 페이지에 **질문 다시하기, 요약 접기, 하이라이트, 북마크, 이어 읽기**를 할 수 있게 만들면 "AI 응답을 위한 active reading interface"가 돼.

---

## 8. Higgins, Russell & Hoffmann — 시험 passage에서 paper / scrolling / paging 비교

**Higgins, Russell, & Hoffmann (2005). "Examining the Effect of Computer-Based Passage Presentation on Reading Test Performance." Journal of Technology, Learning, and Assessment. Boston College.**

이 연구는 4학년 학생 219명을 대상으로 읽기 시험 passage를 세 조건으로 비교했어: 종이, 컴퓨터 scrolling, 컴퓨터 paging. 연구 자체는 세 조건 간 읽기 이해 점수에 유의미한 차이는 없었다고 보고하지만, 컴퓨터 기술 수준이 낮은 학생에게는 scrolling이 부담이 될 수 있다는 논의가 있어. ([ejournals.bc.edu][8])

네 연구에서는 이걸 "페이지 기반 UI의 효과는 사용자 특성에 따라 다를 수 있다"는 근거로 쓸 수 있어. 예를 들어 긴 ChatGPT 답변을 자주 읽는 사람, 공부 목적으로 쓰는 사람, 모바일에서 쓰는 사람, 작업기억 부담이 높은 사람에게 효과가 다르게 나타날 수 있어.

---

## 9. Bernard et al. — 검색 결과에서 pagination vs scrolling

**Bernard, Baker, Chaparro, & Fernandez (2002). "Paging vs. Scrolling: Examining Ways to Present Search Results." Human Factors and Ergonomics Society Annual Meeting. Wichita State University SURL.**

이 연구는 search results를 몇 개씩 나눠 보여줄지, 한 페이지에 많이 보여줄지 비교했어. 결과적으로 **중간 정도의 paging/scrolling 조합이 가장 빠르고 선호도도 높았다**고 보고돼. 너무 짧게 페이지를 쪼개면 클릭이 많아지고, 너무 길게 한 화면에 다 넣으면 부담이 커진다는 해석이 가능해. ([Sage Journals][9])

ChatGPT에 적용하면, 답변을 너무 작은 카드 단위로 자르면 흐름이 끊기고, 너무 긴 무한 스크롤로 두면 위치감이 사라져. 그래서 네 설계는 **완전한 단일 페이지 전환**보다 "의미 단위 페이지", "섹션 기반 pagination", "페이지 + 미니 목차" 같은 중간 형태가 더 설득력 있을 수 있어.

---

## 10. Microsoft Research — mobile web search에서 pagination vs scrolling

**Microsoft Research (2016). "Pagination versus scrolling in mobile web search."**

이 연구는 모바일 검색 결과에서 pagination과 scrolling을 비교했고, pagination 사용자가 관련 문서를 더 잘 찾는 경향, relevant results에 더 오래 주의를 주는 경향, 더 빠르게 클릭하는 경향이 있었다고 요약돼. 또한 검색 속도 차이의 주요 원인 중 하나가 scroll 자체에 드는 시간이라고 설명해. ([Microsoft][10])

이건 ChatGPT의 "긴 답변에서 필요한 부분 찾기"와 연결할 수 있어. 사용자가 ChatGPT 답변 전체를 읽는 것이 아니라 특정 코드, 특정 정의, 특정 예시를 다시 찾는 경우라면, 페이지 기반 UI가 **탐색과 재접근**을 도울 가능성이 있어.

---

## 11. Mangen, Walgermo & Brønnick — 선형 텍스트에서 종이 vs 화면

**Mangen, Walgermo, & Brønnick (2013). "Reading linear texts on paper versus computer screen: Effects on reading comprehension." International Journal of Educational Research.**

이 연구는 PDF 문서를 컴퓨터 화면에서 읽는 조건과 종이로 읽는 조건을 비교했고, 종이로 읽은 학생들이 독해 테스트에서 더 높은 점수를 보였다고 보고돼. 이 논문은 화면 읽기 자체의 한계를 보여주는 대표 연구로 많이 인용돼. ([Facultad de Educación UDD][11])

네 프로젝트에 직접적으로는 "종이 vs 화면"이지만, 간접적으로는 "화면에서도 종이의 장점, 즉 페이지 단위 구조와 공간적 단서를 얼마나 회복할 수 있는가?"라는 질문을 만들 수 있어.

---

## 12. Peras et al. — digital vs paper reading systematic review

**Peras et al. (2023). "Digital versus Paper Reading: A Systematic Literature Review."**

이 리뷰 논문은 전자 읽기와 종이 읽기 연구들을 넓게 정리해. 네 논문/프로젝트의 literature review에서 배경 연구로 쓰기 좋아. 특히 개별 연구가 결과가 엇갈릴 수 있다는 점, 디지털 읽기의 효과가 텍스트 길이, 장르, 과제, 기기, 사용자 특성에 따라 달라질 수 있다는 식으로 정리할 때 유용해. ([PMC][12])

---

# 네 프로젝트에 맞게 선행연구를 묶으면 이렇게 됨

## 연구 배경 논리

현재 ChatGPT 같은 LLM 서비스는 대부분 긴 응답을 **continuous scroll** 형태로 보여준다. 이 방식은 빠르게 이어 읽고 전체 답변을 내려보는 데는 편하지만, 긴 설명형 답변에서는 사용자가 정보의 위치를 기억하거나, 이전 섹션으로 돌아가거나, 답변 구조를 파악하는 데 어려움을 겪을 수 있다. 기존 전자문서 연구에서는 paging이 scrolling보다 통합적 이해, 공간적 위치 기억, 되돌아가기 전략에서 유리할 수 있음을 보인 연구들이 있으며, 반대로 짧은 텍스트나 단순 독해에서는 두 방식 간 차이가 크지 않다는 연구도 있다. ([Springer][13])

따라서 네 연구는 단순히 "페이지가 더 좋은가?"가 아니라:

> **LLM 응답의 길이와 사용 목적에 따라, 페이지 기반 UI가 스크롤 기반 UI보다 이해, 재탐색, 위치 기억, 주관적 부담 측면에서 더 나은가?**

로 잡는 게 좋아.

---

# 선행연구 기반으로 세울 수 있는 가설

**H1. 긴 설명형 ChatGPT 응답에서는 페이지 기반 UI가 스크롤 기반 UI보다 정보 위치 회상 정확도를 높일 것이다.**

근거: 종이/문서 읽기에서 spatial location memory가 중요하고, 페이지 구조가 위치 단서를 제공한다는 연구 축. ([Microsoft][6])

**H2. 학습용 또는 개념 설명형 응답에서는 페이지 기반 UI가 사용자의 재탐색 시간을 줄일 것이다.**

근거: paging이 strategic backtracking과 통합적 이해에 유리할 수 있다는 Haverkamp et al. 연구. ([Springer][13])

**H3. 짧은 응답에서는 스크롤 UI와 페이지 UI 사이에 유의미한 차이가 없을 것이다.**

근거: 스마트폰 short story 읽기에서 pagination과 scrolling 간 이해도, 시간, workload 차이가 없었다는 최근 ACM 연구. ([ACM Digital Library][4])

**H4. 페이지 기반 UI는 긴 응답의 구조감과 다시 찾기 편의성은 높이지만, 흐름이 끊긴다는 주관적 불편함을 만들 수 있다.**

근거: search result 연구에서 너무 많은 paging은 클릭 부담을 만들고, 중간 형태가 더 선호될 수 있다는 결과. ([Sage Journals][9])

---

# Literature Review에서 쓸 수 있는 분류

| 연구 축 | 대표 논문 | 네 프로젝트와의 연결 |
| --- | --- | --- |
| 화면 읽기에서 scrolling vs paging | Dyson & Kipping; Chaparro et al. | 긴 온라인 텍스트를 어떻게 움직이며 읽는가 |
| 화면 크기와 movement 방식 | Haverkamp et al. | 긴 설명형 답변에서 paging의 장점 가능성 |
| 종이 vs 화면 | O'Hara & Sellen; Mangen et al. | 페이지 구조, annotation, spatial navigation의 중요성 |
| 위치 기억 | O'Hara et al. | ChatGPT 답변의 "어디 있었는지" 기억 문제 |
| active reading | XLibris | LLM 응답을 읽기/주석/재탐색 가능한 문서로 보는 관점 |
| search/browsing UI | Bernard et al.; Microsoft Research | 필요한 정보를 다시 찾는 과제에서 pagination 가능성 |
| 최신 반례 | Joshi et al. | 짧은 텍스트에서는 차이가 없을 수 있음 |

---

# 결론적으로

네 아이디어는 선행연구와 꽤 잘 연결돼. 다만 "미리보기 앱의 PDF 단일 페이지 vs 연속 스크롤"을 직접 비교한 고품질 논문은 많지 않고, 더 탄탄한 방향은 이렇게 잡는 거야:

> 기존 연구는 전자문서, 온라인 텍스트, 검색 결과, 종이-화면 비교에서 scrolling과 paging의 차이를 다뤄왔다. 그러나 ChatGPT 같은 LLM 응답은 일반 웹페이지도 아니고 전통적 PDF도 아니다. 긴 생성형 답변은 문서처럼 읽히면서도 대화처럼 이어지는 특수한 형태이기 때문에, 페이지 기반 UI가 이해, 재탐색, 위치 기억, 인지적 부담에 어떤 영향을 주는지 검증할 필요가 있다.

이렇게 쓰면 "선행연구가 있는데, 아직 ChatGPT/LLM 응답 UI에는 적용이 덜 된 gap이 있다"는 구조가 돼서 HCI 프로젝트로 설득력이 생겨.

[1]: https://journals.uc.edu/index.php/vl/article/view/5671?utm_source=chatgpt.com "The Effects of Line Length and Method of Movement on ..."
[2]: https://www.semanticscholar.org/paper/The-Impact-of-Paging-vs.-Scrolling-on-Reading-Text-Chaparro-Baker/535a87a6697b6c83730acd3ddd0867a4c15e92a0?utm_source=chatgpt.com "The Impact of Paging vs. Scrolling on Reading Online Text ..."
[3]: https://d-nb.info/1274809029/34?utm_source=chatgpt.com "Is it the size, the movement, or both? Investigating effects ..."
[4]: https://dl.acm.org/doi/10.1145/3706599.3720178?utm_source=chatgpt.com "Is Pagination Better than Scrolling when Reading on a ..."
[5]: https://www.microsoft.com/en-us/research/wp-content/uploads/2016/08/reading-paper-and-online-97-.pdf?utm_source=chatgpt.com "A Comparison of Reading Paper and On-Line Documents"
[6]: https://www.microsoft.com/en-us/research/wp-content/uploads/2016/08/supporting-memory-99.pdf?utm_source=chatgpt.com "Supporting Memory for Spatial Location while Reading ..."
[7]: https://dl.acm.org/doi/pdf/10.1145/286498.286510?utm_source=chatgpt.com "XLibris: the active reading machine"
[8]: https://ejournals.bc.edu/index.php/jtla/article/view/1657?utm_source=chatgpt.com "Examining the Effect of Computer-Based Passage ..."
[9]: https://journals.sagepub.com/doi/abs/10.1177/154193120204601412?utm_source=chatgpt.com "Paging VS. Scrolling: Examining Ways to Present Search ..."
[10]: https://www.microsoft.com/en-us/research/publication/pagination-versus-scrolling-in-mobile-web-search/?utm_source=chatgpt.com "Pagination versus scrolling in mobile web search"
[11]: https://educacion.udd.cl/files/2017/05/MI_MAngen-et-al-2012-Reading-linear-texts-on-paper-versus-computer-screen-effects-on-reading.pdf?utm_source=chatgpt.com "Reading linear texts on paper versus computer screen"
[12]: https://pmc.ncbi.nlm.nih.gov/articles/PMC10606230/?utm_source=chatgpt.com "Digital versus Paper Reading: A Systematic Literature Review ..."
[13]: https://link.springer.com/article/10.1007/s11145-022-10328-9?utm_source=chatgpt.com "Is it the size, the movement, or both? Investigating effects of ..."
`),
      },
      {
        role: "user",
        content:
          "그런데 내가 하려는 부분과 관련된 연구가 현재 없어? 실제로 나와 같은 질문을 던진 논문이 있는지 찾아봐줘.",
      },
      {
        role: "assistant",
        content: trim(`
찾아본 결론부터 말하면:

**네 질문과 완전히 같은 논문은 아직 거의 없거나, 적어도 주류 HCI/LLM UI 연구에서는 뚜렷하게 자리 잡은 논문을 찾기 어렵다.**
즉, **"ChatGPT 같은 LLM 서비스의 긴 응답/대화를 현재의 continuous scrolling 대신 page-based UI로 바꾸면 이해, 재탐색, 위치 기억, 인지부하가 어떻게 달라지는가?"**를 정면으로 실험한 고품질 논문은 아직 명확히 보이지 않아.

대신 **아주 가까운 연구들은 이미 나오고 있어.** 차이는 이거야:

* 기존 연구들은 "스크롤 vs 페이지"를 직접 비교하기보다는,
* **긴 LLM 대화가 선형 스크롤 구조라서 생기는 문제**
* **긴 응답이 너무 장황하고 구조가 부족한 문제**
* **이전 응답을 다시 찾기 어려운 문제**
* **ChatGPT식 대화 UI를 그래프, 트리, 목표 추적, 동적 GUI로 바꾸는 문제**

를 다루고 있어.

그래서 네 아이디어는 **완전히 없는 황무지라기보다는, 인접 연구는 있는데 "pagination/page-based LLM response UI"라는 구체적 질문은 아직 비어 있는 gap**에 가까워.

---

## 1. 가장 가까운 연구: Branchat — 긴 LLM 대화를 트리 구조로 재방문하기

가장 직접적으로 가까운 건 2026 CHI EA에 나온 **Branchat: A Tree-Structured Interface for Efficient Revisitation in Long-Horizon LLM Conversations**야. 이 논문은 "LLM의 선형 채팅 인터페이스가 복잡한 multi-turn 작업에서 context 관리와 revisitation을 어렵게 만든다"는 문제의식에서 출발해, 긴 대화를 트리 구조로 조직하는 인터페이스를 제안해. ([ACM Digital Library][1])

이건 네 아이디어와 매우 가까워. 다만 차이가 있어. Branchat은 **페이지 기반 읽기 UI**라기보다는, 긴 대화를 **분기/트리 구조로 재방문하기 쉽게 만드는 UI**야. 그러니까 "스크롤을 페이지로 바꾸자"가 아니라 "선형 채팅을 트리형 대화 구조로 바꾸자"에 가까워.

그래도 네 연구 배경에서 아주 중요하게 쓸 수 있어.
왜냐하면 이 논문 자체가 **기존 LLM chat UI의 linear structure가 문제**라고 보고 있기 때문이야. 네가 하려는 연구는 그 문제에 대해 "트리"가 아니라 **page-based segmentation**이라는 다른 해결책을 제안하는 셈이 돼.

---

## 2. Graphologue — ChatGPT 응답은 길고 구조가 부족해서 탐색이 어렵다

**Graphologue: Exploring Large Language Model Responses with Interactive Diagrams**도 매우 중요해. UIST 2023 논문이고, UCSD HCI 쪽 연구야. 이 연구는 ChatGPT를 사용해 정보를 탐색할 때 사용자가 겪는 문제를 분석하고, LLM 응답을 interactive diagram으로 탐색하게 만드는 시스템을 제안해. 논문에서 참가자들은 ChatGPT 답변이 너무 길고, 정보가 한꺼번에 던져져서 압도감을 느끼며, visual hierarchy가 부족해서 많은 텍스트를 탐색하기 어렵다고 말했어. 또한 이전 응답에서 관련 정보를 찾기 위해 "많이 스크롤해야 했다"는 문제도 보고돼. ([인간-컴퓨터 상호작용 연구소][2])

이 논문은 네 연구의 문제 정의에 거의 바로 연결돼.

너의 문제의식:

> ChatGPT 같은 서비스는 긴 답변을 계속 스크롤로 보여주는데, 이게 읽기와 재탐색에 좋은가?

Graphologue의 문제의식:

> ChatGPT 응답은 길고 구조가 부족하며, 사용자가 원하는 정보를 다시 찾고 이해하기 어렵다.

다만 Graphologue는 해결책으로 **pagination**을 쓰지 않고, **interactive diagram / structured exploration**을 사용해. 그래서 네 연구는 Graphologue의 문제의식을 이어받되, 해결책을 "페이지 기반 UI"로 바꾸는 연구라고 볼 수 있어.

---

## 3. OnGoal — 긴 대화에서 목표를 잃지 않도록 시각화하는 연구

**OnGoal: Tracking and Visualizing Conversational Goals in Long-Horizon LLM Interactions**도 관련성이 높아. 이 연구는 LLM과의 긴 대화에서 사용자가 목표를 추적하기 어려워지는 문제를 다루고, 대화 목표의 진행 상태를 inline explanation과 side visualization으로 보여주는 인터페이스를 제안해. 특히 관련 설명에서는 글쓰기나 information foraging 과제에서 대화가 길어질수록 "ever-growing chat log" 때문에 mental fatigue가 생긴다는 점을 언급해. ([ACM Digital Library][3])

이 논문도 네 주제와 비슷하지만, 핵심은 pagination이 아니야.
여기서는 긴 대화의 문제를 **목표 추적/진행도 시각화**로 해결하려고 해.

네 연구는 이렇게 차별화할 수 있어:

> OnGoal은 긴 LLM 대화에서 목표 추적을 지원한다. 그러나 긴 응답 자체의 읽기 방식, 특히 continuous scroll과 page-based presentation의 차이는 직접 비교하지 않는다.

이 문장이 literature gap으로 좋아.

---

## 4. Generative Interfaces for Language Models — 전통적 chat UI를 넘어서는 흐름

2026년 arXiv에 올라온 **Generative Interfaces for Language Models**는 전통적 conversational UI와 생성형/동적 UI를 비교하는 흐름에 속해. 이 논문은 traditional chat interface를 baseline으로 두고, GenUI가 기능적·상호작용적·감정적 평가 차원에서 더 선호되는 결과를 보고해. 표에서는 ConvUI, Instructed UI, GenUI를 비교하고, GenUI가 여러 평가 차원에서 우세하게 나타났다고 정리돼. ([arXiv][4])

이 연구는 네 질문과 직접적으로 같지는 않지만, 큰 흐름에서는 중요해.
최근 연구는 점점 **"LLM 인터페이스가 꼭 채팅창이어야 하는가?"**라는 질문으로 가고 있어.

네 질문은 그 안에서 더 구체적인 하위 질문이야:

> LLM 응답을 계속 이어지는 채팅 스크롤로 보여주는 대신, 문서처럼 페이지 단위로 나누어 보여주면 어떤 효과가 있는가?

즉, 네 프로젝트는 Generative UI 전체를 다루는 큰 연구보다 범위가 작지만, 훨씬 실험적으로 검증하기 좋은 주제야.

---

## 5. ExploreLLM / Beyond ChatBots — LLM 응답을 구조화된 사고 공간으로 바꾸는 연구

**Beyond ChatBots: ExploreLLM for Structured Thoughts and Personalized Model Responses**는 LLM을 단순 채팅으로 쓰는 것을 넘어서, 사용자가 여러 선택지와 추천을 탐색하고 구조화된 사고를 할 수 있도록 돕는 인터페이스를 제안해. 검색 결과 요약에 따르면 ExploreLLM은 사용자가 thoughts를 구조화하고, options를 탐색하고, choices와 recommendations 사이를 navigate할 수 있게 한다고 설명돼. ([ACM Digital Library][5])

이것도 네 연구와 인접해.
하지만 여기서도 핵심은 **페이지 기반 읽기**가 아니라 **구조화된 exploration**이야.

그래서 네가 이렇게 쓸 수 있어:

> Prior work has explored graph-, tree-, and goal-based alternatives to linear LLM chat interfaces, but comparatively little work has examined a simpler document-inspired alternative: paginating LLM responses into page-like units.

이 문장 되게 좋아.

---

## 6. IntentFlow — LLM 출력 패널에 pagination이 등장하지만, 네 질문과는 다름

흥미로운 관련 사례로 **IntentFlow**가 있어. 이 연구는 사용자의 intent를 더 잘 전달하도록 돕는 인터페이스인데, Output Panel 아래에 pagination system이 있고, 사용자가 변경을 하면 새 output과 link가 새 page로 생성되어 이전 output을 다시 볼 수 있게 해. ([arXiv][6])

하지만 이건 네가 말하는 pagination과 다르다.

네가 말하는 pagination:

> 하나의 긴 ChatGPT 응답 또는 긴 대화 내용을 페이지 단위로 읽게 만드는 것.

IntentFlow의 pagination:

> 여러 버전의 output을 페이지처럼 넘겨 보게 하는 것.

그래서 관련은 있지만, 직접 선행연구로 쓰기에는 "부분적 관련" 정도야.

---

## 7. Cooperative Memory Paging — 이름은 paging이지만 사용자 UI가 아님

2026년에 **Cooperative Memory Paging with Keyword Bookmarks for Long-Horizon LLM Conversations**라는 연구도 나와. 이 논문은 LLM 대화가 context window를 넘어갈 때 오래된 내용을 evict하고, keyword bookmark와 recall tool로 회수하는 방식을 제안해. ([arXiv][7])

하지만 이건 네 주제와 헷갈리면 안 돼.
여기서 paging은 **사용자 인터페이스의 페이지 넘김**이 아니라, **LLM memory/context management** 쪽의 paging이야.

즉, 네 literature review에는 넣을 수는 있지만, 중심 선행연구는 아니야.

---

## 8. "대화 길이" 자체를 다룬 연구는 있음

**How Does Conversation Length Impact User's Satisfaction?**는 LLM-powered chatbot에서 대화 길이가 사용자 만족도에 어떤 영향을 주는지 본 HCI 연구야. 참가자들은 GPT-4 기반 Slack 챗봇과 0, 3, 5, 7 turns 조건에서 대화했고, 연구는 대화 길이에 따른 품질 차이가 극적으로 크지는 않지만 사용자 반응은 혼합적이었다고 보고해. ([arXiv][8])

이 논문은 UI 형태보다는 **conversation length**의 효과를 다루지만, 네 연구에서 중요한 배경이 돼. 왜냐하면 네 문제는 결국 **긴 LLM 응답/긴 대화가 사용자의 읽기와 탐색 경험을 어떻게 바꾸는가**와 관련이 있기 때문이야.

---

# 그래서 "나와 같은 질문을 던진 논문이 있냐?"에 대한 답

내가 찾은 범위에서는, **정확히 같은 질문을 던진 논문은 아직 명확하게 보이지 않아.**

정확히 같은 질문이란 이런 거야:

> In LLM-based chat interfaces such as ChatGPT, does a page-based response presentation improve reading comprehension, revisitation, spatial memory, and cognitive load compared to continuous scrolling?

이 형태로 **scrolling vs page-based LLM response UI**를 직접 비교한 논문은 찾지 못했어.

하지만 아주 가까운 연구 흐름은 이미 있음:

| 연구 | 네 주제와의 관련성 | 차이점 |
| --- | --- | --- |
| Branchat | 긴 LLM 대화의 선형 구조와 revisitation 문제를 다룸 | 페이지 기반이 아니라 트리 구조 |
| Graphologue | ChatGPT 응답이 길고 구조 부족하며 스크롤 탐색이 힘들다는 문제 제기 | 해결책이 pagination이 아니라 diagram |
| OnGoal | 긴 LLM 대화에서 목표 추적과 인지부하 문제를 다룸 | 읽기 모드 비교가 아니라 목표 시각화 |
| Generative Interfaces for LMs | 전통적 chat UI를 넘어서는 GenUI 비교 | pagination이 핵심이 아님 |
| ExploreLLM | LLM 응답을 구조화된 탐색 공간으로 바꿈 | 페이지 기반 읽기 실험은 아님 |
| IntentFlow | output panel에 pagination이 있음 | 긴 응답 읽기용 pagination은 아님 |
| Conversation Length 연구 | 긴 대화가 사용자 경험에 미치는 영향 | UI presentation 방식 비교는 아님 |

---

# 이게 네 프로젝트에 좋은 이유

오히려 이건 네 프로젝트에 꽤 좋은 신호야.

완전히 선행연구가 없으면 위험하지만, 지금은 **문제의식은 선행연구가 충분히 뒷받침하고 있고, 구체적 해결 방식은 아직 비어 있는 상태**야.

너의 연구 gap은 이렇게 잡으면 돼:

> Prior work has shown that linear LLM chat interfaces often make long responses and long-horizon conversations difficult to navigate, revisit, and organize. Researchers have proposed diagrams, tree structures, goal visualizations, and dynamic GUIs as alternatives. However, little work has directly examined a simpler and document-inspired design: presenting LLM responses in page-based units rather than continuous scrolling.

한국어로 쓰면:

> 기존 연구들은 LLM 채팅 인터페이스의 선형 스크롤 구조가 긴 응답과 긴 대화의 탐색, 재방문, 구조 파악을 어렵게 만든다는 점을 보여주었다. 이에 대한 해결책으로 그래프, 트리, 목표 시각화, 동적 GUI 등이 제안되었지만, ChatGPT식 긴 응답을 연속 스크롤이 아니라 페이지 기반 단위로 제시했을 때의 효과를 직접 비교한 연구는 아직 부족하다.

---

# 네 연구 질문은 이렇게 잡으면 제일 좋음

**RQ1.** ChatGPT-style long responses에서 page-based UI는 continuous scrolling UI보다 사용자의 정보 재탐색 시간을 줄이는가?

**RQ2.** Page-based UI는 사용자의 위치 기억, 즉 "그 정보가 어디쯤 있었는지"에 대한 기억을 향상시키는가?

**RQ3.** Page-based UI는 긴 응답의 구조 파악과 주관적 이해도를 높이는가?

**RQ4.** Page-based UI는 읽기 흐름을 끊는 부작용을 만드는가?

이렇게 잡으면 기존 연구들과 연결도 되고, 네 contribution도 분명해져.

결론적으로, **너랑 완전히 같은 질문은 아직 빈틈이 있어 보이고, 그 빈틈이 바로 연구 가치가 될 수 있어.**

[1]: https://dl.acm.org/doi/10.1145/3772363.3798792?utm_source=chatgpt.com "A Tree-Structured Interface for Efficient Revisitation in Long ..."
[2]: https://hci.ucsd.edu/papers/graphologue.pdf "Graphologue: Exploring Large Language Model Responses with Interactive Diagrams"
[3]: https://dl.acm.org/doi/full/10.1145/3746059.3747746?utm_source=chatgpt.com "OnGoal: Tracking and Visualizing Conversational Goals in ..."
[4]: https://arxiv.org/html/2508.19227v3 "Generative Interfaces for Language Models"
[5]: https://dl.acm.org/doi/10.1145/3613905.3651093?utm_source=chatgpt.com "Beyond ChatBots: ExploreLLM for Structured Thoughts and ..."
[6]: https://arxiv.org/html/2507.22134v2?utm_source=chatgpt.com "IntentFlow: Interactive Support for Communicating Intent ..."
[7]: https://arxiv.org/html/2604.12376v1?utm_source=chatgpt.com "Cooperative Memory Paging with Keyword Bookmarks for ..."
[8]: https://arxiv.org/abs/2404.17025?utm_source=chatgpt.com "How Does Conversation Length Impact User's Satisfaction? A Case Study of Length-Controlled Conversations with LLM-Powered Chatbots"
`),
      },
      {
        role: "user",
        content: "좋아 구현을 구체적으로 어떻게 하고, 유저스터디를 어떻게 하면 좋을지 이야기해줘.",
      },
      {
        role: "assistant",
        content: trim(`
좋아. 네 프로젝트는 이렇게 잡으면 좋아.

> **ChatGPT처럼 긴 답변을 생성하는 서비스에서, 기존의 연속 스크롤 UI와 페이지 기반 UI가 읽기 이해, 정보 재탐색, 위치 기억, 인지부하에 어떤 차이를 만드는지 비교한다.**

핵심은 **진짜 ChatGPT를 새로 만드는 것**이 아니라, ChatGPT식 긴 응답을 보여주는 **프로토타입 리더 UI**를 만들고 비교하는 거야.

---

# 1. 구현 목표

## 서비스 컨셉

사용자가 ChatGPT에게 질문한 뒤 긴 답변을 받았다고 가정한다.
같은 답변을 두 가지 방식으로 보여준다.

### Condition A: 기존 ChatGPT식 연속 스크롤 UI

* 하나의 긴 답변이 위에서 아래로 이어짐
* 사용자는 마우스 휠/트랙패드로 계속 스크롤
* 현재 ChatGPT와 비슷한 방식
* 문단, 제목, 리스트, 코드블록, 표 등은 그대로 유지

### Condition B: 페이지 기반 UI

* 긴 답변을 여러 페이지로 나눔
* 한 화면에 한 페이지씩 보여줌
* 사용자는 Next / Previous 버튼, 키보드 방향키, 또는 페이지 인디케이터로 이동
* 예: Page 2 of 6
* 페이지마다 일정한 정보량 또는 의미 단위가 들어감

---

# 2. 구현 방식

## 추천 기술 스택

너는 이미 React/Vite 쪽에 익숙하니까 이렇게 하면 충분해.

* **Vite + React + TypeScript**
* Tailwind CSS
* Zustand 또는 React state
* JSON 파일로 실험용 ChatGPT 응답 저장
* 실제 OpenAI API 연결은 안 해도 됨

중요한 건 LLM 기능이 아니라 **presentation mode의 차이**니까, 답변은 미리 준비된 고정 텍스트를 쓰는 게 좋아. 그래야 모든 참가자가 같은 조건에서 실험할 수 있어.

---

# 3. 프로토타입 화면 구성

## 공통 화면

두 조건 모두 같은 질문과 같은 답변을 보여줘야 해.

예:

\`\`\`text
Prompt:
Explain the differences between utilitarianism, Kantian ethics, and virtue ethics with examples.
\`\`\`

또는 HCI 과제에 맞게:

\`\`\`text
Prompt:
Explain the differences between direct manipulation, command line interfaces, menus, and natural language interfaces in HCI.
\`\`\`

화면 구성은 이렇게.

\`\`\`text
------------------------------------------------
Question
"Explain the difference between ..."

[Answer area]

------------------------------------------------
\`\`\`

조건 A에서는 Answer area가 긴 스크롤 영역이고,
조건 B에서는 Answer area가 페이지 단위 카드가 돼.

---

# 4. Condition A: Scroll UI 구현

이건 기존 ChatGPT와 비슷하게 만들면 돼.

## 기능

* 답변 전체가 하나의 긴 문서처럼 이어짐
* 브라우저 전체 또는 답변 영역 내부에서 스크롤
* 제목, 소제목, 리스트, 표, 코드블록 유지
* 오른쪽에 현재 스크롤 위치 표시 가능하지만, 너무 강한 보조장치는 넣지 않는 게 좋음

## 예시 구조

\`\`\`tsx
function ScrollView({ content }) {
  return (
    <div className="h-[720px] overflow-y-auto px-8 py-6">
      <ArticleContent content={content} />
    </div>
  );
}
\`\`\`

---

# 5. Condition B: Page UI 구현

페이지 기반 UI가 핵심이야.

## 기본 기능

* 답변을 여러 페이지로 나눔
* 한 번에 한 페이지 표시
* Previous, Next 버튼
* 키보드 좌우 방향키 지원
* 하단에 Page 2 / 6
* 페이지 목록 또는 미니 목차는 처음에는 넣지 않는 걸 추천

왜냐하면 처음부터 목차, 썸네일, 검색 같은 기능을 넣으면
차이가 "페이지 때문인지, 추가 기능 때문인지" 구분하기 어려워져.

## 예시 구조

\`\`\`tsx
function PageView({ pages }) {
  const [pageIndex, setPageIndex] = useState(0);

  return (
    <div className="h-[720px] flex flex-col">
      <div className="flex-1 px-8 py-6 overflow-hidden">
        <ArticleContent content={pages[pageIndex]} />
      </div>

      <div className="flex justify-between items-center border-t px-6 py-3">
        <button disabled={pageIndex === 0} onClick={() => setPageIndex(pageIndex - 1)}>
          Previous
        </button>

        <span>
          Page {pageIndex + 1} / {pages.length}
        </span>

        <button disabled={pageIndex === pages.length - 1} onClick={() => setPageIndex(pageIndex + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
\`\`\`

---

# 6. 페이지를 어떻게 나눌 것인가?

이게 제일 중요해.

페이지 기반 UI의 설계 방식에 따라 연구 결과가 많이 달라질 수 있어.

## 방법 1: 글자 수 기준 페이지 나누기

예:

* 한 페이지당 700~900 words
* 또는 3500~4500 characters

장점은 구현이 쉬워.
단점은 문단 중간에서 끊길 수 있고, 의미 단위가 깨질 수 있어.

## 방법 2: 의미 단위 기준 페이지 나누기

예:

* Page 1: 전체 개요
* Page 2: 개념 A 설명
* Page 3: 개념 B 설명
* Page 4: 비교 표
* Page 5: 예시
* Page 6: 요약

장점은 훨씬 자연스럽고, 실제 제품으로도 더 설득력 있어.
단점은 실험자가 직접 페이지 구성을 해야 해서 노동이 들어가.

## 추천: 의미 단위 기반 페이지

네 프로젝트에서는 **의미 단위 기반 페이지**가 더 좋아.

왜냐하면 ChatGPT 답변은 단순 텍스트가 아니라 보통 구조화된 설명이야.
페이지 기반 UI의 장점도 "기계적으로 자르는 것"이 아니라, **답변을 소화 가능한 정보 단위로 나누는 것**에서 나와야 해.

다만 공정성을 위해 Scroll UI에서도 같은 제목과 섹션 구조는 유지해야 해.
즉, Page UI만 더 잘 정리된 텍스트를 보여주면 안 돼.

---

# 7. 구현할 조건은 몇 개가 좋을까?

가장 깔끔한 건 2조건이야.

## 최소 실험 조건

### A. Scroll-based ChatGPT UI

기존 방식.

### B. Page-based ChatGPT UI

같은 답변을 페이지 단위로 나누어 표시.

이렇게만 해도 충분히 연구 가능해.

---

## 더 연구다운 3조건 버전

시간이 되면 3조건으로 가도 좋아.

### A. Scroll UI

기존 ChatGPT식 연속 스크롤.

### B. Page UI

한 번에 한 페이지씩 보여줌.

### C. Sectioned Scroll UI

스크롤은 유지하지만, 답변을 카드/섹션 단위로 나누고 오른쪽에 미니 목차를 제공.

이 3조건은 꽤 좋아. 왜냐하면 페이지 기반 UI의 효과가 진짜 "페이지 넘김" 때문인지, 아니면 단순히 "구조화" 때문인지 비교할 수 있거든.

하지만 수업 프로젝트라면 너무 커질 수 있어.
그래서 나는 **2조건으로 시작하고**, 여유 있으면 3조건으로 확장하는 걸 추천해.

---

# 8. 유저스터디 목적

## Study Goal

이 연구의 목적은 ChatGPT식 긴 답변을 읽을 때, 기존의 연속 스크롤 UI와 페이지 기반 UI가 사용자의 읽기 경험과 정보 재탐색 능력에 어떤 영향을 미치는지 비교하는 것이다.

특히 다음 네 가지를 본다.

1. **Comprehension**
   내용을 얼마나 잘 이해했는가?

2. **Re-finding performance**
   답변 안에서 특정 정보를 얼마나 빨리 다시 찾는가?

3. **Spatial memory / location memory**
   특정 정보가 답변의 어디쯤 있었는지 기억하는가?

4. **Subjective workload and preference**
   어느 방식이 덜 피곤하고, 더 구조적으로 느껴지고, 다시 쓰고 싶은가?

---

# 9. 연구 질문

## RQ1

페이지 기반 UI는 연속 스크롤 UI보다 긴 ChatGPT 응답에서 정보 재탐색 시간을 줄이는가?

## RQ2

페이지 기반 UI는 사용자가 답변 내 정보의 위치를 더 잘 기억하도록 돕는가?

## RQ3

페이지 기반 UI는 긴 설명형 답변의 구조 파악과 이해도를 높이는가?

## RQ4

페이지 기반 UI는 읽기 흐름을 끊는 불편함을 유발하는가?

---

# 10. 가설

## H1

긴 설명형 답변에서 Page UI는 Scroll UI보다 정보 재탐색 시간이 짧을 것이다.

## H2

Page UI 사용자는 Scroll UI 사용자보다 특정 정보의 위치를 더 정확하게 기억할 것이다.

## H3

Page UI 사용자는 답변의 구조를 더 명확하게 인식할 것이다.

## H4

Page UI는 Scroll UI보다 읽기 흐름이 끊긴다고 느낄 수 있다.

이 H4가 중요해.
페이지 UI의 단점도 같이 본다는 점에서 연구가 더 균형 잡혀 보여.

---

# 11. 참가자 수

수업 프로젝트 기준으로는 이렇게 잡으면 적당해.

## 추천 참가자 수

**12명~20명**

최소 12명은 있으면 좋아.
가능하면 16명 이상이면 더 안정적이야.

## 왜 12~20명인가?

이 연구는 대규모 통계 검정보다는 HCI 수업 프로젝트용 비교 실험에 가까워.
각 참가자가 두 조건을 모두 경험하는 **within-subject design**을 쓰면, 12~20명으로도 차이를 관찰할 수 있어.

---

# 12. 실험 설계

## 추천: Within-subject design

각 참가자가 두 UI를 모두 사용한다.

즉, 한 사람이:

* 한 번은 Scroll UI로 긴 답변을 읽고
* 다른 한 번은 Page UI로 다른 긴 답변을 읽음

이 방식이 좋은 이유는 사람마다 읽기 속도, 영어 실력, 집중력 차이가 있기 때문이야.
같은 사람이 두 조건을 모두 경험하면 개인차를 줄일 수 있어.

---

# 13. 순서 효과 방지

조건 순서는 반드시 counterbalancing 해야 해.

예:

| Group | Task 1 | Task 2 |
| --- | --- | --- |
| Group A | Scroll UI + Text 1 | Page UI + Text 2 |
| Group B | Page UI + Text 1 | Scroll UI + Text 2 |

이렇게 하면 특정 UI가 항상 먼저 나오거나, 특정 텍스트가 항상 특정 UI와 묶이는 문제를 줄일 수 있어.

더 정확히 하려면 Latin square를 쓰면 좋아.

---

# 14. 사용할 텍스트 / ChatGPT 답변 종류

텍스트는 **ChatGPT가 실제로 생성할 법한 긴 설명형 답변**이어야 해.

추천은 2개 또는 4개 주제를 준비하는 것.

## 조건

* 길이: 약 1200~1800 words
* 섹션 5~7개
* 표 1개 포함 가능
* 예시 포함
* 내용 난이도는 대학생이 이해 가능한 수준
* 참가자들이 너무 잘 아는 주제는 피하기

## 추천 주제

### Text A: HCI 개념 설명

예:

> Explain Norman's Seven Stages of Action and how they apply to touchscreen interface design.

### Text B: 윤리학 개념 설명

예:

> Compare utilitarianism, Kantian ethics, and virtue ethics using a self-driving car example.

### Text C: 항공 관련은 비추천

네가 aviation에 익숙하다고 항공 주제를 넣고 싶을 수 있는데, 참가자마다 배경지식 차이가 커질 수 있어.
그러면 UI 차이보다 사전지식 차이가 더 크게 나올 수 있어.

### Text D: 너무 쉬운 주제도 비추천

예를 들어 "how to make coffee" 같은 건 너무 쉬워서 UI 차이가 잘 안 나올 수 있어.

---

# 15. 실험 절차

한 참가자당 약 25~35분 정도면 가능해.

## Step 1. 동의 및 배경 설문

약 3분.

물어볼 것:

* 나이대
* 전공
* ChatGPT 사용 빈도
* 긴 ChatGPT 답변을 읽는 빈도
* 영어/한국어 읽기 편안함
* 평소 긴 글을 스크롤로 읽는 게 편한지
* 전자책/PDF 페이지 모드 사용 경험

---

## Step 2. 연습 과제

약 2분.

참가자에게 짧은 샘플 답변을 보여주고 UI 조작을 익히게 해.

* Scroll UI에서는 스크롤
* Page UI에서는 Next/Previous, 방향키

연습 텍스트는 본 실험과 다른 주제를 써야 해.

---

## Step 3. Task 1

참가자는 첫 번째 UI 조건으로 첫 번째 긴 답변을 읽는다.

### 읽기 지시문

\`\`\`text
Please read the following ChatGPT-style answer carefully.
After reading, you will answer comprehension questions and then find specific information from the answer.
You may navigate naturally while reading.
\`\`\`

읽는 시간은 제한을 둘 수도 있고 안 둘 수도 있어.

추천은 **최대 6분 제한**이야.
너무 자유롭게 두면 참가자별 시간 차이가 너무 커져.

---

## Step 4. 이해도 질문

읽은 직후 답변.

예:

* 객관식 4문항
* 단답형 2문항

총 6문항 정도.

측정:

* 정답 수
* 답변 시간

---

## Step 5. 위치 기억 질문

이게 네 프로젝트에서 매우 중요해.

예:

\`\`\`text
The answer mentioned "feedback" as an important concept.
Where was this information located?
\`\`\`

답변 방식:

* Page UI: 몇 페이지였는지 고르게 함
* Scroll UI: 전체 답변을 5구간으로 나눈 그림에서 선택하게 함
  예: top / upper-middle / middle / lower-middle / bottom

또는 더 간단하게:

\`\`\`text
Was this information near the beginning, middle, or end of the answer?
\`\`\`

하지만 3구간은 너무 쉬워.
추천은 **5구간**이야.

---

## Step 6. Re-finding task

참가자에게 다시 답변을 보게 하고, 특정 정보를 찾으라고 시킨다.

예:

\`\`\`text
Find the part where the answer explains the difference between feedback and feedforward.
\`\`\`

또는

\`\`\`text
Find the example involving a touchscreen error.
\`\`\`

측정:

* 찾는 데 걸린 시간
* 정확히 찾았는지 여부
* 잘못 이동한 횟수
* Page UI에서는 page transition 횟수
* Scroll UI에서는 scroll distance 또는 스크롤 이벤트 수

이게 가장 중요한 성능 지표가 될 가능성이 높아.

---

## Step 7. 조건별 설문

각 UI를 쓴 직후 간단한 설문.

7점 Likert scale로:

1. 이 UI는 답변의 구조를 파악하기 쉬웠다.
2. 이 UI는 필요한 정보를 다시 찾기 쉬웠다.
3. 이 UI는 읽는 흐름을 유지하기 쉬웠다.
4. 이 UI는 긴 답변을 읽을 때 피로감이 적었다.
5. 이 UI는 답변의 위치를 기억하는 데 도움이 되었다.
6. 이 UI를 실제 ChatGPT에서 사용하고 싶다.

추가로 NASA-TLX의 짧은 버전을 써도 돼.

---

## Step 8. Task 2

다른 UI와 다른 텍스트로 같은 절차를 반복.

---

## Step 9. 최종 비교 인터뷰

마지막에 5분 정도 물어봐.

질문 예시:

1. 긴 ChatGPT 답변을 읽을 때 어느 UI가 더 좋았나요?
2. 정보를 다시 찾을 때 어느 UI가 더 편했나요?
3. 페이지 방식이 답변 구조를 이해하는 데 도움이 되었나요?
4. 페이지 방식에서 불편했던 점은 무엇인가요?
5. 실제 ChatGPT에 이 기능이 있다면 언제 사용할 것 같나요?
6. 짧은 답변에서도 페이지 모드를 쓸 것 같나요, 아니면 긴 답변에서만 쓸 것 같나요?

이 인터뷰가 결과 해석에 되게 중요해.

---

# 16. 측정 지표 정리

## Quantitative Metrics

| 측정 항목 | 의미 |
| --- | --- |
| Reading time | 처음 읽는 데 걸린 시간 |
| Comprehension score | 내용 이해도 |
| Re-finding time | 특정 정보를 다시 찾는 데 걸린 시간 |
| Re-finding accuracy | 정확한 위치를 찾았는지 |
| Location memory accuracy | 정보 위치를 기억하는 정도 |
| Navigation actions | 스크롤량, 페이지 이동 횟수 |
| Subjective workload | 사용자가 느낀 부담 |
| Preference score | 실제 사용 의향 |

---

## Qualitative Data

인터뷰에서 볼 것:

* 페이지 방식이 "정리된 느낌"을 주는지
* 스크롤 방식이 "흐름이 자연스럽다"고 느껴지는지
* 페이지 전환이 귀찮은지
* 페이지 단위가 너무 짧거나 긴지
* 실제 ChatGPT에서 언제 켜고 싶은지
* "공부용 답변"과 "간단한 질문 답변"에서 선호가 달라지는지

---

# 17. 구현 시 로그로 저장하면 좋은 것

가능하면 자동 로그를 남겨.

## Scroll UI 로그

* 총 읽기 시간
* 스크롤 이벤트 수
* 최대 스크롤 위치
* re-finding task 중 스크롤 거리
* 사용자가 정답 버튼을 누른 시점

## Page UI 로그

* 총 읽기 시간
* 페이지 이동 횟수
* 각 페이지 체류 시간
* re-finding task 중 방문한 페이지 순서
* 정답 버튼을 누른 시점

이 정도만 해도 결과 분석이 훨씬 좋아져.

---

# 18. 실험 결과 예상

아마 결과는 이렇게 나올 가능성이 높아.

## 예상 결과 1

Comprehension score는 큰 차이가 없을 수 있음.

왜냐하면 선행연구에서도 단순 이해도는 차이가 안 나는 경우가 많았어.

## 예상 결과 2

Re-finding time은 Page UI가 더 좋을 가능성이 있음.

특히 참가자가 "그 내용이 3페이지쯤에 있었다"라고 기억하면 빨리 찾을 수 있어.

## 예상 결과 3

Location memory는 Page UI가 더 좋을 가능성이 큼.

이건 네 연구에서 가장 강한 결과가 나올 수 있는 부분이야.

## 예상 결과 4

Reading flow는 Scroll UI가 더 좋게 평가될 수 있음.

스크롤은 자연스럽고 끊김이 적으니까.

## 예상 결과 5

Preference는 과제에 따라 갈릴 수 있음.

* 처음부터 끝까지 읽기: Scroll UI 선호
* 공부/복습/다시 찾기: Page UI 선호
* 긴 답변: Page UI 선호
* 짧은 답변: Scroll UI 선호

이런 식의 nuanced result가 나오면 오히려 연구적으로 좋아.

---

# 19. 네 프로젝트의 핵심 차별점

이 프로젝트를 잘 보이게 하려면 이렇게 말하면 돼.

기존 ChatGPT UI는 대화의 흐름을 유지하는 데는 좋지만, 긴 답변이 많아질수록 답변이 문서처럼 소비된다. 사용자는 설명을 읽고, 기억하고, 다시 찾고, 공부해야 한다. 그러나 현재의 연속 스크롤 방식은 긴 답변의 구조와 위치를 파악하는 데 한계가 있을 수 있다. 본 프로젝트는 ChatGPT식 긴 응답을 페이지 기반으로 제시하는 대안 UI를 구현하고, 이것이 정보 재탐색, 위치 기억, 이해도, 주관적 부담에 미치는 영향을 비교한다.

---

# 20. 최종 추천 실험 설계

가장 현실적이고 깔끔한 버전은 이거야.

## 조건

* A: Scroll UI
* B: Page UI

## 참가자

* 16명
* 대학생 또는 ChatGPT 사용 경험자

## 설계

* Within-subject
* Counterbalanced order

## 자료

* ChatGPT-style long answer 2개
* 각 1200~1500 words
* 5~6개 섹션
* 같은 난이도

## 과제

각 조건마다:

1. 긴 답변 읽기
2. 이해도 질문 6개
3. 위치 기억 질문 4개
4. 정보 다시 찾기 과제 3개
5. 조건별 설문

마지막:

6. 선호도 비교 인터뷰

## 주요 종속변수

* Re-finding time
* Location memory accuracy
* Comprehension score
* Subjective structure clarity
* Flow interruption
* Overall preference

---

# 21. 제목 후보

프로젝트 제목은 이런 식으로 잡으면 좋아.

## 영어 제목

**From Scroll to Pages: Evaluating Page-Based Presentation for Long LLM Responses**

또는

**Rethinking ChatGPT's Scrolling Interface: A Page-Based UI for Reading and Revisiting Long AI Responses**

또는

**Do Long AI Responses Need Pages? Comparing Continuous Scrolling and Page-Based Interfaces for LLM Outputs**

## 한국어 제목

**긴 LLM 응답을 위한 페이지 기반 인터페이스의 사용성 평가**

또는

**ChatGPT식 긴 응답에서 연속 스크롤과 페이지 기반 UI의 비교 연구**

또는

**스크롤을 넘어 페이지로: 긴 생성형 AI 응답의 읽기 및 재탐색 인터페이스 연구**

---

내가 보기엔 이 프로젝트는 꽤 괜찮아.
특히 네가 예전에 생각했던 "긴 글 재진입"이나 "읽기 흔적 UI"보다 더 현재적이고, ChatGPT라는 익숙한 서비스 맥락이 있어서 설명하기도 좋아. 핵심은 **페이지 UI가 이해도를 높인다**로 좁히기보다, **긴 답변을 다시 찾고 구조적으로 기억하는 데 도움이 되는가**로 잡는 거야.
`),
      },
    ],
};
