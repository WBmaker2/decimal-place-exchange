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
      <div className="entrance-hero">
        <div className="entrance-copy">
          <p className="eyebrow">오늘의 자리값 탐험</p>
          <h1 id="entrance-heading" ref={headingRef} tabIndex={-1}>소수 자리 교환소</h1>
          <p className="lead">1, 0.1, 0.01 조각을 열 개씩 바꿔 가며 소수 값을 배우는 곳이에요.</p>
          <div className="entrance-action">
            <ActionButton variant="primary" onClick={onStart}>활동 시작하기</ActionButton>
            <p>준비되면 바로 첫 번째 미션으로 들어가요.</p>
          </div>
        </div>
        <figure className="entrance-figure">
          <img
            src={counterAsset}
            alt="밝은 교환 창구와 크기·무늬가 다른 조각을 담은 세 개의 자리 상자 그림"
            className="entrance-illustration"
            width={1200}
            height={630}
          />
          <figcaption>조각을 열 개 모으면 다음 자리 조각 하나로 바꿀 수 있어요.</figcaption>
        </figure>
      </div>

      <div className="entrance-panels">
        <section className="info-card info-card--learning" aria-labelledby="learning-heading">
          <p className="eyebrow">먼저 알아둘 것</p>
          <h2 id="learning-heading">배울 내용</h2>
          <ul>
            <li>0.1 조각 열 개가 1이 되어요.</li>
            <li>0.01 조각 열 개가 0.1이 되어요.</li>
            <li>같은 값을 다른 모양으로 쓸 수 있어요.</li>
          </ul>
          <p>조각을 골라 열 개씩 바꾸고, 소수로 읽고, 크기를 비교해요.</p>
        </section>

        <section className="info-card info-card--missions" aria-labelledby="missions-heading">
          <div className="section-heading-inline">
            <div>
              <p className="eyebrow">차례대로 발견하기</p>
              <h2 id="missions-heading">오늘의 미션 6개</h2>
            </div>
            <span className="mission-count">6개</span>
          </div>
          <ol aria-label="오늘의 미션 6개">
            {MISSIONS.map((mission, index) => (
              <li key={mission.id}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{MISSION_TITLES[mission.id]}</li>
            ))}
          </ol>
        </section>
      </div>

      <div className="entrance-notices">
        <p className="notice">예상 시간: 15~25분</p>
        <p className="notice"><strong>기억해 주세요</strong> 이 활동은 답을 저장하지 않아요. 새로고침하면 지금까지 한 일이 사라져요.</p>
      </div>
    </section>
  );
}
