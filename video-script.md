# Kịch bản video (~5 phút) · MalTu

- **Lời nói:** tiếng Hàn, câu ngắn, đọc chậm.
- Mọi câu đều kể **quyết định của mình**: mình phát hiện gì, mình chọn gì, vì sao. AI chỉ là công cụ.
- **🎥** = cái chiếu lên màn hình lúc nói câu đó.
- **`[ ]`:** chỗ tự điền. Không có thì xoá câu đó, đừng bịa.
- ⚠️ **Không mở** trang API key hay Secrets của AI Studio.

Ảnh có sẵn (đã gửi kèm): A, B = danh sách từ bỏ sót · C = AI vẫn gợi ý "진짜 짜증나네" · E = FAQ hai cột bị lệch (không bắt buộc).

---

## 1. 문제 정의 (0:00 ~ 0:30)

🎥 Mặt bạn hoặc trang MalTu trống ở chế độ 한국어.

> 안녕하세요. YCS1003 프로젝트 C, 2024106121 응우옌 응옥 린입니다.
> 저는 한국에서 공부하는 외국인입니다. 교수님, 사장님, 집주인에게 메시지를 보낼 때, 문법은 맞아도 말투 때문에 무례하게 들릴까 봐 늘 걱정했습니다.
> [실제 경험 한 줄]
> 특히 화가 났을 때 쓴 메시지는 더 위험합니다. 그래서 화난 메시지나 외국어 초안을, 받는 사람에 맞는 자연스러운 한국어로 바꿔 주는 MalTu를 만들었습니다.

---

## 2. 접근 방법과 사용 도구 (0:30 ~ 1:30)

🎥 GitHub `versions/` (v1 → v6) → DEVLOG cuộn nhanh.

> 말투는 텍스트 문제라서, 이미지 분류 노트북 대신 LLM API로 웹 앱을 만들기로 했습니다.
> 저는 처음부터 완성본을 만들지 않기로 정했습니다. 일부러 "정중하게 바꿔 줘" 한 줄만 있는 v1을 만들고, 직접 테스트해서 문제를 찾고 고치는 방식으로 진행했습니다. 모든 과정은 DEVLOG에 기록했습니다.

🎥 (không cần ảnh, nói tiếp)

> 처음에는 Netlify에 올렸지만 설정 문제로 시간을 너무 많이 써서, Google AI Studio로 옮기기로 결정했습니다.
> 코딩에는 Claude와 AI Studio의 Gemini를 썼습니다. 하지만 AI가 만든 결과를 그대로 쓰지 않고, 제가 직접 써 보고 이상한 점을 찾아서 고치게 했습니다.

---

## 3. 시연 (1:30 ~ 3:00)

🎥 **Quay màn hình thật**, giao diện 한국어, dùng khoảng 3-4 lượt AI. Zoom trình duyệt 110-125% cho chữ dễ đọc.

**① 🎥 Kéo xuống phần 예시 → bấm thẻ 6번 "밀린 월급, 비자로 겁주는 사장님"**
🎥 Câu tự điền vào ô nhập, 받는 사람 tự chọn 사장님. Chỉ chuột vào gợi ý cách nói (높임말) hiện dưới nút người nhận.
> 외국인 근로자가 월급을 못 받았는데 사장님이 비자로 겁주는 상황입니다.
> 받는 사람을 고르면 어떤 말투를 써야 하는지 먼저 보여 줍니다.

**🎥 Bấm nút "한국어로 다듬기" → chờ kết quả**
🎥 Chỉ chuột lần lượt: dòng trên cùng (말투 · 입력 언어) → 3 bản 부드럽게 / 기본 / 짧게.
> 버튼 하나로 세 가지 버전이 나옵니다. 부드럽게, 기본, 짧게입니다.
> 단어만 바꾸는 게 아니라 한국 사람이 쓰는 순서로 다시 씁니다. 날짜나 이름처럼 제가 쓰지 않은 정보는 지어내지 않고 ○○로 비워 둡니다.

**🎥 Chỉ chuột vào dòng "의미" dưới một bản, rồi dòng "그대로 둔 내용" ở cuối**
> 각 버전 아래에는 뜻이 있어서, 한국어를 잘 몰라도 무슨 말인지 확인할 수 있습니다. 금액이나 기간 같은 핵심 정보는 그대로 둡니다.

**🎥 Bấm mở dropdown "이렇게 바꿨어요"**
🎥 Chỉ vào dòng chữ đỏ gạch → chữ xanh (신고 → 진정), rồi dòng 💡 ở cuối.
> 무엇을 왜 바꿨는지는 여기서 볼 수 있습니다. 임금 체불에서는 "신고"보다 "진정"이 맞는 말이라는 것도 알려 줍니다.
> 마지막 팁에서는 1345 같은 상담 번호를 예시로 알려 줍니다. 결과를 약속하지는 않습니다.
(Nếu kết quả thật không có 1345 hay 진정 thì bỏ câu đó, nói đúng cái đang hiện trên màn hình.)

**② 🎥 Chỉ chuột vào phần tô vàng (thường ở bản 부드럽게) + dòng chữ cam bên dưới → bấm "노란 부분 빼고 복사"**
> 노란색은 제가 쓰지 않았는데 AI가 제안한 부분입니다. 사실이 아니면 빼고 복사할 수 있습니다.
(Nếu lần này không có phần vàng thì bỏ đoạn này, dùng ảnh chụp lần khác.)

**③ 🎥 Xoá ô nhập → gõ `그 여자애랑 왜 둘이 밥 먹었어? 폰 보여줘` → chọn 연인 → bấm "한국어로 다듬기"**
> 친구와 연인에게는 카카오톡처럼 자연스럽게 씁니다.
> "폰 보여줘" 같은 통제하는 말은 정중하게 바꿔 주지 않고, 감정을 솔직하게 말하는 방법을 제안합니다.

**④ 🎥 Bấm lại "한국어로 다듬기" (không sửa gì) → chỉ vào nhãn xám "같은 내용이라 AI를 다시 쓰지 않고 보여 드려요"**
> 같은 문장을 다시 누르면 AI를 쓰지 않아서 무료 사용량을 아낍니다.

**(Tuỳ chọn, nếu còn thời gian) 🎥 Gõ 1 câu tiếng Việt → chọn 교수님 → bấm**
🎥 Chỉ vào "입력: 베트남어".
> 한국어가 아니어도 됩니다. 베트남어로 써도 한국어로 바꿔 줍니다.

---

## 4. 시행착오와 AI 활용 과정 (3:00 ~ 4:00)

**🎥 Bấm logo "MalTu" 5 lần (AI Studio không có thanh địa chỉ để gõ `?dev=1`) → chọn "Simple Prompt" → gõ `팀장님 왜 또 주말에 일 시켜요?` → "Simple Prompt로 실행하기". Sau đó chọn "Guided Studio", cùng câu, bấm.**
🎥 Cách dễ hơn: chụp sẵn 2 kết quả, ghép cạnh nhau (trái: Simple Prompt, phải: Guided).
> v1처럼 한 줄 명령만 보내 보면, 마크다운 기호가 그대로 나오고 제가 하지도 않은 사과를 넣었습니다. 그래서 받는 사람을 고르고, 없는 사과나 약속은 넣지 않는 규칙을 만들었습니다.
> [점수를 매겼다면: 10개 문장 평균 v1 ○점 → v5 ○점]
(Quay xong bấm logo 5 lần nữa để tắt dev mode.)

**🎥 Ảnh A rồi B**
> 처음에는 AI 없이 단어 목록으로 욕설을 찾는 기능도 만들었습니다. 그런데 제가 테스트해 보니 "자쯩" 같은 오타는 놓치고, 목록을 늘리면 "시발점" 같은 정상 단어까지 잡을 것 같았습니다. 그래서 v5에서는 빼기로 결정했습니다.

**🎥 Ảnh C**
> AI에게 고칠 부분을 물었더니, 친구에게 보낼 문장인데도 "진짜 짜증나네"처럼 여전히 감정적인 표현을 제안했습니다. 이걸 보고 규칙을 고쳤습니다.

**🎥 Quay lại kết quả ví dụ 6 ở phần 3: chỉ vào phần tô vàng**
> 저는 결과가 단어만 바뀌는 게 아니라 한국 사람처럼 말투와 흐름까지 바뀌어야 한다고 생각했습니다.
> 처음 받은 세 버전은 길이만 다르고 거의 같아서, 접근 방식이 다르게 바꾸도록 했습니다.
> 그런데 더 자연스럽게 쓰게 하니, AI가 예시를 만들면서 "배송 중 파손은 판매자 책임"이라는 법이나 사용자가 말하지 않은 할 일을 덧붙이려고 했습니다.
> 그래서 사용자가 말하지 않은 내용은 넣지 않게 하고, AI가 제안한 부분은 노란색으로 표시하게 했습니다.

**🎥 GitHub: mở `versions/maltu-v5/server.ts`, cuộn tới phần quy tắc (`buildGuidedPrompt`) hoặc mục v5 trong DEVLOG**
> 또 버튼이 두 개일 때는 한 번 쓰는 데 사용량이 두 번 들어서, 한 번에 설명과 세 버전을 받도록 바꿨습니다.

---

## 5. 배운 점과 한계 (4:00 ~ 5:00)

**🎥 DEVLOG trên GitHub cuộn chậm**
> 배운 점은 세 가지입니다.
> 첫째, AI가 만든 결과는 완성돼 보여도 직접 써 봐야 문제가 보입니다. 이번 프로젝트의 문제는 대부분 제가 직접 테스트하면서 찾았습니다.
> 둘째, AI가 자연스럽게 쓸수록 없는 내용을 더 지어냅니다. 그래서 규칙과 확인 장치가 필요했습니다.
> 셋째, 무엇을 하지 않을지 정하는 것도 제 판단이었습니다. 연인의 휴대폰을 보자는 말은 정중하게 만들어 주지 않기로 했고, 제가 확인할 수 없는 중국어나 일본어 화면은 넣지 않았습니다.

**🎥 Trang MalTu → FAQ, mở câu "법적 문제"**
> 한계도 있습니다. 무료 Gemini는 하루 사용량이 정해져 있고, 사용자가 많으면 오류가 납니다. AI의 한국어가 항상 완벽하다고 보장할 수 없고, 법률 문제는 메시지 작성만 도울 뿐 상담이 아닙니다.
> [한국인 친구에게 확인받았다면: ○○가 ○○를 고쳐 주었습니다.]
> 다음에는 실제 사용자 의견을 더 모아서 개선하고 싶습니다. 감사합니다.

---

## Phần mô tả video YouTube (bắt buộc: ghi nguồn)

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

※ 법률 상담이 아닙니다. 메시지는 Google Gemini로 전송되니 개인 정보는 넣지 마세요.
```

---

## Trước khi quay

- [ ] Code trong AI Studio đã khớp bản v5 trên GitHub. Có thể xoá 2 file thừa không dùng nữa: `src/components/ToneCheckSection.tsx`, `src/data/ToneRules.tsx` (không xoá cũng không sao).
- [ ] Chạy thử 1 lần, để giao diện ở 한국어.
- [ ] Free Gemini ~20 lượt/ngày/model: tập trước ít thôi, để dành lượt cho lúc quay.
- [ ] Chạy trước 3 câu demo. Câu nào AI làm sai thì chụp lại, thêm vào phần 4.
- [ ] Chụp sẵn kết quả v1 (Simple Prompt) và v5 cùng một câu.
- [ ] Điền hoặc xoá các chỗ `[ ]`.
- [ ] Tải lên YouTube ở chế độ **일부 공개 (Unlisted)**, dán phần mô tả.
