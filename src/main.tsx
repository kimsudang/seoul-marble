// 앱 시작점. index.html의 <div id="root">에 React 화면을 붙인다.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/global.css";
import App from "./App";

const rootElement = document.getElementById("root");

// [주의] index.html에서 root 요소를 지우거나 id를 바꾸면 여기서 멈춘다.
//        조용히 넘어가지 않고 원인을 바로 알 수 있도록 에러를 던진다. (AGENTS.md 에러 처리)
if (rootElement === null) {
  throw new Error('index.html에서 id="root" 요소를 찾을 수 없습니다.');
}

// StrictMode: 개발 중에만 일부 동작을 두 번 실행해, 부작용이 있는 코드를 일찍 찾아준다. 배포 빌드에는 영향 없음.
createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
