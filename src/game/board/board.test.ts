import { describe, expect, it } from "vitest";
import { BOARD, BOARD_SIZE, tierForDistrictRank } from "./board";
import { isProperty, type Cell, type DistrictCell } from "./cellTypes";
import { calculateToll, DISTRICT_COUNT_BY_TIER } from "./economy";

function kindAt(index: number): Cell["kind"] {
  return BOARD[index].kind;
}

function nameAt(index: number): string {
  return BOARD[index].name;
}

const districts = BOARD.filter(
  (cell): cell is DistrictCell => cell.kind === "district",
);

describe("판 구성", () => {
  it("칸이 정확히 40개다", () => {
    expect(BOARD).toHaveLength(BOARD_SIZE);
    expect(BOARD_SIZE).toBe(40);
  });

  it("모서리 0·10·20·30은 시작·무인도·발전기금·자유여행이다", () => {
    expect(kindAt(0)).toBe("start");
    expect(kindAt(10)).toBe("desertIsland");
    expect(kindAt(20)).toBe("developmentFund");
    expect(kindAt(30)).toBe("freeTravel");
  });

  it("탈것은 5·15·25·35번에 따릉이·지하철·한강버스·무인자율주행택시 순서로 있다", () => {
    expect([5, 15, 25, 35].map(kindAt)).toEqual([
      "vehicle",
      "vehicle",
      "vehicle",
      "vehicle",
    ]);
    expect([5, 15, 25, 35].map(nameAt)).toEqual([
      "따릉이",
      "지하철",
      "한강버스",
      "무인자율주행택시",
    ]);
  });

  it("랜드마크는 9·19·29·39번에 경복궁·광화문광장·서울타워·롯데월드타워 순서로 있다", () => {
    expect([9, 19, 29, 39].map(kindAt)).toEqual([
      "landmark",
      "landmark",
      "landmark",
      "landmark",
    ]);
    expect([9, 19, 29, 39].map(nameAt)).toEqual([
      "경복궁",
      "광화문광장",
      "서울타워",
      "롯데월드타워",
    ]);
  });

  it("카드는 7·27번, 발전기금 납부칸은 17번에 있다", () => {
    expect(kindAt(7)).toBe("card");
    expect(kindAt(27)).toBe("card");
    expect(kindAt(17)).toBe("fundPayment");
    expect(BOARD.filter((cell) => cell.kind === "card")).toHaveLength(2);
  });

  it("칸 종류별 개수가 결정사항과 같다 (자치구 25, 탈것 4, 랜드마크 4)", () => {
    expect(districts).toHaveLength(25);
    expect(BOARD.filter((cell) => cell.kind === "vehicle")).toHaveLength(4);
    expect(BOARD.filter((cell) => cell.kind === "landmark")).toHaveLength(4);
  });
});

describe("자치구", () => {
  it("서울 25개 구가 겹치지 않고 모두 들어 있다", () => {
    const names = districts.map((cell) => cell.name).sort();
    const seoulDistricts = [
      "강남구",
      "강동구",
      "강북구",
      "강서구",
      "관악구",
      "광진구",
      "구로구",
      "금천구",
      "노원구",
      "도봉구",
      "동대문구",
      "동작구",
      "마포구",
      "서대문구",
      "서초구",
      "성동구",
      "성북구",
      "송파구",
      "양천구",
      "영등포구",
      "용산구",
      "은평구",
      "종로구",
      "중구",
      "중랑구",
    ].sort();
    expect(names).toEqual(seoulDistricts);
  });

  it("판을 따라갈수록 땅값이 줄어들지 않는다", () => {
    const prices = districts.map((cell) => cell.price);
    const sortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sortedPrices);
  });

  it("가격 단계별 자치구 수가 3·3·3·3·3·3·3·4다", () => {
    const countByTier = [1, 2, 3, 4, 5, 6, 7, 8].map(
      (tier) => districts.filter((cell) => cell.tier === tier).length,
    );
    expect(countByTier).toEqual([3, 3, 3, 3, 3, 3, 3, 4]);
    expect(DISTRICT_COUNT_BY_TIER.reduce((sum, count) => sum + count, 0)).toBe(
      25,
    );
  });

  it("매매가 순서대로 놓인다: 1번 칸은 가장 싼 도봉구, 38번 칸은 가장 비싼 강남구", () => {
    // 2026년 11월 한국부동산원 아파트 ㎡당 평균매매가격 기준 (districtOrder.ts)
    expect(nameAt(1)).toBe("도봉구");
    expect(nameAt(38)).toBe("강남구");
    expect(BOARD[1]).toMatchObject({ tier: 1, price: 60 });
    expect(BOARD[38]).toMatchObject({ tier: 8, price: 260 });
  });

  it("순위로 가격 단계를 정한다", () => {
    expect(tierForDistrictRank(0)).toBe(1);
    expect(tierForDistrictRank(2)).toBe(1);
    expect(tierForDistrictRank(3)).toBe(2);
    expect(tierForDistrictRank(21)).toBe(8);
    expect(tierForDistrictRank(24)).toBe(8);
    expect(() => tierForDistrictRank(25)).toThrow();
  });
});

describe("금액", () => {
  it("땅값 합계가 5,750(만 원)이다", () => {
    // 금액표를 실수로 바꾸면 이 테스트가 알려준다. (docs/결정사항.md G03)
    const total = BOARD.filter(isProperty).reduce(
      (sum, cell) => sum + cell.price,
      0,
    );
    expect(total).toBe(5750);
  });

  it("통행료는 땅값의 20%다", () => {
    expect(calculateToll(60)).toBe(12);
    expect(calculateToll(150)).toBe(30);
    expect(calculateToll(260)).toBe(52);
    expect(calculateToll(400)).toBe(80);
  });

  it("통행료의 소수점은 내림한다", () => {
    expect(calculateToll(61)).toBe(12);
  });

  it("살 수 있는 칸은 자치구·탈것·랜드마크뿐이다", () => {
    expect(BOARD.filter(isProperty)).toHaveLength(33);
    expect(isProperty(BOARD[0])).toBe(false);
    expect(isProperty(BOARD[17])).toBe(false);
  });
});
