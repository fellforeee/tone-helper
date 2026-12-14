# Kịch bản video (~5 phút) · MalTu (bản cuối, v5 một nút)

- **Lời nói:** tiếng Hàn, câu ngắn, đọc chậm. Mỗi phần có thời lượng gợi ý theo hướng dẫn của thầy.
- **[Màn hình]:** mô tả bằng tiếng Việt, là thứ cần chiếu lên trong lúc nói.
- **`[ ]`:** chỗ bạn tự điền (trải nghiệm thật, điểm thật). Không có thì bỏ câu đó, đừng bịa.
- ⚠️ **Không mở** trang API key, Secrets của AI Studio, hay bất cứ chỗ nào hiện key.

---

## 1. 문제 정의 (0:00 ~ 0:30)

**[Màn hình]** Trang MalTu ở chế độ 한국어.

> 안녕하세요. YCS1003 프로젝트 C, 2024106121 응우옌 응옥 린입니다.
> 한국에 사는 외국인 유학생과 근로자는 문법이 맞아도 말투 때문에 무례하게 들리는 메시지를 보내기 쉽습니다.
> 특히 교수님, 사장님, 집주인에게 화가 난 상태로 쓰면 더 그렇습니다.
> 저도 [실제 경험 한 줄. 예: 교수님께 너무 직설적으로 메시지를 보낸 적이 있습니다].
> 그래서 화난 말이나 어떤 언어로 쓴 초안이든, 받는 사람에 맞는 자연스러운 한국어로 바꿔 주는 MalTu를 만들었습니다.

---

## 2. 접근 방법과 사용 도구 (0:30 ~ 1:30)

**[Màn hình]** Trang GitHub `versions/` (v1 → v6), rồi DEVLOG cuộn nhanh.

> 말투는 이미지가 아니라 텍스트 문제라서, 수업 노트북 대신 LLM API를 쓰는 웹 앱을 골랐습니다.
> Google AI Studio와 Gemini API로 앱을 만들고, 코딩에는 Claude와 AI Studio의 Gemini 에이전트를 썼습니다.
>
> 처음부터 완성본을 만들지 않고, 일부러 "정중하게 바꿔 줘" 한 줄짜리 v1부터 시작했습니다.
> 테스트해서 문제를 찾고, 고치고, 다시 테스트하면서 v5까지 왔고, 모든 과정은 DEVLOG에 기록했습니다.
> 비교를 위해 AI를 쓰지 않는 단어 목록 버전 v6도 만들었습니다.

---

## 3. 시연 (1:30 ~ 3:00)

**[Màn hình]** Quay màn hình thật. Tổng cộng chỉ tốn khoảng 4–5 lượt AI.

**① Ví dụ nợ lương (예시 6번)** → 받는 사람 **상사** → bấm **한국어로 다듬기**.
> 버튼 하나만 누르면 세 가지 버전이 나옵니다. 부드럽게, 기본, 짧게입니다.
> 단어만 바꾸는 게 아니라, 한국 사람이 쓰는 순서로 다시 씁니다. 상황, 사실, 요청 순서입니다.
> 금액이나 날짜처럼 AI가 모르는 정보는 지어내지 않고 ○○로 비워 둡니다.

Mở dropdown **이렇게 바꿨어요**:
> 무엇을 왜 바꿨는지도 볼 수 있습니다. "신고"는 임금 체불에서는 "진정"이 맞는 말이라고 알려 줍니다.
> 다만 법률 상담은 아니라서, 도움받을 수 있는 기관은 예시로만 보여 줍니다.

**② Phần tô vàng** (dùng kết quả nào có 🟨, thường là bản 부드럽게):
> 노란색은 제가 쓰지 않은 내용을 AI가 제안한 부분입니다. 맞지 않으면 "노란 부분 빼고 복사"를 누르면 됩니다.

**③ Người yêu: `그 여자애랑 왜 둘이 밥 먹었어? 폰 보여줘`** → 받는 사람 **연인**.
> 친구와 연인에게는 카카오톡처럼 자연스럽게 씁니다.
> 그리고 "폰 보여줘" 같은 통제하는 말은 정중하게 바꿔 주지 않고, 감정을 솔직하게 말하는 방법을 제안합니다.

**④ Bấm lại đúng câu vừa chạy** → hiện dòng "같은 내용이라 AI를 다시 쓰지 않고 보여 드려요".
> 같은 문장을 다시 누르면 AI를 다시 쓰지 않아서 무료 사용량을 아낍니다.

**⑤ (nếu còn thời gian)** Bấm **EN / 한국어**, mở FAQ.

---

## 4. 시행착오와 AI 활용 과정 (3:00 ~ 4:00)

**[Màn hình]** Ảnh trước/sau. Gợi ý: kết quả v1 (`**`, "죄송하지만") so với v5 trên cùng một câu (bật `?dev=1` → Simple Prompt), ảnh lỗi 429, ảnh 3 bản quá giống nhau, ảnh danh sách từ bỏ sót "자쯩".

> v1은 한국어는 자연스러웠지만, 마크다운 기호가 보이고 제가 하지 않은 사과까지 넣었습니다.
> [점수를 매겼다면: 같은 10개 문장에서 평균 v1 ○점 → v5 ○점]
>
> 중간에 방향도 여러 번 바꿨습니다.
> 단어 목록으로 욕설을 찾아 보니 "자쯩" 같은 오타는 놓치고 "시발점" 같은 정상 단어는 잡아서, v5에서는 빼고 AI에 맡겼습니다.
> 버튼이 두 개일 때는 한 번에 사용량이 두 번 들어서, 한 번의 요청으로 설명과 세 버전을 모두 받도록 바꿨습니다.
>
> AI의 실수도 찾아서 고쳤습니다.
> 첫째, 세 가지 버전이 길이만 다르고 거의 같았습니다. 그래서 접근 방식이 다르게 바꿨습니다.
> 둘째, 더 자연스럽게 쓰게 하니 AI가 "계약서에 있는 횟수"나 "견적"처럼 제가 말하지 않은 내용을 지어냈습니다. 그래서 그런 부분은 노란색으로 표시하게 했습니다.
> 셋째, 오류가 났을 때 Claude는 서버가 꺼졌다고 했지만, 진짜 원인은 AI Studio 프록시가 오류를 HTML로 바꾸는 것이었습니다.
> 넷째, Gemini가 만든 화면에 "메시지는 절대 저장되지 않는다"고 쓰여 있었지만, 실제로는 Google로 전송되기 때문에 고쳤습니다.

---

## 5. 배운 점과 한계 (4:00 ~ 5:00)

**[Màn hình]** DEVLOG trên GitHub cuộn chậm, hoặc ảnh so sánh v5 (AI) với v6 (단어 목록) trên cùng một câu.

> 배운 점은 세 가지입니다.
> 첫째, AI가 확신해도 틀릴 수 있어서 결과를 직접 확인해야 합니다.
> 둘째, AI가 더 자연스럽게 쓸수록 없는 내용을 더 많이 지어낼 수 있습니다. 그래서 규칙과 확인 장치가 필요합니다.
> 셋째, 기능을 많이 만드는 것보다 무엇을 하면 안 되는지 정하는 것이 더 중요했습니다. 예를 들어 연인의 휴대폰을 보자는 말은 정중하게 만들어 주지 않기로 했습니다.
>
> 한계도 있습니다.
> 무료 Gemini는 하루 사용량이 정해져 있고, 사용자가 많으면 오류가 납니다.
> AI가 쓴 한국어가 항상 자연스럽다고 보장할 수 없어서, [한국인 친구에게 확인받은 내용 / 없으면 이 줄 빼기].
> 법률 문제는 메시지 작성만 도울 뿐 상담은 아니고, 메시지가 Google로 전송되기 때문에 개인 정보는 넣지 않도록 안내합니다.
>
> 다음에는 더 많은 실제 사용자 의견을 받아서 개선하고 싶습니다. 감사합니다.

---

## Phần mô tả video YouTube (bắt buộc theo hướng dẫn: ghi nguồn)

```text
YCS1003 인공지능의 이해와 활용 · 프로젝트 C (사회문제해결)
MalTu: 외국인을 위한 메시지 말투 변환기
NGUYEN NGOC LINH (2024106121)

코드와 개발 기록(DEVLOG): https://github.com/fellforeee/tone-helper

사용한 도구 및 출처
- Google Gemini API, Google AI Studio (앱 실행, 문장 변환)
- Claude (Anthropic), AI Studio Gemini 에이전트 (코딩 도움)
- React, Vite, Tailwind CSS, Express (오픈소스, MIT 라이선스)
- 참고 논문: "Profane or Not: Improving Korean Profane Detection using Deep Learning" (koreascience.or.kr)
[2runo/Curse-detection-data를 테스트에 썼다면: - 테스트 문장 일부: github.com/2runo/Curse-detection-data (MIT)]

※ 법률 상담이 아닙니다. 메시지는 Google Gemini로 전송되니 개인 정보는 넣지 마세요.
```

---

## Trước khi quay

- [ ] Thay file mới nhất vào AI Studio, mở web thử 1 lần.
- [ ] **Chạy thử 3 câu demo trước** (nợ lương, câu có tô vàng, 폰 보여줘). Câu nào AI làm sai thì chụp lại: đó là bằng chứng cho phần 4.
- [ ] Gemini báo hết lượt hay quá tải thì đợi, đừng bấm liên tục. Hôm nào chạy ổn thì **quay demo luôn**.
- [ ] Chuẩn bị ảnh: kết quả v1, lỗi 429, 3 bản giống nhau, danh sách từ bỏ sót, so sánh v5/v6.
- [ ] Điền hoặc xoá các chỗ `[ ]`.
- [ ] Tải lên YouTube ở chế độ **일부 공개 (Unlisted)**, dán phần mô tả ở trên.
