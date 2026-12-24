import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // [결정] GitHub Pages는 https://kimsudang.github.io/seoul-marble/ 처럼 레포 이름 하위 경로로 열린다.
  //        base를 맞춰야 빌드된 JS·CSS 경로가 깨지지 않는다. (docs/plan/01-프로젝트-기본-설정.md D-3)
  // [주의] 레포 이름을 바꾸면 이 값도 함께 바꿔야 한다.
  base: "/seoul-marble/",
  plugins: [react()],
  test: {
    // [결정] 테스트 파일은 대상 파일 바로 옆에 둔다. (예: board.ts 옆 board.test.ts, D-2)
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
});
