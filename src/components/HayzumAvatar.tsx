import './hayzum-avatar.css';

export function HayzumAvatar() {
  return (
    <div className="hayzum-avatar" aria-hidden="true">
      <div className="hz-seated-reference">
        <img src="/hayzum-fullbody/seated-reference.webp" alt="" width={574} height={800} decoding="async" fetchPriority="high" draggable={false} />
        <svg className="hz-reference-yoyo" viewBox="92 184 650 906" focusable="false">
          <line className="hz-reference-string" x1="626" y1="375" x2="629" y2="569" stroke="#b3916a" strokeWidth="2" />
          <g className="hz-reference-disc">
            <image href="/hayzum-fullbody/yoyo.webp" x="593" y="534" width="72" height="72" />
          </g>
        </svg>
      </div>
    </div>
  );
}
