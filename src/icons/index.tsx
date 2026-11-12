import { useId, type SVGProps } from 'react';

/*
 * Icons are real SVGs exported from the Molar Figma library.
 * They paint with currentColor, so the parent's CSS `color` drives them.
 * Icons that use <mask> get a per-instance id via useId() so several
 * instances on one page never collide.
 */
export type IconProps = SVGProps<SVGSVGElement>;

/** Plus (+), 16×16. Used as the default leading icon in Button samples. */
export function PlusIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" {...props}>
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Bell, 16×16. Figma node 2002:2683 (icon-only button sample). */
export function BellIcon(props: IconProps) {
  const maskId = useId();
  return (
    <svg viewBox="0 0 16 16" fill="none" {...props}>
      <mask id={maskId} fill="white">
        <path d="M12.4994 6.47302V6.00329C12.4994 3.42413 10.485 1.33331 8 1.33331C5.51504 1.33331 3.50058 3.42413 3.50058 6.00329V6.47302C3.50058 7.03675 3.33981 7.58786 3.03853 8.05691L2.30024 9.20633C1.62588 10.2562 2.1407 11.6833 3.31357 12.0153C6.38183 12.8838 9.61817 12.8838 12.6864 12.0153C13.8593 11.6833 14.3741 10.2562 13.6998 9.20633L12.9615 8.05691C12.6602 7.58786 12.4994 7.03675 12.4994 6.47302Z" />
      </mask>
      <path
        d="M12.4994 6.00329V6.47302C12.4994 7.03675 12.6602 7.58786 12.9615 8.05691L13.6998 9.20633C14.3741 10.2562 13.8593 11.6833 12.6864 12.0153C9.61817 12.8838 6.38183 12.8838 3.31357 12.0153C2.1407 11.6833 1.62588 10.2562 2.30024 9.20633L3.03853 8.05691C3.33981 7.58786 3.50058 7.03675 3.50058 6.47302V6.00329C3.50058 3.42413 5.51504 1.33331 8 1.33331C10.485 1.33331 12.4994 3.42413 12.4994 6.00329Z"
        strokeWidth="2"
        stroke="currentColor"
        mask={`url(#${maskId})`}
      />
      <path d="M5 12.6667C5.43668 13.8319 6.61497 14.6667 8 14.6667C9.38503 14.6667 10.5633 13.8319 11 12.6667" strokeLinecap="round" stroke="currentColor" />
    </svg>
  );
}

/** Down chevron, 14-unit viewBox. Figma "navigation-downward-linear" (component 3:519). */
export function ChevronDownIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 14 14" fill="none" {...props}>
      <path
        d="M10.3504 5.21922C10.5285 5.05605 10.8052 5.06797 10.9685 5.246C11.1316 5.42411 11.1197 5.70084 10.9417 5.86408L7.29643 9.20401C7.12921 9.35716 6.87235 9.35716 6.70512 9.20401L3.05872 5.86408C2.88071 5.70086 2.86881 5.42412 3.03194 5.246C3.19516 5.068 3.4719 5.05609 3.65002 5.21922L7.0002 8.28742L10.3504 5.21922Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Circle outline, 14-unit viewBox. Figma "Icon start medium" — Input leading icon and Field Extra Info (node 2294:9751). */
export function CircleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 14 14" fill="none" {...props}>
      <path
        d="M6.99999 2.10002C4.2938 2.10002 2.09999 4.29383 2.09999 7.00002C2.09999 9.70622 4.2938 11.9 6.99999 11.9C9.70619 11.9 11.9 9.70622 11.9 7.00002C11.9 4.29383 9.70619 2.10002 6.99999 2.10002ZM1.39999 7.00002C1.39999 3.90723 3.9072 1.40002 6.99999 1.40002C10.0928 1.40002 12.6 3.90723 12.6 7.00002C12.6 10.0928 10.0928 12.6 6.99999 12.6C3.9072 12.6 1.39999 10.0928 1.39999 7.00002Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Input clear chip (Typing state), 14-unit viewBox. Two fixed colors from Figma:
 * chip #646B78@20% and ✕ #AAAAAA — intentionally not currentColor.
 */
export function ClearCircleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 14 14" fill="none" {...props}>
      <path
        d="M12.8334 7.00002C12.8334 10.2217 10.2217 12.8334 7.00008 12.8334C3.77842 12.8334 1.16675 10.2217 1.16675 7.00002C1.16675 3.77836 3.77842 1.16669 7.00008 1.16669C10.2217 1.16669 12.8334 3.77836 12.8334 7.00002Z"
        fill="#646B78"
        fillOpacity="0.2"
      />
      <path
        d="M5.23239 5.23233C5.40324 5.06147 5.68025 5.06147 5.85111 5.23233L7.00009 6.38131L8.14906 5.23234C8.31991 5.06149 8.59692 5.06149 8.76777 5.23234C8.93863 5.40319 8.93863 5.6802 8.76777 5.85106L7.61881 7.00003L8.76776 8.14898C8.93862 8.31984 8.93862 8.59685 8.76776 8.7677C8.59691 8.93856 8.3199 8.93856 8.14904 8.7677L7.00009 7.61875L5.85112 8.76771C5.68027 8.93857 5.40326 8.93857 5.2324 8.76771C5.06155 8.59686 5.06155 8.31985 5.2324 8.14899L6.38137 7.00003L5.23239 5.85105C5.06153 5.68019 5.06153 5.40318 5.23239 5.23233Z"
        fill="#AAAAAA"
      />
    </svg>
  );
}
