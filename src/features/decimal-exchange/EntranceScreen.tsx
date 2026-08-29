import type { Ref } from "react";
import { ActionButton } from "../../components/ActionButton";
import { MISSIONS, MISSION_TITLES } from "../../content/missions";
import counterAsset from "../../assets/generated/decimal-exchange-counter.webp";

interface EntranceScreenProps {
  readonly onStart: () => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
}

export function EntranceScreen({ onStart, headingRef }: EntranceScreenProps) {
  return (
    <section className="screen entrance" aria-labelledby="entrance-heading">
      <h1 id="entrance-heading" ref={headingRef} tabIndex={-1}>
        소수 자리 교환소
      </h1>
      <img
        src={counterAsset}
        alt="밝은 교환 창구와 크기·무늬가 다른 조각을 담은 세 개의 자리 상자 그림"
        className="entrance-illustration"
        width={1200}
        height={630}
      />
      <p className="lead">1, 0.1, 0.01 조각을 열 개씩 바꿔 가며 소수 값을 배우는 곳이에요.</p>

      <h2>배울 내용</h2>
      <ul>
        <li>0.1 조각 열 개가 1이 되어요.</li>
        <li>0.01 조각 열 개가 0.1이 되어요.</li>
        <li>같은 값을 다른 모양으로 쓸 수 있어요.</li>
      </ul>
      <p>조각을 골라 열 개씩 바꾸고, 소수로 읽고, 크기를 비교해요.</p>

      <h2>오늘의 미션 6개</h2>
      <ol aria-label="오늘의 미션 6개">
        {MISSIONS.map((mission) => (
          <li key={mission.id}>{MISSION_TITLES[mission.id]}</li>
        ))}
      </ol>

      <p className="notice">예상 시간: 15~25분</p>
      <p className="notice">
        이 활동은 답을 저장하지 않아요. 새로고침하면 지금까지 한 일이 사라져요.
      </p>

      <ActionButton variant="primary" onClick={onStart}>
        활동 시작하기
      </ActionButton>
    </section>
  );
}
