// Motion 애니메이션 기능 묶음. App에서 나중에 불러온다(동적 import).
// [결정] 기능 묶음(domMax)을 따로 떼어 내면 첫 화면을 그리는 JS가 작아진다. 애니메이션은 불러온 뒤부터 동작한다.
//        domMax는 말 이동(layoutId)에 필요하다. (작업 07 D-11)
import { domMax } from "motion/react";

export default domMax;
