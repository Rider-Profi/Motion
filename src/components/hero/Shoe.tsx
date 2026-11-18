import { useId } from "react";
// Both paths have identical cubic topology so all control points interpolate.
export const rectangle =
  "M0 0 C0 0 20 0 25 0 C30 0 36 0 40 0 C45 0 50 0 60 0 C70 0 80 0 90 0 C95 0 100 0 100 0 C100 12 100 24 100 32 C100 40 100 48 100 50 C80 50 64 50 50 50 C32 50 16 50 0 50 C0 41 0 30 0 24 C0 12 0 5 0 0 Z";
export const silhouette =
  "M6 17 C8 14 13 20 18 21 C24 23 29 21 33 16 C35 12 38 7 42 9 C47 13 55 21 62 25 C70 29 81 32 89 33 C96 34 99 36 97 39 C95 42 82 44 70 44 C50 44 27 41 15 41 C8 41 3 40 3 37 C3 30 4 23 5 20 C5 19 5 18 6 17 Z";
export function Shoe({ animated = false }: { animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 100 50"
      preserveAspectRatio={animated ? "none" : "xMidYMid meet"}
      className={animated ? "shoe-stage" : "shoe-mark"}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={id}>
          <path data-mask="" d={animated ? rectangle : silhouette} />
        </clipPath>
      </defs>
      <g clipPath={"url(#" + id + ")"}>
        <g data-skin="" opacity={animated ? 0 : 1}>
          <path fill="#ff642e" d="M0 0h100v23H0z" />
          <path fill="#b9d5a0" d="M0 22h100v11H0z" />
          <path fill="#b8ff35" d="M0 33h100v17H0z" />
          <g fill="none" stroke="#17201c" strokeWidth="1.35">
            <path d="m39 14 7-3m-3 7 7-3m-3 7 7-3m-3 7 7-3M6 26q8-3 17 8l13 4M5 37q24-2 46 3t46-3" />
          </g>
          <path d="m30 34 8-11h4l-8 11zm7 0 8-11h4l-8 11z" fill="#18221e" />
        </g>
      </g>
      <g data-fitted="" opacity={animated ? 0 : 1}>
        <g data-sole="" fill="#ff895c">
          <path d="M4 39q13 2 28 2v3q-19 0-28-2z" />
          <path
            d="m8 41 2 2m4-2 2 2m4-2 2 2"
            stroke="#793a23"
            strokeWidth="1.2"
          />
        </g>
        <path
          data-sole=""
          fill="#a6c28f"
          d="m33 41 31 2v2l-4 2-3-2-3 2-4-2-4 1-3-2-4 1-2-2-4 1z"
        />
        <path
          data-sole=""
          fill="#b8ff35"
          d="M65 43q22 1 31-5v2l-6 3-1 3-2 1-1-3-9 2-1 3h-2l-1-3-8-1z"
        />
      </g>
      {animated && (
        <g data-terrain="">
          <path fill="#737370" d="m3 46 28 1 1 2-29-1z" />
          <path fill="#818d77" d="m34 49 4-2 5 1 4-2 5 2 7-1 4 3H34z" />
          <path
            fill="#719749"
            d="m67 50 2-3 1 2 3-3v3l4-2 2 1 4-3 1 2 6-2 4-3-1 4z"
          />
        </g>
      )}
    </svg>
  );
}
