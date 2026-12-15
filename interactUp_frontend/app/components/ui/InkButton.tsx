import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { handleInkPointerMove } from "~/lib/gsap";
import { cn } from "~/lib/utils";
import { AppLink } from "./AppLink";

type InkVariant = "dark" | "light" | "purple" | "outline";

interface BaseProps {
  children: ReactNode;
  variant?: InkVariant;
  className?: string;
  showBadge?: boolean;
  icon?: ReactNode;
  cursorLabel?: string;
}

type AnchorProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type InkButtonProps = AnchorProps | NativeButtonProps;

export function InkButton({
  children,
  variant = "dark",
  className,
  showBadge = true,
  icon,
  cursorLabel = "Open",
  onMouseEnter,
  onMouseMove,
  onPointerEnter,
  onPointerMove,
  ...rest
}: InkButtonProps) {
  const classes = cn(
    "nc-ink-btn",
    `nc-ink-btn--${variant}`,
    !showBadge && "nc-ink-btn--plain",
    className,
  );

  const inner = (
    <>
      <span className="nc-ink-flood" aria-hidden="true" />
      <span className="nc-ink-label-wrap">
        <span className="nc-ink-label-primary">{children}</span>
        <span className="nc-ink-label-clone" aria-hidden="true">
          {children}
        </span>
      </span>
      {showBadge && (
        <span className="nc-ink-badge" aria-hidden="true">
          <span className="nc-ink-badge-icon nc-ink-badge-icon--in">
            {icon ?? <ArrowUpRight size={15} strokeWidth={2.1} />}
          </span>
          <span className="nc-ink-badge-icon nc-ink-badge-icon--out">
            {icon ?? <ArrowUpRight size={15} strokeWidth={2.1} />}
          </span>
        </span>
      )}
    </>
  );

  if ("href" in rest && rest.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement> & {
      href: string;
    };
    return (
      <AppLink
        {...anchorProps}
        data-cursor={cursorLabel}
        className={classes}
        onMouseEnter={(e) => {
          onMouseEnter?.(e as never);
        }}
        onMouseMove={(e) => {
          onMouseMove?.(e as never);
        }}
        onPointerEnter={(e) => {
          handleInkPointerMove(e);
          onPointerEnter?.(e as never);
        }}
        onPointerMove={(e) => {
          handleInkPointerMove(e);
          onPointerMove?.(e as never);
        }}
      >
        {inner}
      </AppLink>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={buttonProps.type ?? "button"}
      {...buttonProps}
      data-cursor={cursorLabel}
      className={classes}
      onMouseEnter={(e) => {
        onMouseEnter?.(e as never);
      }}
      onMouseMove={(e) => {
        onMouseMove?.(e as never);
      }}
      onPointerEnter={(e) => {
        handleInkPointerMove(e);
        onPointerEnter?.(e as never);
      }}
      onPointerMove={(e) => {
        handleInkPointerMove(e);
        onPointerMove?.(e as never);
      }}
    >
      {inner}
    </button>
  );
}
